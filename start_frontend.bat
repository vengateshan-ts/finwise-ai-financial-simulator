@echo off
echo ============================================
echo   FinWise Frontend Launcher
echo ============================================
echo.
cd /d "%~dp0frontend"
echo [INFO] Installing npm dependencies (first run may take a moment)...
call npm install
echo.
echo [INFO] Starting frontend dev server at http://localhost:5173
echo ============================================
echo.
call npm run dev
pause
