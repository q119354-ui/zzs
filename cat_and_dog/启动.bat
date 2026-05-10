@echo off
cd /d "%~dp0"
title 宠物联机对决
mode con: cols=60 lines=12
color 0A
echo ========================================
echo        宠物联机对决 启动中...
echo ========================================
echo.
python main.py
if errorlevel 1 (
    echo.
    echo [错误] 启动失败，请确保已安装 Python
    echo 按任意键退出...
    pause >nul
)
