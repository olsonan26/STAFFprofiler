@echo off
cd /d "%~dp0"
echo Open http://127.0.0.1:4186/ for the fictional preview.
call npm run build
if errorlevel 1 exit /b 1
node server.mjs --production
pause
