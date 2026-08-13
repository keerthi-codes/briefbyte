from sqlalchemy import Column, Integer, String, Text, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from app.db.database import Base

class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    name = Column(String, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    notes = relationship("Note", back_populates="user", cascade="all, delete-orphan")
    study_sessions = relationship("StudySession", back_populates="user", cascade="all, delete-orphan")

class Subject(Base):
    __tablename__ = "subjects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=False)
    description = Column(Text, nullable=True)
    color = Column(String, default="#6366f1")
    icon = Column(String, default="book-open")
    created_at = Column(DateTime, default=datetime.utcnow)

    notes = relationship("Note", back_populates="subject", cascade="all, delete-orphan")
    concepts = relationship("Concept", back_populates="subject", cascade="all, delete-orphan")

class Note(Base):
    __tablename__ = "notes"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    original_image_url = Column(Text, nullable=True)
    processed_image_url = Column(Text, nullable=True)
    status = Column(String, default="completed") # pending, processing, completed, error
    ocr_confidence = Column(Float, default=0.92)
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="notes")
    subject = relationship("Subject", back_populates="notes")
    pages = relationship("Page", back_populates="note", cascade="all, delete-orphan")
    ocr_results = relationship("OCRResult", back_populates="note", cascade="all, delete-orphan")
    summaries = relationship("Summary", back_populates="note", cascade="all, delete-orphan")
    flashcards = relationship("Flashcard", back_populates="note", cascade="all, delete-orphan")
    chats = relationship("AIChat", back_populates="note", cascade="all, delete-orphan")
    quizzes = relationship("QuizResult", back_populates="note", cascade="all, delete-orphan")

class Page(Base):
    __tablename__ = "pages"
    
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("notes.id"), nullable=False)
    page_number = Column(Integer, nullable=False)
    image_url = Column(Text, nullable=False)
    preprocessed_url = Column(Text, nullable=True)

    note = relationship("Note", back_populates="pages")

class OCRResult(Base):
    __tablename__ = "ocr_results"
    
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("notes.id"), nullable=False)
    raw_text = Column(Text, nullable=False)
    edited_text = Column(Text, nullable=False)
    confidence = Column(Float, default=0.92)
    blocks = Column(JSON, nullable=True) # Paragraph bounding boxes & confidence breakdown
    updated_at = Column(DateTime, default=datetime.utcnow)

    note = relationship("Note", back_populates="ocr_results")

class Summary(Base):
    __tablename__ = "summaries"
    
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("notes.id"), nullable=False)
    executive_summary = Column(Text, nullable=False)
    key_points = Column(JSON, nullable=False) # List of key points
    formulas = Column(JSON, nullable=True) # List of LaTeX formulas
    revision_notes = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    note = relationship("Note", back_populates="summaries")

class Flashcard(Base):
    __tablename__ = "flashcards"
    
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("notes.id"), nullable=False)
    card_type = Column(String, default="qa") # qa, concept, formula
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    category = Column(String, default="General")
    difficulty = Column(String, default="medium") # easy, medium, hard
    interval = Column(Integer, default=1) # Spaced repetition interval in days
    repetition_count = Column(Integer, default=0)
    ease_factor = Column(Float, default=2.5)
    last_reviewed_at = Column(DateTime, nullable=True)
    next_review_at = Column(DateTime, default=datetime.utcnow)
    created_at = Column(DateTime, default=datetime.utcnow)

    note = relationship("Note", back_populates="flashcards")

class Concept(Base):
    __tablename__ = "concepts"
    
    id = Column(Integer, primary_key=True, index=True)
    subject_id = Column(Integer, ForeignKey("subjects.id"), nullable=True)
    name = Column(String, index=True, nullable=False)
    chapter = Column(String, nullable=False, default="General")
    description = Column(Text, nullable=True)
    mastery_status = Column(String, default="needs_revision") # mastered, needs_revision, weak_area, not_studied
    mastery_score = Column(Float, default=65.0)
    review_count = Column(Integer, default=1)
    last_reviewed = Column(DateTime, default=datetime.utcnow)
    exam_relevance = Column(String, default="High")

    subject = relationship("Subject", back_populates="concepts")

class ConceptRelationship(Base):
    __tablename__ = "concept_relationships"
    
    id = Column(Integer, primary_key=True, index=True)
    source_id = Column(Integer, ForeignKey("concepts.id"), nullable=False)
    target_id = Column(Integer, ForeignKey("concepts.id"), nullable=False)
    relation_type = Column(String, default="prerequisite") # prerequisite, subtopic, related

class AIChat(Base):
    __tablename__ = "ai_chats"
    
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("notes.id"), nullable=False)
    role = Column(String, nullable=False) # user, assistant
    content = Column(Text, nullable=False)
    timestamp = Column(DateTime, default=datetime.utcnow)

    note = relationship("Note", back_populates="chats")

class QuizResult(Base):
    __tablename__ = "quiz_results"
    
    id = Column(Integer, primary_key=True, index=True)
    note_id = Column(Integer, ForeignKey("notes.id"), nullable=True)
    quiz_title = Column(String, nullable=False)
    total_questions = Column(Integer, nullable=False)
    correct_answers = Column(Integer, nullable=False)
    score_percentage = Column(Float, nullable=False)
    questions_data = Column(JSON, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    note = relationship("Note", back_populates="quizzes")

class StudySession(Base):
    __tablename__ = "study_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    duration_minutes = Column(Integer, nullable=False, default=15)
    session_type = Column(String, default="flashcard") # ocr, flashcard, quiz, ai_tutor
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="study_sessions")
