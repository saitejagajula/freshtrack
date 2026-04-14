from fastapi import APIRouter, HTTPException
from app.models.schemas import RecipeRequest, RecipeResponse
from app.services.gemini import call_recipe

router = APIRouter()

@router.post("/recipe", response_model=RecipeResponse)
async def generate_recipe(request: RecipeRequest):
    if not request.items:
        raise HTTPException(status_code=400, detail="No items provided")

    items_list = [{"name": i.name, "days_left": i.days_left}
                  for i in request.items]

    result = await call_recipe(items_list)

    if "error" in result:
        raise HTTPException(status_code=500, detail=result["error"])

    return RecipeResponse(**result)