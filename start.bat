@echo off
cd /d "%~dp0backend"
start "Backend" cmd /k npm run dev
cd /d "%~dp0frontend"
start "Frontend" cmd /k npm run dev
cd /d "%~dp0ai"
start "AI Service" cmd /k python -m uvicorn main:app --reload --port 8000
