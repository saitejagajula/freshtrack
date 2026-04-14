from sqlalchemy import String, Integer, Boolean, Date, DateTime, ForeignKey, Text, func
from sqlalchemy.orm import Mapped, mapped_column, relationship
from app.db.connection import Base
import uuid


def new_uuid() -> str:
    return str(uuid.uuid4())


class Batch(Base):
    __tablename__ = "batches"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    user_id: Mapped[str | None] = mapped_column(String, nullable=True, index=True)
    store_name: Mapped[str | None] = mapped_column(String, nullable=True)
    store_type: Mapped[str | None] = mapped_column(String, nullable=True)
    scan_date: Mapped[str] = mapped_column(String)
    created_at: Mapped[str] = mapped_column(String, server_default=func.now())

    items: Mapped[list["Item"]] = relationship("Item", back_populates="batch", cascade="all, delete-orphan")


class Item(Base):
    __tablename__ = "items"

    id: Mapped[str] = mapped_column(String, primary_key=True, default=new_uuid)
    batch_id: Mapped[str] = mapped_column(String, ForeignKey("batches.id"), nullable=False)
    name: Mapped[str] = mapped_column(String, nullable=False)
    brand: Mapped[str | None] = mapped_column(String, nullable=True)
    emoji: Mapped[str] = mapped_column(String, default="🛒")
    category: Mapped[str] = mapped_column(String, default="pantry")  # produce | dairy | meat | snacks | pantry | medicine | health
    state: Mapped[str] = mapped_column(String, default="fresh")      # fresh | frozen | packaged | cooked
    storage: Mapped[str] = mapped_column(String, default="fridge")   # fridge | freezer | pantry | cabinet
    purchase_date: Mapped[str] = mapped_column(String, nullable=False)
    expiry_date: Mapped[str] = mapped_column(String, nullable=False)
    shelf_days: Mapped[int] = mapped_column(Integer, nullable=False)
    confidence: Mapped[str] = mapped_column(String, default="medium") # high | medium | low
    needs_review: Mapped[bool] = mapped_column(Boolean, default=False)
    status: Mapped[str] = mapped_column(String, default="active")     # active | consumed | discarded
    notified: Mapped[bool] = mapped_column(Boolean, default=False)
    brand_reasoning: Mapped[str | None] = mapped_column(Text, nullable=True)
    created_at: Mapped[str] = mapped_column(String, server_default=func.now())

    batch: Mapped["Batch"] = relationship("Batch", back_populates="items")
