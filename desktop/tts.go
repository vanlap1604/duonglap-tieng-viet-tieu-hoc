package main

import (
	"bytes"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"os"
	"path/filepath"
	"strings"
	"time"
	"unicode/utf8"
)

const (
	ttsMaxInputRunes = 4000
	ttsChunkMaxRunes = 150
)

type ttsRequest struct {
	Text  string  `json:"text"`
	Speed float64 `json:"speed,omitempty"`
}

// splitVietnameseChunks splits long reading passages cleanly at natural sentence
// and clause boundaries so each TTS chunk keeps natural Northern Vietnamese intonation.
func splitVietnameseChunks(text string, maxRunes int) []string {
	cleaned := strings.Join(strings.Fields(strings.TrimSpace(text)), " ")
	if cleaned == "" {
		return nil
	}
	if utf8.RuneCountInString(cleaned) <= maxRunes {
		return []string{cleaned}
	}

	var chunks []string
	remaining := cleaned
	for utf8.RuneCountInString(remaining) > maxRunes {
		cutByteIdx := nthRuneByteOffset(remaining, maxRunes)
		window := remaining[:cutByteIdx]

		splitIdx := lastPunctuationBreak(window, ".!?\n")
		if splitIdx < len(window)/3 {
			splitIdx = lastPunctuationBreak(window, ";:,")
		}
		if splitIdx < len(window)/4 {
			splitIdx = strings.LastIndex(window, " ")
		}
		if splitIdx <= 0 {
			splitIdx = cutByteIdx
		} else if splitIdx < len(window) && window[splitIdx] != ' ' {
			splitIdx++
		}

		piece := strings.TrimSpace(remaining[:splitIdx])
		if piece != "" {
			chunks = append(chunks, piece)
		}
		remaining = strings.TrimSpace(remaining[splitIdx:])
	}
	if remaining != "" {
		chunks = append(chunks, remaining)
	}
	return chunks
}

func nthRuneByteOffset(s string, n int) int {
	count := 0
	for idx := range s {
		if count == n {
			return idx
		}
		count++
	}
	return len(s)
}

func lastPunctuationBreak(s string, chars string) int {
	best := -1
	for i := len(s) - 1; i >= 0; i-- {
		if strings.IndexByte(chars, s[i]) >= 0 {
			best = i
			break
		}
	}
	return best
}

func stripLeadingID3v2(mp3 []byte) []byte {
	if len(mp3) < 10 || string(mp3[:3]) != "ID3" {
		return mp3
	}
	size := (int(mp3[6]&0x7f) << 21) |
		(int(mp3[7]&0x7f) << 14) |
		(int(mp3[8]&0x7f) << 7) |
		int(mp3[9]&0x7f)
	total := 10 + size
	if total >= len(mp3) {
		return mp3
	}
	return mp3[total:]
}

func fetchVietnameseTTSChunk(ctx context.Context, client *http.Client, chunk string, speed float64) ([]byte, error) {
	escaped := url.QueryEscape(chunk)
	if speed <= 0.4 || speed > 1.2 {
		speed = 0.88
	}
	speedStr := fmt.Sprintf("%.2f", speed)
	endpoints := []string{
		"https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=vi&ttsspeed=" + speedStr + "&q=" + escaped,
		"https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=vi&q=" + escaped,
	}

	var lastErr error
	for _, endpoint := range endpoints {
		req, err := http.NewRequestWithContext(ctx, http.MethodGet, endpoint, nil)
		if err != nil {
			lastErr = err
			continue
		}
		req.Header.Set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/134.0.0.0 Safari/537.36")
		req.Header.Set("Referer", "https://translate.google.com/")
		req.Header.Set("Accept", "audio/mpeg,audio/*;q=0.9,*/*;q=0.8")

		resp, err := client.Do(req)
		if err != nil {
			lastErr = err
			continue
		}
		data, readErr := io.ReadAll(io.LimitReader(resp.Body, 2<<20))
		_ = resp.Body.Close()
		if readErr != nil {
			lastErr = readErr
			continue
		}
		if resp.StatusCode == http.StatusOK && len(data) > 128 {
			return data, nil
		}
		lastErr = fmt.Errorf("tts status %d (len=%d)", resp.StatusCode, len(data))
	}
	if lastErr == nil {
		lastErr = errors.New("tts unavailable")
	}
	return nil, lastErr
}

func synthesizeVietnameseNorthFemale(ctx context.Context, cacheDir string, text string, speed float64) ([]byte, error) {
	cleaned := strings.TrimSpace(text)
	if cleaned == "" {
		return nil, errors.New("empty text")
	}
	if utf8.RuneCountInString(cleaned) > ttsMaxInputRunes {
		cut := nthRuneByteOffset(cleaned, ttsMaxInputRunes)
		cleaned = cleaned[:cut]
	}
	if speed <= 0.4 || speed > 1.2 {
		speed = 0.88
	}

	hashSum := sha256.Sum256([]byte(fmt.Sprintf("vi-VN-north-female-v3:%.2f:%s", speed, cleaned)))
	cacheKey := hex.EncodeToString(hashSum[:16])
	cachePath := filepath.Join(cacheDir, cacheKey+".mp3")

	if cacheDir != "" {
		if cached, err := os.ReadFile(cachePath); err == nil && len(cached) > 128 {
			return cached, nil
		}
	}

	chunks := splitVietnameseChunks(cleaned, ttsChunkMaxRunes)
	if len(chunks) == 0 {
		return nil, errors.New("no speakable chunks")
	}

	client := &http.Client{Timeout: 12 * time.Second}
	var combined bytes.Buffer
	for i, chunk := range chunks {
		part, err := fetchVietnameseTTSChunk(ctx, client, chunk, speed)
		if err != nil {
			return nil, err
		}
		if i > 0 {
			part = stripLeadingID3v2(part)
		}
		combined.Write(part)
	}

	audioBytes := combined.Bytes()
	if cacheDir != "" && len(audioBytes) > 128 {
		_ = os.MkdirAll(cacheDir, 0o755)
		tmp := cachePath + ".tmp"
		if os.WriteFile(tmp, audioBytes, 0o644) == nil {
			_ = os.Rename(tmp, cachePath)
		}
	}
	return audioBytes, nil
}

func makeTTSHandler(cacheDir string) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		var req ttsRequest
		if err := json.NewDecoder(io.LimitReader(r.Body, 32<<10)).Decode(&req); err != nil {
			http.Error(w, `{"error":"invalid_request"}`, http.StatusBadRequest)
			return
		}
		if strings.TrimSpace(req.Text) == "" {
			http.Error(w, `{"error":"empty_text"}`, http.StatusBadRequest)
			return
		}

		ctx, cancel := context.WithTimeout(r.Context(), 22*time.Second)
		defer cancel()

		audio, err := synthesizeVietnameseNorthFemale(ctx, cacheDir, req.Text, req.Speed)
		if err != nil {
			w.Header().Set("Content-Type", "application/json; charset=utf-8")
			w.WriteHeader(http.StatusServiceUnavailable)
			_, _ = w.Write([]byte(`{"error":"tts_offline"}`))
			return
		}

		w.Header().Set("Content-Type", "audio/mpeg")
		w.Header().Set("Cache-Control", "no-store")
		w.Header().Set("X-TTS-Voice", "vi-VN-North-Female")
		w.WriteHeader(http.StatusOK)
		_, _ = w.Write(audio)
	}
}
