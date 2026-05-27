@echo off
title AeroGuard-AI Autonomous Cyber Defense System Launcher

echo ==============================================================
echo           AeroGuard-AI Autonomous Cyber Defense System
echo           Airport SOC ^& Digital Twin Command Center
echo ==============================================================
echo.

:: Ensure python environment has dependencies
echo [*] Checking and installing Python Backend dependencies...
cd backend
pip install -r requirements.txt
if %ERRORLEVEL% neq 0 (
    echo [!] Warning: Failed to install Python dependencies automatically. 
    echo     Please make sure Python is installed and added to PATH.
)

:: Start FastAPI Backend in background
echo [*] Starting FastAPI Backend Core (Port 8000)...
start "AeroGuard-AI Backend" cmd /c "python run.py"

:: Start React Vite Frontend in background
echo [*] Starting React SOC Dashboard (Port 5173)...
cd ../frontend
start "AeroGuard-AI Dashboard" cmd /c "npm run dev"

echo.
echo [+] Scaffold complete! Launching Command Center Dashboard...
ping 127.0.0.1 -n 6 >nul
start http://localhost:5173

echo.
echo ==============================================================
echo [+] System Running. Leave these terminals open during the demo.
echo ==============================================================
exit
