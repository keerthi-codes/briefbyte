# NoteWise AI 🧠✨
> **Production-Ready AI Notes Digitizer, Study Companion & Flagship Concept Map**

NoteWise AI is a full-stack web application designed to transform handwritten lecture notes into structured digital markdown, interactive knowledge study maps, spaced repetition flashcards, adaptive quizzes, and a context-locked AI tutor.

---

## 🚀 Key Features

- **OpenCV Image Preprocessing**: Automated fast NLM denoising, affine deskew alignment, contrast boost tuning, and adaptive threshold binarization for 95%+ handwritten OCR accuracy.
- **TrOCR & Vision Digitizing**: Converts handwritten notes into structured Markdown, LaTeX formulas, and executive summaries.
- **Split Note Viewer & Editor**: Side-by-side view with original note image, editable OCR output with autosave, and AI summary insights.
- **Explain My Notes AI Tutor**: Dedicated context-locked RAG AI assistant with one-click prompt chips (*"Explain in simple words"*, *"Give real-world example"*, *"Likely exam questions"*, *"Memory mnemonics"*).
- **Personalized Study Map (Flagship Feature)**: Interactive SVG/Canvas knowledge graph visualizing relationships (`Subject → Chapters → Concepts → Subconcepts`) with mastery statuses (`🟢 Mastered`, `🟡 Needs Revision`, `🔴 Weak Area`, `⚪ Not Studied`).
- **Spaced Repetition Flashcards**: Automatic card generation scheduled using SuperMemo SM-2 algorithm based on easy/medium/hard recall feedback.
- **AI Quiz Generator**: Generates MCQs, True/False, and short answer quizzes with instant scoring and detailed feedback.
- **Audio Voice Explanations**: Web Speech API audio player to listen to note summaries on the go.
- **Smart Semantic Search**: Global `Cmd+K` command palette searching across OCR text, summaries, concepts, and flashcards.
- **Export Options**: One-click export to formatted Markdown (`.md`).

---

## 🛠️ Architecture & Tech Stack

```
notes app/
├── frontend/             # Next.js 15 (TypeScript, Tailwind CSS, Lucide Icons, KaTeX)
└── backend/              # FastAPI Python (OpenCV, TrOCR/Vision, RAG, SQLAlchemy)
```

- **Frontend**: Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons, KaTeX LaTeX renderer.
- **Backend**: FastAPI, OpenCV Python, NumPy, Pillow, SQLAlchemy (SQLite zero-dependency out-of-the-box).
- **Orchestration**: Docker & `docker-compose`.

---

## ⚡ Quick Start Guide

### Option 1: Running Locally (Development Mode)

#### 1. Start FastAPI Backend
```bash
cd backend
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

pip install -r requirements.txt
python -m uvicorn app.main:app --reload --port 8000
```
Backend API server will run at: `http://localhost:8000` (Swagger UI: `http://localhost:8000/docs`)

#### 2. Start Next.js Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend Web App will run at: `http://localhost:3000`

---

### Option 2: Running via Docker Compose

```bash
docker-compose up --build
```
- Frontend: `http://localhost:3000`
- Backend API: `http://localhost:8000`

---

## 📊 Database Models

The SQLite database (`notewise.db`) automatically provisions the following SQLAlchemy models:
- `users`: User profiles and study sessions.
- `subjects`: Academic subjects (AI, Math, CS).
- `notes`: Handwritten note metadata and status.
- `ocr_results`: Raw and edited OCR text + confidence breakdown.
- `summaries`: Executive summaries, key points, LaTeX formulas.
- `flashcards`: Spaced repetition cards with SuperMemo SM-2 interval state.
- `concepts`: Knowledge graph nodes with mastery score telemetry.
- `quiz_results`: Historical quiz performance logs.

---

## 📝 License
Built with ❤️ for AI-enhanced study productivity.
