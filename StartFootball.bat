@echo off
cd /d "%~dp0"

echo Starting Football Match Intelligence...

start "Football Backend" cmd /k "node server\src\server.js"

start "Football Frontend" cmd /k "cd /d client && npx vite"

timeout /t 5 /nobreak >nul

start "" "http://localhost:5173"

exit