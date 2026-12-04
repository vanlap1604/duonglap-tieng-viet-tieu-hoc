package main

import (
	"encoding/json"
	"fmt"
	"io"
	"io/fs"
	"log"
	"net"
	"net/http"
	"os"
	"path/filepath"
	"strings"
	"sync"
)

const (
	internalStateFileName = "app-state.dat"
	appDataFolderName     = "DuongLapTiengVietStudio"
)

var fileMu sync.Mutex

// WindowController exposes native window actions (minimize, maximize/restore, close)
// to the embedded UI so controls work cleanly even on compact Windows laptops.
type WindowController interface {
	Minimize()
	ToggleMaximize() bool
	IsMaximized() bool
	Close()
}

var (
	windowCtrlMu sync.RWMutex
	windowCtrl   WindowController
)

func setWindowController(ctrl WindowController) {
	windowCtrlMu.Lock()
	windowCtrl = ctrl
	windowCtrlMu.Unlock()
}

func getWindowController() WindowController {
	windowCtrlMu.RLock()
	defer windowCtrlMu.RUnlock()
	return windowCtrl
}

// resolveAppDataDir stores all app state, WebView2 profile, and cached lecture
// audio silently inside the OS application data directory (%APPDATA%\DuongLapTiengVietStudio
// on Windows) so zero external .json or cache files ever clutter beside the .exe.
func resolveAppDataDir() string {
	if cfgDir, err := os.UserConfigDir(); err == nil && cfgDir != "" {
		appDir := filepath.Join(cfgDir, appDataFolderName)
		if os.MkdirAll(appDir, 0o755) == nil {
			return appDir
		}
	}
	fallback := filepath.Join(os.TempDir(), appDataFolderName)
	_ = os.MkdirAll(fallback, 0o755)
	return fallback
}

func resolveDataPath(appDataDir string) string {
	return filepath.Join(appDataDir, internalStateFileName)
}

func startLocalServer(dataPath string, ttsCacheDir string) (string, *http.Server, error) {
	webFS, err := getWebFS()
	if err != nil {
		return "", nil, fmt.Errorf("failed to load embedded UI: %w", err)
	}

	mux := http.NewServeMux()

	mux.HandleFunc("/api/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		ctrl := getWindowController()
		_ = json.NewEncoder(w).Encode(map[string]any{
			"ok":                true,
			"mode":              "desktop",
			"storageMode":       "internal",
			"hasTTS":            true,
			"hasWindowControls": ctrl != nil,
			"maximized":         ctrl != nil && ctrl.IsMaximized(),
		})
	})

	mux.HandleFunc("/api/tts", makeTTSHandler(ttsCacheDir))

	mux.HandleFunc("/api/window/minimize", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		if ctrl := getWindowController(); ctrl != nil {
			ctrl.Minimize()
		}
		_, _ = w.Write([]byte(`{"ok":true}`))
	})

	mux.HandleFunc("/api/window/toggle-maximize", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		maximized := false
		if ctrl := getWindowController(); ctrl != nil {
			maximized = ctrl.ToggleMaximize()
		}
		_ = json.NewEncoder(w).Encode(map[string]any{
			"ok":        true,
			"maximized": maximized,
		})
	})

	mux.HandleFunc("/api/window/close", func(w http.ResponseWriter, r *http.Request) {
		if r.Method != http.MethodPost {
			w.WriteHeader(http.StatusMethodNotAllowed)
			return
		}
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		_, _ = w.Write([]byte(`{"ok":true}`))
		if ctrl := getWindowController(); ctrl != nil {
			ctrl.Close()
		}
	})

	mux.HandleFunc("/api/state", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json; charset=utf-8")
		w.Header().Set("Cache-Control", "no-store")

		switch r.Method {
		case http.MethodGet:
			fileMu.Lock()
			raw, err := os.ReadFile(dataPath)
			fileMu.Unlock()
			if err != nil {
				if os.IsNotExist(err) {
					w.WriteHeader(http.StatusOK)
					_, _ = w.Write([]byte("null"))
					return
				}
				http.Error(w, `{"error":"read_failed"}`, http.StatusInternalServerError)
				return
			}
			w.WriteHeader(http.StatusOK)
			_, _ = w.Write(raw)

		case http.MethodPut, http.MethodPost:
			body, err := io.ReadAll(io.LimitReader(r.Body, 12<<20)) // 12 MB max
			if err != nil {
				http.Error(w, `{"error":"invalid_body"}`, http.StatusBadRequest)
				return
			}
			if !json.Valid(body) {
				http.Error(w, `{"error":"invalid_json"}`, http.StatusBadRequest)
				return
			}
			fileMu.Lock()
			_ = os.MkdirAll(filepath.Dir(dataPath), 0o755)
			tmpPath := dataPath + ".tmp"
			writeErr := os.WriteFile(tmpPath, body, 0o644)
			if writeErr == nil {
				writeErr = os.Rename(tmpPath, dataPath)
			}
			fileMu.Unlock()
			if writeErr != nil {
				http.Error(w, `{"error":"write_failed"}`, http.StatusInternalServerError)
				return
			}
			w.WriteHeader(http.StatusOK)
			_, _ = w.Write([]byte(`{"ok":true}`))

		case http.MethodDelete:
			fileMu.Lock()
			remErr := os.Remove(dataPath)
			fileMu.Unlock()
			if remErr != nil && !os.IsNotExist(remErr) {
				http.Error(w, `{"error":"reset_failed"}`, http.StatusInternalServerError)
				return
			}
			w.WriteHeader(http.StatusOK)
			_, _ = w.Write([]byte(`{"ok":true}`))

		default:
			w.WriteHeader(http.StatusMethodNotAllowed)
		}
	})

	fileServer := http.FileServer(http.FS(webFS))
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		cleanPath := strings.TrimPrefix(filepath.ToSlash(filepath.Clean(r.URL.Path)), "/")
		if cleanPath == "" || cleanPath == "." {
			cleanPath = "index.html"
		}
		if _, err := fs.Stat(webFS, cleanPath); err != nil {
			indexBytes, readErr := fs.ReadFile(webFS, "index.html")
			if readErr != nil {
				http.NotFound(w, r)
				return
			}
			w.Header().Set("Content-Type", "text/html; charset=utf-8")
			_, _ = w.Write(indexBytes)
			return
		}
		fileServer.ServeHTTP(w, r)
	})

	listener, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		return "", nil, fmt.Errorf("failed to bind localhost port: %w", err)
	}

	server := &http.Server{Handler: mux}
	go func() {
		if err := server.Serve(listener); err != nil && err != http.ErrServerClosed {
			log.Printf("HTTP server error: %v", err)
		}
	}()

	url := fmt.Sprintf("http://%s", listener.Addr().String())
	return url, server, nil
}

func main() {
	appDataDir := resolveAppDataDir()
	dataPath := resolveDataPath(appDataDir)
	ttsCacheDir := filepath.Join(appDataDir, "tts-cache")
	url, server, err := startLocalServer(dataPath, ttsCacheDir)
	if err != nil {
		log.Fatalf("Cannot start DuongLap Tiếng Việt Tiểu Học: %v", err)
	}
	defer server.Close()

	openDesktopWindow(url, appDataDir)
}
