@echo off
cd /d "%~dp0"
echo This will serve the playable game to devices on your local network.
echo Use only on trusted private Wi-Fi. Press Ctrl+C to cancel.
pause
node tools/serve.mjs --wifi
if errorlevel 1 pause
