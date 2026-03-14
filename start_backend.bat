@echo off
echo ============================================
echo   FinWise Backend Launcher
echo ============================================
echo.
cd /d "%~dp0backend"

:: Check if .env exists, if not copy from example
if not exist ".env" (
    if exist ".env.example" (
        copy ".env.example" ".env"
        echo [INFO] Created .env from .env.example
        echo [ACTION] Please edit backend\.env and add your GEMINI_API_KEY for full AI features.
        echo.
    )
)

:: Install dependencies if needed
echo [INFO] Installing / verifying Python dependencies...
pip install -r requirements.txt --quiet

echo.
echo [INFO] Starting FinWise API server at http://localhost:8000
echo [INFO] Press Ctrl+C to stop the server.
echo ============================================
echo.
uvicorn main:app --reload --host 0.0.0.0 --port 8000
pause
