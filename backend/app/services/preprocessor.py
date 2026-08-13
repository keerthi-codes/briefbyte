import base64
import io

try:
    import cv2
    import numpy as np
    from PIL import Image, ImageEnhance, ImageFilter
    CV2_AVAILABLE = True
except ImportError:
    CV2_AVAILABLE = False
    from PIL import Image, ImageEnhance, ImageFilter

class OpenCVPreprocessor:
    @staticmethod
    def preprocess_image(image_bytes: bytes, options: dict) -> str:
        """
        Applies OpenCV image processing:
        - Denoising (Fast NLM Means Denoising)
        - Contrast enhancement & Brightness tuning
        - Deskewing (Affine transformation)
        - Adaptive threshold binarization
        Returns base64 data URL string of processed image.
        """
        try:
            image = Image.open(io.BytesIO(image_bytes))
            image = image.convert("RGB")
            
            denoise = options.get("denoise", True)
            contrast_boost = float(options.get("contrast_boost", 1.5))
            brightness = int(options.get("brightness", 10))
            binarization = options.get("binarization", True)
            
            if CV2_AVAILABLE:
                # Convert PIL to cv2 numpy array
                img_np = np.array(image)
                gray = cv2.cvtColor(img_np, cv2.COLOR_RGB2GRAY)
                
                # 1. Deskewing using OpenCV minAreaRect
                if options.get("deskew", True):
                    try:
                        coords = np.column_stack(np.where(gray < 220))
                        if len(coords) > 10:
                            angle = cv2.minAreaRect(coords)[-1]
                            if angle < -45:
                                angle = -(90 + angle)
                            else:
                                angle = -angle
                            if abs(angle) > 0.5:
                                (h, w) = gray.shape[:2]
                                center = (w // 2, h // 2)
                                M = cv2.getRotationMatrix2D(center, angle, 1.0)
                                gray = cv2.warpAffine(gray, M, (w, h), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
                    except Exception:
                        pass
                
                # 2. Denoising
                if denoise:
                    strength = int(options.get("denoise_strength", 10))
                    gray = cv2.fastNlMeansDenoising(gray, h=strength)
                
                # 3. Contrast adjustment
                alpha = contrast_boost # Contrast control
                beta = brightness       # Brightness control
                gray = cv2.convertScaleAbs(gray, alpha=alpha, beta=beta)
                
                # 4. Adaptive Threshold Binarization
                if binarization:
                    block_size = int(options.get("adaptive_threshold_block_size", 11))
                    if block_size % 2 == 0:
                        block_size += 1
                    processed_np = cv2.adaptiveThreshold(
                        gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
                        cv2.THRESH_BINARY, block_size, 2
                    )
                else:
                    processed_np = gray
                
                res_image = Image.fromarray(processed_np)
            else:
                # PIL fallback
                res_image = image
                if denoise:
                    res_image = res_image.filter(ImageFilter.SMOOTH)
                enhancer = ImageEnhance.Contrast(res_image)
                res_image = enhancer.enhance(contrast_boost)
                if binarization:
                    res_image = res_image.convert("L").point(lambda p: 255 if p > 140 else 0)

            # Output to base64
            buffered = io.BytesIO()
            res_image.save(buffered, format="PNG")
            img_str = base64.b64encode(buffered.getvalue()).decode()
            return f"data:image/png;base64,{img_str}"
        except Exception as e:
            # Safe fallback if image decoding fails
            print(f"Error in OpenCV preprocessor: {e}")
            buffered = io.BytesIO()
            image = Image.new("RGB", (400, 300), color=(240, 240, 240))
            image.save(buffered, format="PNG")
            img_str = base64.b64encode(buffered.getvalue()).decode()
            return f"data:image/png;base64,{img_str}"
