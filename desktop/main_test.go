package main

import (
	"bytes"
	"encoding/json"
	"io"
	"net/http"
	"path/filepath"
	"strings"
	"testing"
	"unicode/utf8"
)

type fakeWindowCtrl struct {
	minimized int
	maximized bool
	closed    int
}

func (f *fakeWindowCtrl) Minimize() { f.minimized++ }
func (f *fakeWindowCtrl) ToggleMaximize() bool {
	f.maximized = !f.maximized
	return f.maximized
}
func (f *fakeWindowCtrl) IsMaximized() bool { return f.maximized }
func (f *fakeWindowCtrl) Close()            { f.closed++ }

func TestDesktopLocalServerAndPersistence(t *testing.T) {
	tmpDir := t.TempDir()
	dataPath := filepath.Join(tmpDir, "app-state.dat")
	ttsCacheDir := filepath.Join(tmpDir, "tts-cache")
	ctrl := &fakeWindowCtrl{}
	setWindowController(ctrl)
	defer setWindowController(nil)

	url, srv, err := startLocalServer(dataPath, ttsCacheDir)
	if err != nil {
		t.Fatalf("startLocalServer failed: %v", err)
	}
	defer srv.Close()

	resp, err := http.Get(url + "/api/health")
	if err != nil {
		t.Fatalf("GET /api/health failed: %v", err)
	}
	defer resp.Body.Close()
	if resp.StatusCode != http.StatusOK {
		t.Fatalf("expected 200 from /api/health, got %d", resp.StatusCode)
	}
	var health map[string]any
	if err := json.NewDecoder(resp.Body).Decode(&health); err != nil {
		t.Fatalf("decode /api/health failed: %v", err)
	}
	if health["mode"] != "desktop" || health["hasWindowControls"] != true || health["storageMode"] != "internal" || health["hasTTS"] != true {
		t.Fatalf("unexpected health payload: %+v", health)
	}

	minResp, err := http.Post(url+"/api/window/minimize", "application/json", nil)
	if err != nil || minResp.StatusCode != http.StatusOK {
		t.Fatalf("POST /api/window/minimize failed: %v", err)
	}
	minResp.Body.Close()
	if ctrl.minimized != 1 {
		t.Fatalf("expected minimized=1, got %d", ctrl.minimized)
	}

	maxResp, err := http.Post(url+"/api/window/toggle-maximize", "application/json", nil)
	if err != nil || maxResp.StatusCode != http.StatusOK {
		t.Fatalf("POST /api/window/toggle-maximize failed: %v", err)
	}
	var maxPayload map[string]any
	_ = json.NewDecoder(maxResp.Body).Decode(&maxPayload)
	maxResp.Body.Close()
	if maxPayload["maximized"] != true || !ctrl.maximized {
		t.Fatalf("expected maximized=true, got %+v", maxPayload)
	}

	closeResp, err := http.Post(url+"/api/window/close", "application/json", nil)
	if err != nil || closeResp.StatusCode != http.StatusOK {
		t.Fatalf("POST /api/window/close failed: %v", err)
	}
	closeResp.Body.Close()
	if ctrl.closed != 1 {
		t.Fatalf("expected closed=1, got %d", ctrl.closed)
	}

	resp2, err := http.Get(url + "/api/state")
	if err != nil {
		t.Fatalf("GET /api/state failed: %v", err)
	}
	body2, _ := io.ReadAll(resp2.Body)
	resp2.Body.Close()
	if strings.TrimSpace(string(body2)) != "null" {
		t.Fatalf("expected initial state null, got %q", string(body2))
	}

	payload := `{"version":1,"activeProfileId":"kid_1","soundEnabled":true,"parentGateEnabled":true,"profiles":[{"id":"kid_1","name":"Bé Minh"}]}`
	req, _ := http.NewRequest(http.MethodPut, url+"/api/state", bytes.NewBufferString(payload))
	req.Header.Set("Content-Type", "application/json")
	putResp, err := http.DefaultClient.Do(req)
	if err != nil {
		t.Fatalf("PUT /api/state failed: %v", err)
	}
	putResp.Body.Close()
	if putResp.StatusCode != http.StatusOK {
		t.Fatalf("expected 200 from PUT /api/state, got %d", putResp.StatusCode)
	}

	resp3, err := http.Get(url + "/api/state")
	if err != nil {
		t.Fatalf("GET /api/state after PUT failed: %v", err)
	}
	body3, _ := io.ReadAll(resp3.Body)
	resp3.Body.Close()
	if string(body3) != payload {
		t.Fatalf("state mismatch: got %s, want %s", string(body3), payload)
	}

	delReq, _ := http.NewRequest(http.MethodDelete, url+"/api/state", nil)
	delResp, err := http.DefaultClient.Do(delReq)
	if err != nil || delResp.StatusCode != http.StatusOK {
		t.Fatalf("DELETE /api/state failed: %v", err)
	}
	delResp.Body.Close()

	idxResp, err := http.Get(url + "/")
	if err != nil {
		t.Fatalf("GET / failed: %v", err)
	}
	idxBody, _ := io.ReadAll(idxResp.Body)
	idxResp.Body.Close()
	if idxResp.StatusCode != http.StatusOK || !strings.Contains(string(idxBody), "DuongLap") {
		t.Fatalf("expected embedded index.html with title, got status %d", idxResp.StatusCode)
	}
}

func TestVietnameseTTSChunking(t *testing.T) {
	sample := "Xin chào các em học sinh thân yêu! Hôm nay chúng mình cùng tập đọc và khám phá Tiếng Việt theo bộ sách Kết nối tri thức với cuộc sống. Hãy đọc thật diễn cảm, ngắt nghỉ đúng dấu phẩy, dấu chấm để cảm nhận vẻ đẹp của ngôn ngữ quê hương nhé."
	chunks := splitVietnameseChunks(sample, 110)
	if len(chunks) < 2 {
		t.Fatalf("expected multiple chunks, got %d", len(chunks))
	}
	for i, c := range chunks {
		if utf8.RuneCountInString(c) > 110 {
			t.Fatalf("chunk %d exceeded max runes: %d (%q)", i, utf8.RuneCountInString(c), c)
		}
	}

	fakeID3 := append([]byte{'I', 'D', '3', 3, 0, 0, 0, 0, 0, 5}, []byte{1, 2, 3, 4, 5, 0xFF, 0xFB}...)
	stripped := stripLeadingID3v2(fakeID3)
	if len(stripped) != 2 || stripped[0] != 0xFF || stripped[1] != 0xFB {
		t.Fatalf("stripLeadingID3v2 failed: got %x", stripped)
	}
}
