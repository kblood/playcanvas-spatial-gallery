@echo off
title Quick VR Server
cd /d "%~dp0"

REM Quick certificate creation if needed
if not exist "cert.pem" (
    echo Creating SSL certificates...
    openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes -subj "//C=US\ST=Local\L=Local\O=SpatialGallery\CN=localhost" >nul 2>&1
)

REM Get IP for VR headset
for /f "tokens=2 delims=:" %%i in ('ipconfig ^| findstr "IPv4" ^| findstr /v "127.0.0.1"') do (
    set "ip=%%i"
    goto :found
)
:found
set ip=%ip: =%

echo.
echo ===============================
echo  VR HEADSET URL: https://%ip%:8443
echo ===============================
echo.
echo Starting server...

REM Start server
npx serve . --ssl-cert ./cert.pem --ssl-key ./key.pem --listen tcp://0.0.0.0:8443 --cors