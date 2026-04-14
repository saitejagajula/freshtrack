from pydantic import BaseModel
from typing import Optional, List


class ValidateRequest(BaseModel):
    image_base64: str


class ValidateResponse(BaseModel):
    is_bill: bool
    reason: Optional[str] = None
    image_type: Optional[str] = None
    suggestion: Optional[str] = None


VALID_CATEGORIES = {"produce", "dairy", "meat", "snacks", "pantry", "medicine", "health"}

class ItemSchema(BaseModel):
    name: str
    brand: Optional[str] = None
    category: str = "pantry"
    type: Optional[str] = None
    state: str
    storage: str
    qty: Optional[int] = 1
    shelf_days: int
    confidence: str
    needs_review: bool
    review_reason: Optional[str] = None
    brand_reasoning: str
    emoji: Optional[str] = "🛒"


class ExtractRequest(BaseModel):
    image_base64: str


class ExtractResponse(BaseModel):
    valid: bool
    store_name: Optional[str] = None
    store_type: Optional[str] = None
    purchase_date: Optional[str] = None
    items: List[ItemSchema] = []
    error: Optional[str] = None


class RecipeItem(BaseModel):
    name: str
    days_left: int


class RecipeRequest(BaseModel):
    items: List[RecipeItem]


class RecipeStep(BaseModel):
    step_number: int
    instruction: str
    timer_seconds: Optional[int] = None


class RecipeResponse(BaseModel):
    title: str
    description: str
    servings: int
    ingredients: List[str]
    steps: List[RecipeStep]
    error: Optional[str] = None