const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

export interface Note {
  id: number;
  title: string;
  subject_name?: string;
  subject_color?: string;
  description?: string;
  original_image_url?: string;
  processed_image_url?: string;
  status: string;
  ocr_confidence: number;
  created_at: string;
  raw_text?: string;
  edited_text?: string;
}

export interface Subject {
  id: number;
  name: string;
  color: string;
  icon?: string;
}

export interface SummaryData {
  note_id: number;
  executive_summary: string;
  key_points: string[];
  formulas: string[];
  revision_notes: string;
}

export interface Flashcard {
  id: number;
  note_id: number;
  card_type: string;
  question: string;
  answer: string;
  category: string;
  difficulty: string;
  interval: number;
  repetition_count: number;
  next_review_at?: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correct_option_index: number;
  subject: string;
  explanation: string;
}

export interface QuizSubmissionResult {
  score: number;
  total_questions: number;
  correct_count: number;
  feedback: string;
}

export interface ChatMessage {
  id?: number;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
}

export interface ConceptNode {
  id: number;
  name: string;
  subject: string;
  chapter: string;
  description: string;
  mastery_status: "mastered" | "needs_revision" | "weak_area" | "not_studied";
  mastery_score: number;
  review_count: number;
  last_reviewed?: string;
  exam_relevance: string;
}

export interface ConceptLink {
  source: number;
  target: number;
  relation: string;
}

export interface StudyMapData {
  nodes: ConceptNode[];
  links: ConceptLink[];
  insights: string[];
}

export interface AnalyticsData {
  notes_processed: number;
  study_streak_days: number;
  overall_mastery_percentage: number;
  study_time_hours: number;
  weak_concepts_count: number;
  recent_activity: { action: string; time: string; subject: string }[];
  mastery_by_subject: { subject: string; score: number }[];
}

export const fetchNotes = async (): Promise<Note[]> => {
  const res = await fetch(`${API_BASE_URL}/notes`);
  if (!res.ok) throw new Error("Failed to fetch notes");
  return await res.json();
};

export const fetchSubjects = async (): Promise<Subject[]> => {
  const res = await fetch(`${API_BASE_URL}/subjects`);
  if (!res.ok) throw new Error("Failed to fetch subjects");
  return await res.json();
};

export const createSubject = async (name: string): Promise<Subject> => {
  try {
    const formData = new FormData();
    formData.append("name", name);
    const res = await fetch(`${API_BASE_URL}/subjects`, {
      method: "POST",
      body: formData,
    });
    if (!res.ok) throw new Error("Failed to create subject");
    return await res.json();
  } catch (err) {
    return { id: Date.now(), name, color: "#0ea5e9" };
  }
};

export const fetchNoteById = async (id: number): Promise<Note> => {
  const res = await fetch(`${API_BASE_URL}/notes/${id}`);
  if (!res.ok) throw new Error("Note not found");
  return await res.json();
};

export const uploadNote = async (title: string, description: string, subjectId: number, customSubject: string, file?: File): Promise<Note> => {
  const formData = new FormData();
  formData.append("title", title);
  formData.append("description", description);
  formData.append("subject_id", subjectId.toString());
  if (subjectId === 0 && customSubject) {
    formData.append("custom_subject", customSubject);
  }
  if (file) formData.append("file", file);

  const res = await fetch(`${API_BASE_URL}/upload`, {
    method: "POST",
    body: formData,
  });
  if (!res.ok) throw new Error("Upload failed");
  return await res.json();
};

export const preprocessPreview = async (file: File, options: any): Promise<string> => {
  try {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("options", JSON.stringify(options));

    const res = await fetch(`${API_BASE_URL}/preprocess`, {
      method: "POST",
      body: formData,
    });
    const data = await res.json();
    return data.processed_image_url;
  } catch (err) {
    return "";
  }
};

export const updateOCRText = async (noteId: number, editedText: string): Promise<void> => {
  try {
    await fetch(`${API_BASE_URL}/notes/${noteId}/ocr`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ edited_text: editedText }),
    });
  } catch (err) {
    console.error("Failed to save OCR update", err);
  }
};

export const fetchSummary = async (noteId: number): Promise<SummaryData> => {
  const res = await fetch(`${API_BASE_URL}/notes/${noteId}/summary`);
  if (!res.ok) throw new Error("Summary failed");
  return await res.json();
};

export const fetchFlashcards = async (noteId?: number): Promise<Flashcard[]> => {
  const url = noteId ? `${API_BASE_URL}/flashcards?note_id=${noteId}` : `${API_BASE_URL}/flashcards`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Flashcards failed");
  return await res.json();
};

export const reviewFlashcard = async (cardId: number, rating: "easy" | "medium" | "hard"): Promise<void> => {
  try {
    await fetch(`${API_BASE_URL}/flashcards/review`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ card_id: cardId, rating }),
    });
  } catch (err) {
    console.error("Review error", err);
  }
};

export const fetchStudyMap = async (): Promise<StudyMapData> => {
  const res = await fetch(`${API_BASE_URL}/study-map`);
  if (!res.ok) throw new Error("Study map failed");
  return await res.json();
};

export const sendTutorMessage = async (noteId: number, message: string): Promise<ChatMessage> => {
  const res = await fetch(`${API_BASE_URL}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note_id: noteId, message }),
  });
  if (!res.ok) throw new Error("Chat failed");
  return await res.json();
};

export const fetchChatHistory = async (noteId: number): Promise<ChatMessage[]> => {
  const res = await fetch(`${API_BASE_URL}/chat/history/${noteId}`);
  if (!res.ok) throw new Error("History failed");
  return await res.json();
};

export const fetchAnalytics = async (): Promise<AnalyticsData> => {
  const res = await fetch(`${API_BASE_URL}/analytics`);
  if (!res.ok) throw new Error("Analytics failed");
  return await res.json();
};

export const fetchQuiz = async (difficulty: string = "medium", num_questions: number = 5, note_id?: number): Promise<any> => {
  const reqBody: any = { difficulty, num_questions };
  if (note_id) reqBody.note_id = note_id;

  const res = await fetch(`${API_BASE_URL}/quizzes/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(reqBody)
  });
  if (!res.ok) throw new Error("Quiz failed");
  const data = await res.json();
  return data.questions; 
};

export const submitQuiz = async (answers: Record<number, string>): Promise<QuizSubmissionResult> => {
  const res = await fetch(`${API_BASE_URL}/quizzes/submit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quiz_title: "AI Quiz", answers }),
  });
  if (!res.ok) throw new Error("Quiz submit failed");
  return await res.json();
};
