from fastapi import APIRouter, HTTPException
from app.models.schemas import ValidateRequest, ValidateResponse
from app.services.gemini import call_validate

router = APIRouter()

@router.post("/validate", response_model=ValidateResponse)
async def validate_image(request: ValidateRequest):
    if not request.image_base64:
        raise HTTPException(status_code=400, detail="No image provided")
    result = await call_validate(request.image_base64)
    return ValidateResponse(**result)