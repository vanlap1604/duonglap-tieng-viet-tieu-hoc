#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

echo "==> 1/3 Chạy kiểm thử và build giao diện (React + Vite)..."
cd "$ROOT_DIR/frontend"
npm test
npm run build

echo "==> 2/3 Nhúng giao diện vào ứng dụng Desktop..."
rm -rf "$ROOT_DIR/desktop/dist"
cp -r "$ROOT_DIR/frontend/dist" "$ROOT_DIR/desktop/dist"

echo "==> 3/3 Biên dịch file chạy độc lập Windows (.exe)..."
mkdir -p "$ROOT_DIR/dist"
cd "$ROOT_DIR/desktop"
GOOS=windows GOARCH=amd64 CGO_ENABLED=0 \
  go build -trimpath -ldflags="-H windowsgui -s -w" \
  -o "$ROOT_DIR/dist/DuongLap-TiengVietTieuHoc.exe" .

echo ""
echo "✅ Hoàn tất! File .exe tự chạy đã sẵn sàng tại:"
echo "   $ROOT_DIR/dist/DuongLap-TiengVietTieuHoc.exe"
ls -lh "$ROOT_DIR/dist/DuongLap-TiengVietTieuHoc.exe"
