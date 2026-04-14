from fastapi import APIRouter, HTTPException
from app.models.schemas import ExtractRequest, ExtractResponse
from app.services.gemini import call_extract
from app.services.normalise import normalise

router = APIRouter()

@router.post("/extract", response_model=ExtractResponse)
async def extract_items(request: ExtractRequest):
    if not request.image_base64:
        raise HTTPException(status_code=400, detail="No image provided")

    raw = await call_extract(request.image_base64)

    if not raw.get("valid", False):
        return ExtractResponse(
            valid=False,
            items=[],
            error=raw.get("error")
        )

    cleaned = normalise(raw)

    return ExtractResponse(
        valid=True,
        store_name=cleaned.get("store_name"),
        store_type=cleaned.get("store_type"),
        purchase_date=cleaned.get("purchase_date"),
        items=cleaned.get("items", [])
    )