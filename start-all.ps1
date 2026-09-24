# Honey Chain Unified Single-Site Launcher
$nodeDir = "C:\Users\Yema sri\AppData\Local\Programs\nodejs"
$env:Path = "$nodeDir;" + $env:Path

Write-Host "🍯 Launching Honey Chain Unified Platform..." -ForegroundColor Yellow

# 1. Start Python FastAPI AI Microservice (Port 8000)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\SIH\ai'; python -m uvicorn api.main:app --host 0.0.0.0 --port 8000"
Start-Sleep -Seconds 2

# 2. Start Unified Express Server (Port 5000) - Serves Frontend SPA + REST APIs + SSE + AI Proxy
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'd:\SIH\backend'; `$env:Path = '$nodeDir;' + `$env:Path; node server.js"
Start-Sleep -Seconds 2

Write-Host ""
Write-Host "===================================================" -ForegroundColor Green
Write-Host "🚀 HONEY CHAIN UNIFIED SINGLE-SITE IS LIVE!" -ForegroundColor Green
Write-Host "🌐 SINGLE LOCALHOST URL:" -ForegroundColor Yellow
Write-Host "   http://localhost:5000/" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Green

# Open in default browser
Start-Process "http://localhost:5000/"
