@echo off
chcp 65001 >nul
setlocal

echo ==^> 1/3 Cai dat va build giao dien (React + Vite)...
cd /d "%~dp0frontend"
call npm install
call npm run build
if errorlevel 1 exit /b 1

echo ==^> 2/3 Nhung giao dien vao ung dung Desktop...
if exist "%~dp0desktop\dist" rmdir /s /q "%~dp0desktop\dist"
xcopy /E /I /Y "%~dp0frontend\dist" "%~dp0desktop\dist" >nul

echo ==^> 3/3 Bien dich file .exe tu chay khong can cai dat...
if not exist "%~dp0dist" mkdir "%~dp0dist"
cd /d "%~dp0desktop"
set GOOS=windows
set GOARCH=amd64
set CGO_ENABLED=0
go build -trimpath -ldflags="-H windowsgui -s -w" -o "%~dp0dist\DuongLap-TiengVietTieuHoc.exe" .
if errorlevel 1 exit /b 1

echo.
echo [OK] Da tao thanh cong file portable:
echo      %~dp0dist\DuongLap-TiengVietTieuHoc.exe
pause
