@echo off
echo ===================================================
echo   Launching NoteWise AI Backend & Frontend...
echo ===================================================
echo.

start "NoteWise FastAPI Backend (Port 8000)" cmd /k "cd backend && python init_mysql.py && python -m uvicorn app.main:app --reload --port 8000"
start "NoteWise Next.js Frontend (Port 3000)" cmd /k "cd frontend && npm run dev"

echo.
echo Both servers are starting up!
echo   - Backend API: http://localhost:8000
echo   - Frontend Portal: http://localhost:3000
echo ===================================================
