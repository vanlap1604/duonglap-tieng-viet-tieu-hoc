//go:build !windows

package main

import (
	"fmt"
	"os"
	"os/signal"
	"syscall"
)

func openDesktopWindow(url string, _ string) {
	fmt.Printf("DuongLap Tiếng Việt Tiểu Học đang chạy tại: %s\n", url)
	fmt.Println("Nhấn Ctrl+C để thoát.")
	sig := make(chan os.Signal, 1)
	signal.Notify(sig, os.Interrupt, syscall.SIGTERM)
	<-sig
}
