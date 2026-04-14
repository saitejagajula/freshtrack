from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from pydantic import BaseModel
from typing import Optional

from app.db.connection import get_db
from app.db.models import Item, Batch
from app.auth import get_current_user

router = APIRouter()


class ItemStateUpdate(BaseModel):
    state: str
    shelf_days: Optional[int] = None
    purchase_date: Optional[str] = None
    expiry_date: Optional[str] = None


@router.get("/items")
async def get_items(
    status: Optional[str] = "active",
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    query = (
        select(Item, Batch.store_name)
        .outerjoin(Batch, Item.batch_id == Batch.id)
        .where(Batch.user_id == user_id)
        .order_by(Item.created_at.desc())
    )
    if status:
        query = query.where(Item.status == status)
    result = await db.execute(query)
    rows = result.all()
    return [_item_to_dict(item, store_name) for item, store_name in rows]


@router.get("/items/{item_id}")
async def get_item(
    item_id: str,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    item = await db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    await _verify_ownership(item, user_id, db)
    return _item_to_dict(item, None)


@router.patch("/items/{item_id}")
async def update_item(
    item_id: str,
    payload: ItemStateUpdate,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    item = await db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    await _verify_ownership(item, user_id, db)

    allowed_states = {"frozen", "fresh", "packaged", "cooked"}
    if payload.state not in allowed_states:
        raise HTTPException(status_code=422, detail=f"state must be one of {allowed_states}")

    item.state = payload.state
    if payload.shelf_days is not None:
        item.shelf_days = payload.shelf_days
    if payload.purchase_date is not None:
        item.purchase_date = payload.purchase_date
    if payload.expiry_date is not None:
        item.expiry_date = payload.expiry_date

    await db.commit()
    return _item_to_dict(item, None)


@router.delete("/items/{item_id}", status_code=204)
async def delete_item(
    item_id: str,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    item = await db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    await _verify_ownership(item, user_id, db)
    await db.delete(item)
    await db.commit()


@router.patch("/items/{item_id}/status")
async def update_item_status(
    item_id: str,
    status: str,
    db: AsyncSession = Depends(get_db),
    user_id: str = Depends(get_current_user),
):
    allowed = {"active", "consumed", "discarded", "used"}
    if status not in allowed:
        raise HTTPException(status_code=422, detail=f"status must be one of {allowed}")
    item = await db.get(Item, item_id)
    if not item:
        raise HTTPException(status_code=404, detail="Item not found")
    await _verify_ownership(item, user_id, db)
    item.status = status
    await db.commit()
    return _item_to_dict(item, None)


async def _verify_ownership(item: Item, user_id: str, db: AsyncSession):
    batch = await db.get(Batch, item.batch_id)
    if not batch or batch.user_id != user_id:
        raise HTTPException(status_code=403, detail="Access denied")


def _item_to_dict(item: Item, store_name: Optional[str]) -> dict:
    return {
        "id": item.id,
        "batch_id": item.batch_id,
        "name": item.name,
        "brand": item.brand,
        "emoji": item.emoji,
        "category": item.category,
        "state": item.state,
        "storage": item.storage,
        "purchase_date": item.purchase_date,
        "expiry_date": item.expiry_date,
        "shelf_days": item.shelf_days,
        "confidence": item.confidence,
        "needs_review": item.needs_review,
        "status": item.status,
        "notified": item.notified,
        "brand_reasoning": item.brand_reasoning,
        "created_at": item.created_at,
        "store_name": store_name,
    }
