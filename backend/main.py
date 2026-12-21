import asyncio
import io
import json
import os
import re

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
DEFAULT_OCR_MODEL = "gemini-2.5-flash"
GEMINI_TIMEOUT_MS = int(os.getenv("GEMINI_TIMEOUT_MS", "45000"))
MAX_TRANSIENT_RETRIES = int(os.getenv("GEMINI_MAX_RETRIES", "2"))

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


def _is_transient_gemini_error(exc: Exception) -> bool:
    msg = str(exc).upper()
    return any(token in msg for token in ("503", "UNAVAILABLE", "429", "RESOURCE_EXHAUSTED", "DEADLINE_EXCEEDED"))


def _build_genai_client(api_key: str):
    from google import genai

    try:
        from google.genai import types

        http_options = types.HttpOptions(timeout=GEMINI_TIMEOUT_MS)
        return genai.Client(api_key=api_key.strip(), http_options=http_options)
    except Exception:
        return genai.Client(api_key=api_key.strip())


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

    ocr_model = (
        os.getenv("GEMINI_OCR_MODEL", DEFAULT_OCR_MODEL).strip()
        or DEFAULT_OCR_MODEL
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

    prompt = """
    Extract items from this supplier bill or invoice image.
    Return ONLY a raw JSON array of objects with keys: "name", "quantity", "price".
    Do not include any extra text or markdown fences.
    Example format: [{"name": "Sugar 1kg", "quantity": 10, "price": 420}]
    """

    try:
        client = _build_genai_client(api_key)
        response = None
        last_err = None

        for attempt in range(MAX_TRANSIENT_RETRIES + 1):
            try:
                response = client.models.generate_content(
                    model=ocr_model,
                    contents=[image, prompt],
                )
                break
            except Exception as err:
                last_err = err
                if attempt < MAX_TRANSIENT_RETRIES and _is_transient_gemini_error(err):
                    await asyncio.sleep(1.5 * (attempt + 1))
                    continue
                raise

        if response is None:
            raise RuntimeError(str(last_err) if last_err else "Empty response from Gemini.")

        raw_text = (response.text or "").strip()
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
            "model": ocr_model,
            "extracted_items": normalize_items(parsed_items),
        }
    except HTTPException:
        raise
    except json.JSONDecodeError:
        raise HTTPException(
            status_code=502,
            detail="Gemini returned invalid JSON while parsing the bill.",
        )
    except Exception as e:
        status_code = 503 if _is_transient_gemini_error(e) else 502
        raise HTTPException(
            status_code=status_code,
            detail=f"OCR extraction failed: {e}",
        )


if __name__ == "__main__":
    import uvicorn

    port = int(os.getenv("PORT", 8001))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=False)