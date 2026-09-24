@echo off
echo ===================================================
echo 🍯 Honey Chain Unified Single-Site Launcher
echo ===================================================

set "PATH=C:\Users\Yema sri\AppData\Local\Programs\nodejs;%PATH%"

echo 1. Starting Python FastAPI AI Microservice (Port 8000)...
start "Honey Chain AI (Port 8000)" cmd /k "cd /d "%~dp0ai" && python -m uvicorn api.main:app --host 0.0.0.0 --port 8000"

timeout /t 2 /nobreak >nul

echo 2. Starting Unified Honey Chain Server (Port 5000)...
start "Honey Chain Unified (Port 5000)" cmd /k "cd /d "%~dp0backend" && node server.js"

timeout /t 2 /nobreak >nul

echo.
echo ===================================================
echo 🚀 Honey Chain Unified Site is Ready!
echo.
echo 🌐 SINGLE UNIFIED URL:
echo    http://localhost:5000/
echo.
echo (Includes Frontend Web UI, REST API, AI Proxy,
echo  SSE Telemetry Stream, and QR Verifier in ONE site!)
echo ===================================================
timeout /t 5
start http://localhost:5000/
