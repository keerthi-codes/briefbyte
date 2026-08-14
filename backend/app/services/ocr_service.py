import google.generativeai as genai
import random
import traceback
from app.core.config import settings

genai.configure(api_key=settings.GEMINI_API_KEY)

class OCRService:
    @staticmethod
    def perform_ocr(image_bytes: bytes, note_title: str = "") -> dict:
        """
        Extracts handwritten text using Gemini 1.5 Flash Vision model.
        """
        try:
            model = genai.GenerativeModel('gemini-flash-lite-latest')
            prompt = "Extract all handwritten text from this image as accurately as possible. Preserve the structure and format it nicely in Markdown. Do not add any extra commentary, just the extracted text."
            
            image_parts = [
                {
                    "mime_type": "image/jpeg",
                    "data": image_bytes
                }
            ]
            
            response = model.generate_content([image_parts[0], prompt])
            raw_text = response.text.strip()
            confidence = 0.95
            
        except Exception as e:
            print(f"Gemini OCR Failed: {e}")
            traceback.print_exc()
            raw_text = f"# Handwritten Study Notes: {note_title or 'Untitled'}\n\nCould not extract text via Gemini API. Please check your GEMINI_API_KEY or network connection."
            confidence = 0.0

        blocks = [
            {
                "id": idx + 1,
                "text": line,
                "confidence": confidence,
                "bbox": [20, 40 + (idx * 30), 550, 30]
            }
            for idx, line in enumerate(raw_text.split("\n")) if line.strip()
        ]

        return {
            "raw_text": raw_text,
            "edited_text": raw_text,
            "confidence": confidence,
            "blocks": blocks
        }
