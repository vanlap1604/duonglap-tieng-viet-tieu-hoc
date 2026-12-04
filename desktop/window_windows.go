//go:build windows

package main

import (
	"fmt"
	"os"
	"os/exec"
	"path/filepath"
	"syscall"
	"time"
	"unsafe"

	"github.com/jchv/go-webview2"
	"golang.org/x/sys/windows"
)

var (
	kernel32                      = windows.NewLazySystemDLL("kernel32.dll")
	procGetModuleHandleW          = kernel32.NewProc("GetModuleHandleW")
	user32                        = windows.NewLazySystemDLL("user32.dll")
	procSetProcessDpiAware        = user32.NewProc("SetProcessDPIAware")
	procSetProcessDpiAwareContext = user32.NewProc("SetProcessDpiAwarenessContext")
	procSystemParametersInfoW     = user32.NewProc("SystemParametersInfoW")
	procSetWindowPos              = user32.NewProc("SetWindowPos")
	procShowWindow                = user32.NewProc("ShowWindow")
	procIsZoomed                  = user32.NewProc("IsZoomed")
	procPostMessageW              = user32.NewProc("PostMessageW")
	procSendMessageW              = user32.NewProc("SendMessageW")
	procLoadImageW                = user32.NewProc("LoadImageW")
)

const (
	spiGetWorkArea = 0x0030
	swMaximize     = 3
	swMinimize     = 6
	swRestore      = 9
	swpNoZOrder    = 0x0004
	swpShowWindow  = 0x0040
	wmClose        = 0x0010
	wmSetIcon      = 0x0080
	iconSmall      = 0
	iconBig        = 1
	imageIcon      = 1
	lrDefaultColor = 0x0000
	lrShared       = 0x8000
)

type winRect struct {
	Left   int32
	Top    int32
	Right  int32
	Bottom int32
}

type win32WindowController struct {
	w    webview2.WebView
	hwnd uintptr
}

func (c *win32WindowController) Minimize() {
	c.w.Dispatch(func() {
		_, _, _ = procShowWindow.Call(c.hwnd, swMinimize)
	})
}

func (c *win32WindowController) IsMaximized() bool {
	r, _, _ := procIsZoomed.Call(c.hwnd)
	return r != 0
}

func (c *win32WindowController) ToggleMaximize() bool {
	wasZoomed := c.IsMaximized()
	targetCmd := uintptr(swMaximize)
	if wasZoomed {
		targetCmd = uintptr(swRestore)
	}
	c.w.Dispatch(func() {
		_, _, _ = procShowWindow.Call(c.hwnd, targetCmd)
	})
	return !wasZoomed
}

func (c *win32WindowController) Close() {
	c.w.Dispatch(func() {
		_, _, _ = procPostMessageW.Call(c.hwnd, wmClose, 0, 0)
	})
}

func applyEmbeddedWindowIcon(hwnd uintptr, iconID uintptr) {
	hInst, _, _ := procGetModuleHandleW.Call(0)
	if hInst == 0 {
		return
	}
	if hBig, _, _ := procLoadImageW.Call(hInst, iconID, imageIcon, 48, 48, lrDefaultColor|lrShared); hBig != 0 {
		_, _, _ = procSendMessageW.Call(hwnd, wmSetIcon, iconBig, hBig)
	}
	if hSmall, _, _ := procLoadImageW.Call(hInst, iconID, imageIcon, 16, 16, lrDefaultColor|lrShared); hSmall != 0 {
		_, _, _ = procSendMessageW.Call(hwnd, wmSetIcon, iconSmall, hSmall)
	}
}

func enableDpiAwareness() {
	if err := procSetProcessDpiAwareContext.Find(); err == nil {
		dpiContextPerMonitorAwareV2 := ^uintptr(3)
		r, _, _ := procSetProcessDpiAwareContext.Call(dpiContextPerMonitorAwareV2)
		if r != 0 {
			return
		}
	}
	if err := procSetProcessDpiAware.Find(); err == nil {
		_, _, _ = procSetProcessDpiAware.Call()
	}
}

