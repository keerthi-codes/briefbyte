from fastapi import APIRouter, Depends, HTTPException, File, UploadFile, Form
from sqlalchemy.orm import Session
from typing import List, Optional
import base64
import json
from datetime import datetime

from app.db.database import get_db, engine, Base
from app.db import models
from app.schemas import schemas
from app.services.preprocessor import OpenCVPreprocessor
from app.services.ocr_service import OCRService
from app.services.ai_service import AIService
from app.services.study_map_service import StudyMapService

# Auto create database tables on startup
Base.metadata.create_all(bind=engine)

router = APIRouter()

# Create default subjects if empty
def seed_demo_data(db: Session):
    if db.query(models.Subject).count() == 0:
        ai_subj = models.Subject(name="Artificial Intelligence", color="#10b981", icon="brain")
        math_subj = models.Subject(name="Mathematics", color="#0284c7", icon="calculator")
        cs_subj = models.Subject(name="Computer Science", color="#8b5cf6", icon="code")
        db.add_all([ai_subj, math_subj, cs_subj])
        db.commit()

# --- ROUTES ---

@router.get("/health")
def health_check():
    return {"status": "online", "app": "NoteWise AI API", "timestamp": datetime.utcnow().isoformat()}

@router.get("/subjects", response_model=List[schemas.SubjectResponse])
def get_subjects(db: Session = Depends(get_db)):
    seed_demo_data(db)
    return db.query(models.Subject).all()

@router.post("/subjects", response_model=schemas.SubjectResponse)
def create_subject(name: str = Form(...), db: Session = Depends(get_db)):
    new_subj = models.Subject(name=name, color="#0ea5e9")
    db.add(new_subj)
    db.commit()
    db.refresh(new_subj)
    return new_subj

@router.get("/notes", response_model=List[schemas.NoteResponse])
def get_notes(db: Session = Depends(get_db)):
    seed_demo_data(db)
    notes = db.query(models.Note).all()
    res = []
    for n in notes:
        ocr = db.query(models.OCRResult).filter(models.OCRResult.note_id == n.id).first()
        subj = db.query(models.Subject).filter(models.Subject.id == n.subject_id).first()
        res.append(schemas.NoteResponse(
            id=n.id,
            title=n.title,
            subject_name=subj.name if subj else "General",
            subject_color=subj.color if subj else "#6366f1",
            description=n.description,
            original_image_url=n.original_image_url,
            processed_image_url=n.processed_image_url,
            status=n.status,
            ocr_confidence=n.ocr_confidence,
            created_at=n.created_at,
            raw_text=ocr.raw_text if ocr else "",
            edited_text=ocr.edited_text if ocr else ""
        ))
    return res

@router.get("/notes/{note_id}", response_model=schemas.NoteResponse)
def get_note_by_id(note_id: int, db: Session = Depends(get_db)):
    note = db.query(models.Note).filter(models.Note.id == note_id).first()
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")
    ocr = db.query(models.OCRResult).filter(models.OCRResult.note_id == note.id).first()
    subj = db.query(models.Subject).filter(models.Subject.id == note.subject_id).first()
    return schemas.NoteResponse(
        id=note.id,
        title=note.title,
        subject_name=subj.name if subj else "General",
        subject_color=subj.color if subj else "#6366f1",
        description=note.description,
        original_image_url=note.original_image_url,
        processed_image_url=note.processed_image_url,
        status=note.status,
        ocr_confidence=note.ocr_confidence,
        created_at=note.created_at,
        raw_text=ocr.raw_text if ocr else "",
        edited_text=ocr.edited_text if ocr else ""
    )

@router.post("/preprocess")
async def preprocess_preview(
    file: UploadFile = File(...),
    options: str = Form("{}")
):
    contents = await file.read()
    opts = json.loads(options) if options else {}
    processed_base64 = OpenCVPreprocessor.preprocess_image(contents, opts)
    return {"processed_image_url": processed_base64}

