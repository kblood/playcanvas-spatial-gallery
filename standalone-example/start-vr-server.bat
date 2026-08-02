@echo off
title Spatial Gallery VR Server
echo.
echo ========================================
echo    Spatial Gallery VR Server Launcher
echo ========================================
echo.

REM Change to the correct directory
cd /d "%~dp0"

REM Display current directory
echo Current directory: %CD%
echo.

REM Check if SSL certificates exist
if not exist "cert.pem" (
    echo [INFO] SSL certificates not found. Creating self-signed certificates...
    echo [WARNING] You will need to accept the security warning in your browser/VR headset
    echo.

    REM Check if OpenSSL is available
    openssl version >nul 2>&1
    if errorlevel 1 (
        echo [ERROR] OpenSSL not found! Please install OpenSSL or Git for Windows.
        echo You can also manually create certificates using other tools.
        echo.
        pause
        exit /b 1
    )

    REM Create self-signed SSL certificate
    echo Creating SSL certificate...
    openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes -subj "//C=US\ST=Local\L=Local\O=SpatialGallery\CN=localhost" >nul 2>&1

    if exist "cert.pem" (
        echo [SUCCESS] SSL certificates created successfully!
    ) else (
        echo [ERROR] Failed to create SSL certificates.
        pause
        exit /b 1
    )
    echo.
)

REM Get local IP addresses
echo [INFO] Detecting network configuration...
for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr "IPv4"') do (
    set "ip=%%i"
    set "ip=!ip: =!"
    if not "!ip!"=="127.0.0.1" (
        if not defined MAIN_IP set "MAIN_IP=!ip!"
    )
)

REM Enable delayed expansion for the IP detection
setlocal enabledelayedexpansion

REM Display connection information
echo.
echo ========================================
echo    Server Access Information
echo ========================================
echo.
echo [LOCAL ACCESS]
echo   https://localhost:8443
echo   https://127.0.0.1:8443
echo.
if defined MAIN_IP (
    echo [VR HEADSET ACCESS]
    echo   https://!MAIN_IP!:8443
    echo.
    echo   ^> Use this URL in your VR headset browser
    echo   ^> You MUST accept the security certificate warning
) else (
    echo [VR HEADSET ACCESS]
    echo   Check your IP with: ipconfig
    echo   Use: https://YOUR_IP:8443
)
echo.
echo [IMPORTANT NOTES]
echo   * HTTPS is REQUIRED for WebXR/VR functionality
echo   * You must accept the security warning for self-signed certificates
echo   * Make sure your VR headset is on the same WiFi network
echo   * For Meta Quest: Use the built-in browser
echo   * For other headsets: Check WebXR browser compatibility
echo.
echo ========================================

REM Check if Node.js is available
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js not found! Please install Node.js from https://nodejs.org
    echo.
    pause
    exit /b 1
)

echo [INFO] Starting HTTPS server...
echo [INFO] Press Ctrl+C to stop the server
echo.

REM Start the HTTPS server
npx serve . --ssl-cert ./cert.pem --ssl-key ./key.pem --listen tcp://0.0.0.0:8443 --cors

echo.
echo [INFO] Server stopped.
pause