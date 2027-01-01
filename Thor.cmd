@echo off
cd /d "%~dp0"
node tools/serve.mjs --thor
if errorlevel 1 pause