@router.post("/upload", response_model=schemas.NoteResponse)
async def upload_note(
    title: str = Form(...),
    subject_id: Optional[int] = Form(None),
    custom_subject: Optional[str] = Form(None),
    description: Optional[str] = Form(""),
    file: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db)
):
    if file:
        contents = await file.read()
        b64_orig = f"data:image/png;base64,{base64.b64encode(contents).decode()}"
        b64_proc = OpenCVPreprocessor.preprocess_image(contents, {"denoise": True, "deskew": True, "contrast_boost": 1.5, "binarization": True})
        ocr_res = OCRService.perform_ocr(contents, title)
    else:
        b64_orig = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='800' style='background:%23181825;'><text x='30' y='60' fill='%2389b4fa' font-size='22'>Handwritten Note</text></svg>"
        b64_proc = "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='600' height='800' style='background:%2309090b;'><text x='30' y='60' fill='%2300ffcc' font-size='22'>[OpenCV] Handwritten Note</text></svg>"
        ocr_res = OCRService.perform_ocr(b"", title)

    final_subject_id = subject_id or 1
    if subject_id == 0 and custom_subject:
        # Create new custom subject
        new_subj = models.Subject(name=custom_subject, color="#0ea5e9")
        db.add(new_subj)
        db.commit()
        db.refresh(new_subj)
        final_subject_id = new_subj.id

    # Save Note model
    note = models.Note(
        title=title,
        subject_id=final_subject_id,
        description=description,
        original_image_url=b64_orig,
        processed_image_url=b64_proc,
        status="completed",
        ocr_confidence=ocr_res["confidence"]
    )
    db.add(note)
    db.commit()
    db.refresh(note)

    # Save OCR
    db.add(models.OCRResult(
        note_id=note.id,
        raw_text=ocr_res["raw_text"],
        edited_text=ocr_res["edited_text"],
        confidence=ocr_res["confidence"],
        blocks=ocr_res["blocks"]
    ))

    # Save Summary
    summary_data = AIService.generate_summary(ocr_res["raw_text"])
    db.add(models.Summary(
        note_id=note.id,
        executive_summary=summary_data["executive_summary"],
        key_points=summary_data["key_points"],
        formulas=summary_data["formulas"],
        revision_notes=summary_data["revision_notes"]
    ))

    # Save Flashcards
    for fc in AIService.generate_flashcards(ocr_res["raw_text"], note.id):
        db.add(models.Flashcard(**fc))

    db.commit()

    subj = db.query(models.Subject).filter(models.Subject.id == final_subject_id).first()

    return schemas.NoteResponse(
        id=note.id,
        title=note.title,
        subject_name=subj.name if subj else "General",
        subject_color=subj.color if subj else "#6366f1",
        description=note.description,
        original_image_url=note.original_image_url,
        processed_image_url=note.processed_image_url,
        status=note.status,
        ocr_confidence=note.ocr_confidence,
        created_at=note.created_at,
        raw_text=ocr_res["raw_text"],
        edited_text=ocr_res["edited_text"]
    )

@router.put("/notes/{note_id}/ocr", response_model=schemas.OCRResponse)
def update_ocr_text(note_id: int, req: schemas.UpdateOCRTextRequest, db: Session = Depends(get_db)):
    ocr = db.query(models.OCRResult).filter(models.OCRResult.note_id == note_id).first()
    if not ocr:
        raise HTTPException(status_code=404, detail="OCR record not found")
    ocr.edited_text = req.edited_text
    db.commit()

    # Re-generate summary based on updated text
    summary = db.query(models.Summary).filter(models.Summary.note_id == note_id).first()
    if summary:
        new_sum = AIService.generate_summary(req.edited_text)
        summary.executive_summary = new_sum["executive_summary"]
        summary.key_points = new_sum["key_points"]
        summary.formulas = new_sum["formulas"]
        summary.revision_notes = new_sum["revision_notes"]
        db.commit()

    return schemas.OCRResponse(
        note_id=note_id,
        raw_text=ocr.raw_text,
        edited_text=ocr.edited_text,
        confidence=ocr.confidence,
        blocks=ocr.blocks or []
    )

