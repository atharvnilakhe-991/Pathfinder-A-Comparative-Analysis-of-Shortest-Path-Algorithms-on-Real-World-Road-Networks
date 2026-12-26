@echo off
echo ====================================================
echo Starting Pathfinder Backend (FastAPI + C++ Engine)
echo ====================================================
start "Pathfinder Backend" cmd /k "cd /d %~dp0backend && `python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

echo ====================================================
echo Starting Pathfinder Frontend (Vite React)
echo ====================================================
start "Pathfinder Frontend" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo ====================================================
echo Services are launching!
echo Frontend: http://localhost:5173
echo Backend API: http://127.0.0.1:8000/docs
echo ====================================================
