# Resume Builder + AI Review

A full-stack project with:
- React frontend for resume form entry
- Node.js + Express backend with MongoDB persistence
- FastAPI service for AI-style resume review
- Resume text export and AI review suggestions

## Structure
- frontend/ - Vite + React UI
- backend/ - Express API and MongoDB integration
- ai/ - FastAPI review service

## Run locally

### One-click start
Double-click start.bat from the project root.

### Manual start

#### Backend
cd backend
npm install
copy .env.example .env
npm run dev

#### Frontend
cd frontend
npm install
npm run dev

#### AI service
cd ai
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