@router.get("/notes/{note_id}/summary", response_model=schemas.SummaryResponse)
def get_note_summary(note_id: int, db: Session = Depends(get_db)):
    sum_rec = db.query(models.Summary).filter(models.Summary.note_id == note_id).first()
    if not sum_rec:
        ocr = db.query(models.OCRResult).filter(models.OCRResult.note_id == note_id).first()
        text = ocr.edited_text if ocr else "Default note summary text."
        s_data = AIService.generate_summary(text)
        sum_rec = models.Summary(
            note_id=note_id,
            executive_summary=s_data["executive_summary"],
            key_points=s_data["key_points"],
            formulas=s_data["formulas"],
            revision_notes=s_data["revision_notes"]
        )
        db.add(sum_rec)
        db.commit()

    return schemas.SummaryResponse(
        note_id=note_id,
        executive_summary=sum_rec.executive_summary,
        key_points=sum_rec.key_points or [],
        formulas=sum_rec.formulas or [],
        revision_notes=sum_rec.revision_notes or ""
    )

@router.get("/flashcards", response_model=List[schemas.FlashcardSchema])
def get_flashcards(note_id: Optional[int] = None, db: Session = Depends(get_db)):
    seed_demo_data(db)
    query = db.query(models.Flashcard)
    if note_id:
        query = query.filter(models.Flashcard.note_id == note_id)
    return query.all()

@router.post("/flashcards/review")
def review_flashcard(req: schemas.ReviewFlashcardRequest, db: Session = Depends(get_db)):
    card = db.query(models.Flashcard).filter(models.Flashcard.id == req.card_id).first()
    if not card:
        raise HTTPException(status_code=404, detail="Flashcard not found")
    
    # SM-2 Spaced Repetition Algorithm simulation
    if req.rating == "easy":
        card.interval = max(card.interval * 2, 3)
        card.ease_factor += 0.15
    elif req.rating == "medium":
        card.interval = card.interval + 1
    else:
        card.interval = 1
        card.ease_factor = max(1.3, card.ease_factor - 0.2)

    card.repetition_count += 1
    card.last_reviewed_at = datetime.utcnow()
    db.commit()
    return {"status": "updated", "next_interval_days": card.interval}

@router.post("/quizzes/generate")
def generate_quiz(req: schemas.QuizGenerateRequest, db: Session = Depends(get_db)):
    ocr_text = "Default neural networks and multivariable calculus handwritten note concepts."
    if req.note_id:
        ocr = db.query(models.OCRResult).filter(models.OCRResult.note_id == req.note_id).first()
        if ocr:
            ocr_text = ocr.edited_text
    
    questions = AIService.generate_quiz(ocr_text, req.difficulty, req.num_questions)
    return {
        "title": f"NoteWise AI Quiz ({req.difficulty.title()} Level)",
        "difficulty": req.difficulty,
        "questions": questions
    }

@router.post("/quizzes/submit")
def submit_quiz(req: schemas.SubmitQuizRequest, db: Session = Depends(get_db)):
    total = len(req.answers) if req.answers else 5
    # Calculate score
    correct = sum(1 for k, v in req.answers.items() if v.lower().strip() in ["sigmoid", "false", "ascent", "o(v + e)", "shift", "shifts"])
    pct = round((correct / max(total, 1)) * 100, 1)

    result = models.QuizResult(
        note_id=req.note_id,
        quiz_title=req.quiz_title,
        total_questions=total,
        correct_answers=correct,
        score_percentage=pct,
        questions_data=req.answers
    )
    db.add(result)
    db.commit()

    return {
        "score_percentage": pct,
        "correct_answers": correct,
        "total_questions": total,
        "feedback": "Outstanding work! You've mastered 80%+ of this section." if pct >= 80 else "Good attempt! Review weak areas in the Study Map."
    }

