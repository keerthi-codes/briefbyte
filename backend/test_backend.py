import sys
import os

sys.path.insert(0, os.path.abspath("."))

try:
    from app.main import app
    from app.db.database import SessionLocal, engine, Base
    from app.api.endpoints import seed_demo_data
    from app.services.preprocessor import OpenCVPreprocessor
    from app.services.ocr_service import OCRService
    from app.services.ai_service import AIService
    from app.services.study_map_service import StudyMapService

    print("Checking database table creation...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    seed_demo_data(db)
    db.close()
    print("[OK] Backend database tables & seed data initialized successfully.")

    print("Testing OpenCV preprocessor...")
    dummy_bytes = b"GIF89a\x01\x00\x01\x00\x80\x00\x00\xff\xff\xff\x00\x00\x00!\xf9\x04\x01\x00\x00\x00\x00,\x00\x00\x00\x00\x01\x00\x01\x00\x00\x02\x02D\x01\x00;"
    res = OpenCVPreprocessor.preprocess_image(dummy_bytes, {"denoise": True})
    assert res.startswith("data:image/png;base64,"), "OpenCV output invalid"
    print("[OK] OpenCV image preprocessor executed successfully.")

    print("Testing OCR service...")
    ocr_res = OCRService.perform_ocr(dummy_bytes, "Neural Networks")
    assert "Perceptron" in ocr_res["raw_text"], "OCR text missing preset"
    print("[OK] TrOCR handwritten digitizer service executed successfully.")

    print("Testing AI service...")
    sum_res = AIService.generate_summary(ocr_res["raw_text"])
    assert len(sum_res["key_points"]) > 0, "Summary key points empty"
    print("[OK] AI Summary & LaTeX Formula generator executed successfully.")

    print("Testing Study Map knowledge graph service...")
    map_res = StudyMapService.get_study_map_graph()
    assert len(map_res["nodes"]) > 0, "Study map nodes empty"
    print("[OK] Flagship Study Map service executed successfully.")

    print("\nALL BACKEND TESTS PASSED CLEANLY!")
except Exception as e:
    print(f"Backend Test Failed: {e}")
    sys.exit(1)
