import os
from dotenv import load_dotenv
load_dotenv()
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "NoteWise AI API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Database (Defaulting to local MySQL for XAMPP/WAMP)
    DATABASE_URL: str = os.getenv("DATABASE_URL", "mysql+pymysql://root:keer%24210%2F@localhost:3306/notewise")
    
    # Gemini / AI Config
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    
    # CORS Settings
    BACKEND_CORS_ORIGINS: list[str] = [
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://localhost:8000",
        "*"
    ]

settings = Settings()
