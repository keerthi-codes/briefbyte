import sys
import os

sys.path.insert(0, os.path.abspath("."))

from app.db.database import SessionLocal, engine, Base
from app.db import models

Base.metadata.create_all(bind=engine)
db = SessionLocal()

# Clear existing dummy data
db.query(models.Note).delete()
db.query(models.OCRResult).delete()
db.query(models.Summary).delete()
db.query(models.Flashcard).delete()
db.query(models.AIChat).delete()
db.query(models.QuizResult).delete()
db.commit()

print("Successfully cleared all dummy database notes!")
db.close()