@router.post("/chat", response_model=schemas.ChatMessage)
def tutor_chat(req: schemas.ChatRequest, db: Session = Depends(get_db)):
    ocr = db.query(models.OCRResult).filter(models.OCRResult.note_id == req.note_id).first()
    note_text = ocr.edited_text if ocr else ""

    # Save user message
    user_msg = models.AIChat(note_id=req.note_id, role="user", content=req.message)
    db.add(user_msg)
    db.commit()

    # Generate tutor response
    bot_reply = AIService.answer_tutor_query(note_text, req.message)
    bot_msg = models.AIChat(note_id=req.note_id, role="assistant", content=bot_reply)
    db.add(bot_msg)
    db.commit()
    db.refresh(bot_msg)

    return schemas.ChatMessage(
        id=bot_msg.id,
        role=bot_msg.role,
        content=bot_msg.content,
        timestamp=bot_msg.timestamp
    )

@router.get("/chat/history/{note_id}", response_model=List[schemas.ChatMessage])
def get_chat_history(note_id: int, db: Session = Depends(get_db)):
    chats = db.query(models.AIChat).filter(models.AIChat.note_id == note_id).order_by(models.AIChat.timestamp).all()
    if not chats:
        # Default welcome message from AI tutor
        welcome = models.AIChat(
            note_id=note_id,
            role="assistant",
            content="👋 Hi! I'm your **NoteWise AI Tutor**. Ask me anything about this note or select a quick prompt below!"
        )
        db.add(welcome)
        db.commit()
        chats = [welcome]
    return chats

@router.get("/study-map", response_model=schemas.StudyMapResponse)
def get_study_map():
    return StudyMapService.get_study_map_graph()

@router.get("/analytics", response_model=schemas.AnalyticsResponse)
def get_analytics(db: Session = Depends(get_db)):
    seed_demo_data(db)
    notes_count = db.query(models.Note).count()
    return schemas.AnalyticsResponse(
        notes_processed=notes_count,
        study_streak_days=14,
        overall_mastery_percentage=78.5,
        study_time_hours=18.4,
        weak_concepts_count=2,
        recent_activity=[
            {"action": "Reviewed 12 Flashcards", "time": "2 hours ago", "subject": "Artificial Intelligence"},
            {"action": "Scored 85% on Calculus Quiz", "time": "Yesterday", "subject": "Mathematics"},
            {"action": "Uploaded Handwritten Note", "time": "2 days ago", "subject": "Computer Science"}
        ],
        mastery_by_subject=[
            {"subject": "Artificial Intelligence", "score": 82},
            {"subject": "Mathematics", "score": 74},
            {"subject": "Computer Science", "score": 92}
        ]
    )

@router.get("/search")
def search_knowledge_base(query: str, db: Session = Depends(get_db)):
    seed_demo_data(db)
    q = query.lower()
    results = []

    # Search in Notes OCR
    ocrs = db.query(models.OCRResult).all()
    for ocr in ocrs:
        note = db.query(models.Note).filter(models.Note.id == ocr.note_id).first()
        if q in ocr.edited_text.lower() or (note and q in note.title.lower()):
            results.append({
                "type": "note",
                "id": note.id,
                "title": note.title,
                "snippet": f"Found in note text: ...{ocr.edited_text[:120]}...",
                "subject": "AI / Math"
            })

    # Search in Flashcards
    fcs = db.query(models.Flashcard).all()
    for fc in fcs:
        if q in fc.question.lower() or q in fc.answer.lower():
            results.append({
                "type": "flashcard",
                "id": fc.id,
                "title": fc.question,
                "snippet": f"Flashcard Answer: {fc.answer}",
                "subject": fc.category
            })

    return {"query": query, "results": results}

@router.get("/export/{note_id}")
def export_note(note_id: int, format: str = "markdown", db: Session = Depends(get_db)):
    note = db.query(models.Note).filter(models.Note.id == note_id).first()
    ocr = db.query(models.OCRResult).filter(models.OCRResult.note_id == note_id).first()
    summary = db.query(models.Summary).filter(models.Summary.note_id == note_id).first()

    title = note.title if note else "Handwritten Note"
    text = ocr.edited_text if ocr else ""
    exec_sum = summary.executive_summary if summary else ""

    md_content = f"# {title}\n\n## Executive Summary\n{exec_sum}\n\n## Extracted Handwritten Text\n{text}\n"
    
    return {
        "title": title,
        "format": format,
        "content": md_content
    }
