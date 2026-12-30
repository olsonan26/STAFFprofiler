@echo off
cd /d "%~dp0"
echo Local owner review only: http://127.0.0.1:4186/
call npm run build:owner-review
if errorlevel 1 exit /b 1
node server.mjs --owner-review
pause