func getWorkArea() (left, top, width, height int) {
	var rc winRect
	r, _, _ := procSystemParametersInfoW.Call(spiGetWorkArea, 0, uintptr(unsafe.Pointer(&rc)), 0)
	if r != 0 && rc.Right > rc.Left && rc.Bottom > rc.Top {
		return int(rc.Left), int(rc.Top), int(rc.Right - rc.Left), int(rc.Bottom - rc.Top)
	}
	return 0, 0, 1280, 720
}

func clampInt(val, minVal, maxVal int) int {
	if maxVal < minVal {
		return maxVal
	}
	if val < minVal {
		return minVal
	}
	if val > maxVal {
		return maxVal
	}
	return val
}

func openDesktopWindow(url string, appDataDir string) {
	enableDpiAwareness()

	workLeft, workTop, workW, workH := getWorkArea()
	maxW := workW - 36
	maxH := workH - 36
	if maxW < 640 {
		maxW = workW
	}
	if maxH < 480 {
		maxH = workH
	}
	winW := clampInt(int(float64(workW)*0.86), 800, min(1180, maxW))
	winH := clampInt(int(float64(workH)*0.88), 560, min(740, maxH))

	webviewDataDir := filepath.Join(appDataDir, "webview2")
	_ = os.MkdirAll(webviewDataDir, 0o755)

	w := webview2.NewWithOptions(webview2.WebViewOptions{
		Debug:     false,
		AutoFocus: true,
		DataPath:  webviewDataDir,
		WindowOptions: webview2.WindowOptions{
			Title:  "DuongLap Tiếng Việt Tiểu Học (Lớp 1 – Lớp 5)",
			Width:  uint(winW),
			Height: uint(winH),
			IconId: 1,
			Center: false,
		},
	})
	if w != nil {
		defer w.Destroy()

		hwnd := uintptr(w.Window())
		applyEmbeddedWindowIcon(hwnd, 1)

		posX := workLeft + max(0, (workW-winW)/2)
		posY := workTop + max(0, (workH-winH)/2)
		_, _, _ = procSetWindowPos.Call(
			hwnd,
			0,
			uintptr(posX),
			uintptr(posY),
			uintptr(winW),
			uintptr(winH),
			swpNoZOrder|swpShowWindow,
		)

		minW := min(780, winW)
		minH := min(540, winH)
		w.SetSize(minW, minH, webview2.HintMin)

		setWindowController(&win32WindowController{w: w, hwnd: hwnd})
		defer setWindowController(nil)

		w.Navigate(url)
		w.Run()
		return
	}

	if openBrowserAppMode(url, winW, winH, appDataDir) {
		return
	}

	cmd := exec.Command("rundll32", "url.dll,FileProtocolHandler", url)
	cmd.SysProcAttr = &syscall.SysProcAttr{HideWindow: true}
	_ = cmd.Start()
	for {
		time.Sleep(time.Hour)
	}
}

func openBrowserAppMode(url string, winW, winH int, appDataDir string) bool {
	candidates := []string{
		filepath.Join(os.Getenv("ProgramFiles(x86)"), "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(os.Getenv("ProgramFiles"), "Microsoft", "Edge", "Application", "msedge.exe"),
		filepath.Join(os.Getenv("ProgramFiles"), "Google", "Chrome", "Application", "chrome.exe"),
		filepath.Join(os.Getenv("ProgramFiles(x86)"), "Google", "Chrome", "Application", "chrome.exe"),
	}
	userDataDir := filepath.Join(appDataDir, "browser-profile")
	for _, bin := range candidates {
		if bin == "" {
			continue
		}
		if _, err := os.Stat(bin); err == nil {
			cmd := exec.Command(
				bin,
				fmt.Sprintf("--app=%s", url),
				fmt.Sprintf("--user-data-dir=%s", userDataDir),
				fmt.Sprintf("--window-size=%d,%d", winW, winH),
				"--disable-extensions",
			)
			if err := cmd.Start(); err == nil {
				_ = cmd.Wait()
				return true
			}
		}
	}
	return false
}
