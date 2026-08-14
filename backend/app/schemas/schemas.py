from pydantic import BaseModel, Field
from typing import Optional, List, Any
from datetime import datetime

# OpenCV Preprocessing Config Schema
class PreprocessOptions(BaseModel):
    denoise: bool = True
    denoise_strength: int = 10
    deskew: bool = True
    contrast_boost: float = 1.5
    brightness: int = 10
    binarization: bool = True
    adaptive_threshold_block_size: int = 11

# OCR Request / Response
class OCRResponse(BaseModel):
    note_id: int
    raw_text: str
    edited_text: str
    confidence: float
    blocks: List[dict]

class UpdateOCRTextRequest(BaseModel):
    edited_text: str

# Summary Response
class SummaryResponse(BaseModel):
    note_id: int
    executive_summary: str
    key_points: List[str]
    formulas: List[str]
    revision_notes: str

# Flashcard Schemas
class FlashcardSchema(BaseModel):
    id: Optional[int] = None
    note_id: int
    card_type: str = "qa"
    question: str
    answer: str
    category: str = "General"
    difficulty: str = "medium"
    interval: int = 1
    repetition_count: int = 0
    next_review_at: Optional[datetime] = None

    class Config:
        from_attributes = True

class ReviewFlashcardRequest(BaseModel):
    card_id: int
    rating: str # easy, medium, hard

# Quiz Schemas
class QuizQuestion(BaseModel):
    id: int
    type: str # mcq, true_false, fill_blank, short_answer
    question: str
    options: Optional[List[str]] = None
    correct_answer: str
    explanation: str

class QuizGenerateRequest(BaseModel):
    note_id: Optional[int] = None
    subject_id: Optional[int] = None
    difficulty: str = "medium"
    num_questions: int = 5

class SubmitQuizRequest(BaseModel):
    quiz_title: str
    note_id: Optional[int] = None
    answers: dict # question_id -> user answer string

# AI Chat Schemas
class ChatMessage(BaseModel):
    id: Optional[int] = None
    role: str
    content: str
    timestamp: Optional[datetime] = None

class ChatRequest(BaseModel):
    note_id: int
    message: str

# Study Map Schemas
class ConceptNode(BaseModel):
    id: int
    name: str
    subject: str
    chapter: str
    description: str
    mastery_status: str # mastered, needs_revision, weak_area, not_studied
    mastery_score: float
    review_count: int
    last_reviewed: Optional[datetime] = None
    exam_relevance: str

class ConceptLink(BaseModel):
    source: int
    target: int
    relation: str

class StudyMapResponse(BaseModel):
    nodes: List[ConceptNode]
    links: List[ConceptLink]
    insights: List[str]

# Note Schemas
class NoteCreateRequest(BaseModel):
    title: str
    subject_id: Optional[int] = None
    description: Optional[str] = None
    image_base64: Optional[str] = None

class NoteResponse(BaseModel):
    id: int
    title: str
    subject_name: Optional[str] = None
    subject_color: Optional[str] = None
    description: Optional[str] = None
    original_image_url: Optional[str] = None
    processed_image_url: Optional[str] = None
    status: str
    ocr_confidence: float
    created_at: datetime
    raw_text: Optional[str] = None
    edited_text: Optional[str] = None

    class Config:
        from_attributes = True

# Analytics Response
class AnalyticsResponse(BaseModel):
    notes_processed: int
    study_streak_days: int
    overall_mastery_percentage: float
    study_time_hours: float
    weak_concepts_count: int
    recent_activity: List[dict]
    mastery_by_subject: List[dict]

# Subject Schema
class SubjectResponse(BaseModel):
    id: int
    name: str
    color: str
    icon: Optional[str] = None

    class Config:
        from_attributes = True
