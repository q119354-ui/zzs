@echo off
chcp 65001 >nul
set "ROOT=%~dp0"
if "%ROOT:~-1%"=="\" set "ROOT=%ROOT:~0,-1%"

cd /d "%ROOT%"
if errorlevel 1 (
  echo 无法进入目录: %ROOT%
  pause
  exit /b 1
)

where python >nul 2>nul
if errorlevel 1 (
  echo 未检测到 Python，请先安装: https://www.python.org/downloads/
  pause
  exit /b 1
)

echo 正在安装/检查依赖（路径: %ROOT%）...
python -m pip install -q -r "%ROOT%\requirements.txt"
if errorlevel 1 (
  echo 依赖安装失败，请检查网络或 Python 环境。
  pause
  exit /b 1
)

echo.
echo ============================================================
echo   本机浏览器:  http://127.0.0.1:8000/
echo   手机/平板请与电脑连同一 WiFi，在浏览器打开下方地址之一:
echo ============================================================
where powershell >nul 2>nul
if not errorlevel 1 (
  powershell -NoProfile -ExecutionPolicy Bypass -Command "try { $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue | Where-Object { $_.IPAddress -notmatch '^127\.' }; if ($ips) { $ips | ForEach-Object { Write-Host ('   http://' + $_.IPAddress + ':8000/') } } else { Write-Host '   (未能自动列出，请执行 ipconfig 查看 IPv4 地址)' } } catch { Write-Host '   (请执行 ipconfig 查看 IPv4，浏览器打开 http://该IP:8000/)' }"
) else (
  echo    请在本机执行 ipconfig，将 IPv4 填入: http://你的IP:8000/
)
echo.
echo 若 Windows 防火墙弹出提示，请允许专用网络访问（端口 8000）。
echo 服务窗口已最小化到任务栏，关闭该窗口即停止游戏。
echo ============================================================
echo.

start "宠物对决-服务" /MIN "%ROOT%\server.cmd"

ping -n 4 127.0.0.1 >nul
start http://127.0.0.1:8000/

echo 已在电脑浏览器打开本机地址。按任意键关闭本说明窗口（服务仍在后台运行）...
pause >nul
