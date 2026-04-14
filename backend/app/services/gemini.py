import os
import json
import base64
from dotenv import load_dotenv
from google import genai
from google.genai import types

load_dotenv()

client = genai.Client(api_key=os.getenv("GEMINI_API_KEY"))

FLASH_LITE = "gemini-2.5-flash-lite"
FLASH = "gemini-2.5-flash"


def decode_image(image_base64: str) -> tuple[bytes, str]:
    if "," in image_base64:
        header = image_base64.split(",")[0]
        data = image_base64.split(",")[1]
        if "webp" in header:
            mime_type = "image/webp"
        elif "png" in header:
            mime_type = "image/png"
        elif "gif" in header:
            mime_type = "image/gif"
        elif "jpeg" in header or "jpg" in header:
            mime_type = "image/jpeg"
        else:
            mime_type = "image/jpeg"
    else:
        data = image_base64
        mime_type = "image/jpeg"
    return base64.b64decode(data), mime_type


def safe_json_parse(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        lines = text.split("\n")
        text = "\n".join(lines[1:-1])
    text = text.strip()
    return json.loads(text)


async def call_validate(image_base64: str) -> dict:
    from app.services.prompts import VALIDATION_PROMPT
    try:
        image_bytes, mime_type = decode_image(image_base64)
        response = client.models.generate_content(
            model=FLASH_LITE,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                VALIDATION_PROMPT
            ],
            config=types.GenerateContentConfig(
                max_output_tokens=120,
                temperature=0.1,
                thinking_config=types.ThinkingConfig(
                    thinking_budget=0
                )
            )
        )
        return safe_json_parse(response.text)
    except Exception as e:
        print(f"[validate error] {type(e).__name__}: {e}")
        return {
            "is_bill": False,
            "reason": "Could not process image",
            "image_type": "unknown",
            "suggestion": "Please try again with a clearer photo"
        }


async def call_extract(image_base64: str) -> dict:
    from app.services.prompts import EXTRACTION_PROMPT
    try:
        image_bytes, mime_type = decode_image(image_base64)
        response = client.models.generate_content(
            model=FLASH,
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                EXTRACTION_PROMPT
            ],
            config=types.GenerateContentConfig(
                max_output_tokens=2000,
                temperature=0.1,
                thinking_config=types.ThinkingConfig(
                    thinking_budget=0
                )
            )
        )
        return safe_json_parse(response.text)
    except json.JSONDecodeError as e:
        return {"valid": False, "items": [], "error": f"JSON parse error: {str(e)}"}
    except Exception as e:
        return {"valid": False, "items": [], "error": str(e)}


async def call_recipe(items: list) -> dict:
    from app.services.prompts import build_recipe_prompt
    try:
        prompt = build_recipe_prompt(items)
        response = client.models.generate_content(
            model=FLASH_LITE,
            contents=[prompt],
            config=types.GenerateContentConfig(
                max_output_tokens=1000,
                temperature=0.7,
                thinking_config=types.ThinkingConfig(
                    thinking_budget=0
                )
            )
        )
        return safe_json_parse(response.text)
    except Exception as e:
        return {"error": str(e)}
