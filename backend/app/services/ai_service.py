import google.generativeai as genai
import json
import traceback
from typing import List, Dict
from app.core.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

class AIService:
    @staticmethod
    def _call_gemini_json(prompt: str) -> dict:
        try:
            model = genai.GenerativeModel('gemini-flash-lite-latest')
            response = model.generate_content(
                prompt,
                generation_config=genai.GenerationConfig(
                    response_mime_type="application/json"
                )
            )
            return json.loads(response.text)
        except Exception as e:
            print(f"Gemini API JSON Error: {e}")
            traceback.print_exc()
            return None

    @staticmethod
    def generate_summary(text: str) -> dict:
        prompt = f"""
        You are an AI study assistant. Analyze the following transcribed notes and extract a summary.
        Output MUST be a JSON object with EXACTLY these keys:
        - "executive_summary": A string containing a 1-2 sentence overview of the notes.
        - "key_points": An array of strings, where each string is a key takeaway (3-5 points).
        - "formulas": An array of strings containing mathematical or logical formulas (in LaTeX format) found or highly relevant to the text.
        - "revision_notes": A string containing actionable tips on what the student should focus on revising.

        Notes Transcription:
        {text}
        """
        result = AIService._call_gemini_json(prompt)
        if result:
            return {
                "executive_summary": result.get("executive_summary", "Summary available."),
                "key_points": result.get("key_points", []),
                "formulas": result.get("formulas", []),
                "revision_notes": result.get("revision_notes", "")
            }
            
        return {
            "executive_summary": "AI processing failed. Please check your Gemini API key.",
            "key_points": [],
            "formulas": [],
            "revision_notes": ""
        }

    @staticmethod
    def generate_flashcards(text: str, note_id: int) -> List[dict]:
        prompt = f"""
        Generate 3-5 study flashcards based on the following notes.
        Output MUST be a JSON array of objects. Each object MUST have EXACTLY these keys:
        - "card_type": string ("qa", "concept", or "formula")
        - "question": string (the flashcard question)
        - "answer": string (the concise answer)
        - "category": string (a short 1-word tag like "Architecture" or "Math")
        - "difficulty": string ("easy", "medium", or "hard")

        Notes:
        {text}
        """
        result = AIService._call_gemini_json(prompt)
        if result and isinstance(result, list):
            for card in result:
                card["note_id"] = note_id
            return result
        return []

    @staticmethod
    def generate_quiz(text: str, difficulty: str = "medium", num_questions: int = 5) -> List[dict]:
        prompt = f"""
        Generate {num_questions} quiz questions based on the following notes. The difficulty should be {difficulty}.
        Output MUST be a JSON array of objects. Each object MUST have EXACTLY these keys:
        - "id": integer (starting from 1)
        - "type": string ("mcq", "true_false", "fill_blank", or "short_answer")
        - "question": string (the question text)
        - "options": array of strings (provide 4 options for 'mcq', 2 for 'true_false', null for others)
        - "correct_answer": string (must exactly match one of the options if applicable)
        - "explanation": string (brief explanation of why the answer is correct)

        Notes:
        {text}
        """
        result = AIService._call_gemini_json(prompt)
        if result and isinstance(result, list):
            return result
        return []

    @staticmethod
    def answer_tutor_query(note_text: str, user_query: str) -> str:
        try:
            model = genai.GenerativeModel('gemini-flash-lite-latest')
            prompt = f"""
            You are a helpful AI tutor explaining study notes to a student.
            Use ONLY the provided Note Context to answer the User Query. If the answer is not in the notes, explain the concept generally but mention it wasn't explicitly in their notes.
            Use markdown formatting.

            Note Context:
            {note_text}

            User Query:
            {user_query}
            """
            response = model.generate_content(prompt)
            return response.text
        except Exception as e:
            print(f"Gemini Tutor Error: {e}")
            return "I'm sorry, I encountered an error connecting to the AI. Please check your API key."
