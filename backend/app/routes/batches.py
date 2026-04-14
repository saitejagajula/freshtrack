from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional
import uuid

from app.db.connection import get_db
from app.db.models import Batch, Item
from app.auth import get_current_user

router = APIRouter()


class BatchCreate(BaseModel):
    id: Optional[str] = None
    store_name: Optional[str] = None
    store_type: Optional[str] = None
    scan_date: str


class ItemCreate(BaseModel):
    id: Optional[str] = None
    name: str
    brand: Optional[str] = None
    emoji: Optional[str] = "🛒"
    category: Optional[str] = "pantry"
    state: Optional[str] = "fresh"
    storage: Optional[str] = "fridge"
    purchase_date: str
    expiry_date: str
    shelf_days: int
    confidence: Optional[str] = "medium"
    needs_review: Optional[bool] = False
    status: Optional[str] = "active"
    notified: Optional[bool] = False
    brand_reasoning: Optional[str] = None


class SaveBatchRequest(BaseModel):
    batch: BatchCreate
    items: list[ItemCreate]


class CheckDuplicateRequest(BaseModel):
    store_name: str
    purchase_date: str
    item_names: list[str]


@router.post("/batches/check-duplicate")
async def check_duplicate(
    payload: CheckDuplicateRequest,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    result = await db.execute(
        select(Item.name)
        .join(Batch, Item.batch_id == Batch.id)
        .where(Batch.user_id == user_id)
        .where(Batch.store_name == payload.store_name)
        .where(Item.purchase_date == payload.purchase_date)
    )
    existing_names = {row[0].upper() for row in result.fetchall()}
    if not existing_names:
        return {"exists": False}

    incoming_names = {name.upper() for name in payload.item_names}
    if not incoming_names:
        return {"exists": False}

    overlap = len(existing_names & incoming_names)
    ratio = overlap / len(incoming_names)
    return {"exists": ratio >= 0.6}


@router.post("/batches", status_code=201)
async def save_batch(
    payload: SaveBatchRequest,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    batch_id = payload.batch.id or str(uuid.uuid4())

    db_batch = Batch(
        id=batch_id,
        user_id=user_id,
        store_name=payload.batch.store_name,
        store_type=payload.batch.store_type,
        scan_date=payload.batch.scan_date,
    )
    db.add(db_batch)

    for item in payload.items:
        db_item = Item(
            id=item.id or str(uuid.uuid4()),
            batch_id=batch_id,
            name=item.name,
            brand=item.brand,
            emoji=item.emoji or "🛒",
            category=item.category or "pantry",
            state=item.state or "fresh",
            storage=item.storage or "fridge",
            purchase_date=item.purchase_date,
            expiry_date=item.expiry_date,
            shelf_days=item.shelf_days,
            confidence=item.confidence or "medium",
            needs_review=item.needs_review or False,
            status=item.status or "active",
            notified=item.notified or False,
            brand_reasoning=item.brand_reasoning,
        )
        db.add(db_item)

    await db.commit()
    return {"id": batch_id, "item_count": len(payload.items)}


@router.get("/batches")
async def list_batches(
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    result = await db.execute(
        select(Batch)
        .where(Batch.user_id == user_id)
        .order_by(Batch.created_at.desc())
    )
    batches = result.scalars().all()
    return [
        {
            "id": b.id,
            "store_name": b.store_name,
            "store_type": b.store_type,
            "scan_date": b.scan_date,
            "created_at": b.created_at,
        }
        for b in batches
    ]
