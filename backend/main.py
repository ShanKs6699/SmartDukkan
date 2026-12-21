import io
import json
import os
import re
import time
from concurrent.futures import ThreadPoolExecutor, TimeoutError as FuturesTimeoutError

from dotenv import load_dotenv
from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from PIL import Image, UnidentifiedImageError

load_dotenv()

app = FastAPI(title="SmartDukaan OCR Microservice")

MAX_FILE_BYTES = 8 * 1024 * 1024  # 8 MB limit
ALLOWED_IMAGE_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
}

DEFAULT_MODEL = "gemini-3.5-flash-lite"
DEFAULT_TIMEOUT_MS = 45000
DEFAULT_MAX_RETRIES = 1

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def normalize_items(raw_items: list) -> list[dict]:
    normalized = []
    for entry in raw_items:
        if not isinstance(entry, dict):
            continue
        name = str(entry.get("name", "")).strip()
        if not name:
            continue
        try:
            quantity = float(entry.get("quantity", 1))
            price = float(entry.get("price", 0))
        except (TypeError, ValueError):
            continue
        if quantity <= 0 or price < 0:
            continue
        normalized.append({
            "name": name,
            "quantity": quantity,
            "price": price,
        })
    return normalized


def _call_gemini(api_key: str, model_name: str, image: Image.Image, prompt: str) -> str:
    from google import genai

    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model=model_name,
        contents=[image, prompt],
    )
    return (response.text or "").strip()


@app.get("/")
def home():
    return {"status": "SmartDukaan OCR Microservice Running"}


@app.post("/api/ocr-bill")
async def parse_bill_ocr(file: UploadFile = File(...)):
    """
    Reads an uploaded bill image, extracts line items via Gemini,
    and returns structured JSON data.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or not api_key.strip():
        raise HTTPException(
            status_code=500,
            detail="GEMINI_API_KEY is not configured in the environment.",
        )

    if file.content_type and file.content_type.lower() not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '{file.content_type}'. Upload a JPEG, PNG, or WEBP image.",
        )

    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(image_bytes) > MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="Image file exceeds the 8 MB limit.")

    try:
        image = Image.open(io.BytesIO(image_bytes))
        image.verify()
        # Re-open after verify() before passing to Gemini
        image = Image.open(io.BytesIO(image_bytes))
    except (UnidentifiedImageError, OSError):
        raise HTTPException(
            status_code=400,
            detail="Invalid or unreadable image file (PDFs are not supported directly).",
        )

    configured_model = (os.getenv("GEMINI_OCR_MODEL") or DEFAULT_MODEL).strip()
    if configured_model.startswith("models/"):
        configured_model = configured_model.split("/", 1)[1]
    if configured_model == "gemini-2.5-flash":
        configured_model = DEFAULT_MODEL

    timeout_ms = int(os.getenv("GEMINI_TIMEOUT_MS", str(DEFAULT_TIMEOUT_MS)))
    timeout_sec = max(5.0, timeout_ms / 1000.0)
    max_retries = max(0, int(os.getenv("GEMINI_MAX_RETRIES", str(DEFAULT_MAX_RETRIES))))

    prompt = """
    Extract items from this supplier bill or invoice image.
    Return ONLY a raw JSON array of objects with keys: "name", "quantity", "price".
    Do not include any extra text or markdown fences.
    Example format: [{"name": "Sugar 1kg", "quantity": 10, "price": 420}]
    """

    clean_key = api_key.strip()
    last_err = None

    for attempt in range(max_retries + 1):
        try:
            with ThreadPoolExecutor(max_workers=1) as executor:
                future = executor.submit(_call_gemini, clean_key, configured_model, image, prompt)
                raw_text = future.result(timeout=timeout_sec)

            cleaned = re.sub(
                r"^```(?:json)?\s*|\s*```$",
                "",
                raw_text,
                flags=re.IGNORECASE | re.MULTILINE,
            ).strip()
            parsed_items = json.loads(cleaned)

            if not isinstance(parsed_items, list):
                raise ValueError("Model output was not a JSON array.")

            return {
                "status": "success",
                "source": "gemini-ai-vision",
                "model": configured_model,
                "extracted_items": normalize_items(parsed_items),
            }
        except FuturesTimeoutError:
            last_err = TimeoutError(f"Gemini OCR timed out after {timeout_sec:.0f}s.")
        except json.JSONDecodeError:
            last_err = ValueError("Gemini returned invalid JSON while parsing the bill.")
        except Exception as e:
            last_err = e

        if attempt < max_retries:
            time.sleep(1.5 * (attempt + 1))

    status_code = 504 if isinstance(last_err, TimeoutError) else 502
    raise HTTPException(
        status_code=status_code,
        detail=f"OCR extraction failed: {last_err}",
    )


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)