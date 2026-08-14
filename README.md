# NoteWise AI - Intelligent Student Notes Digitizer & Study Map

NoteWise AI is a full-stack web application designed for students to digitize handwritten notes using OpenCV pre-processing, extract text via TrOCR/Vision models, build automated Knowledge Maps, review Spaced Repetition flashcards, and interact with an AI Tutor.

---

## 🚀 Quickest Way to Run Both Backend & Frontend Together

### Method 1: One-Click Windows Script (`run_app.bat`)
Run the provided batch file in your terminal or double-click `run_app.bat`:

```powershell
.\run_app.bat
```

This will automatically open two terminal windows:
- **Backend Server**: Starts FastAPI on `http://localhost:8000`
- **Frontend Server**: Starts Next.js on `http://localhost:3000`

---

### Method 2: Manual 2-Terminal Setup

#### 1️⃣ Terminal 1 — Start FastAPI Backend:
```powershell
cd backend
python -m uvicorn app.main:app --reload --port 8000
```
> API Docs: `http://localhost:8000/docs`

#### 2️⃣ Terminal 2 — Start Next.js Frontend:
```powershell
cd frontend
npm run dev
```
> Web Portal: `http://localhost:3000`

---

### Method 3: Docker Compose
If you have Docker Desktop installed, run:

```powershell
docker compose up --build
```

---

## 🛠 Tech Stack
- **Frontend**: Next.js 15 (App Router), TypeScript, Tailwind CSS, Claymorphism Design System, Lucide Icons, KaTeX LaTeX renderer.
- **Backend**: FastAPI, Python 3.11, SQLAlchemy SQLite DB, OpenCV Preprocessor (Denoising, Deskewing, Binarization), Vision OCR Service.
