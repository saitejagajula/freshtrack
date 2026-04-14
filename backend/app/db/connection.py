from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy import text
from urllib.parse import urlparse, urlencode, parse_qs, urlunparse
import ssl
import certifi
import os


def _build_engine():
    raw_url = os.getenv("DATABASE_URL", "postgresql+asyncpg://localhost/freshtrack_dev")

    # asyncpg doesn't accept sslmode/channel_binding as URL params —
    # strip them out and pass an ssl context via connect_args instead.
    parsed = urlparse(raw_url)
    params = parse_qs(parsed.query, keep_blank_values=True)
    needs_ssl = params.pop("sslmode", [""])[0] == "require"
    params.pop("channel_binding", None)

    clean_query = urlencode({k: v[0] for k, v in params.items()})
    clean_url = urlunparse(parsed._replace(query=clean_query))

    connect_args = {}
    if needs_ssl:
        ctx = ssl.create_default_context(cafile=certifi.where())
        connect_args["ssl"] = ctx

    return create_async_engine(clean_url, connect_args=connect_args, echo=False)


engine = _build_engine()

SessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
)


class Base(DeclarativeBase):
    pass


async def get_db():
    async with SessionLocal() as session:
        yield session


async def create_tables():
    from app.db.models import Base as ModelsBase  # noqa: F401 — ensures models are registered
    async with engine.begin() as conn:
        await conn.run_sync(ModelsBase.metadata.create_all)
        # Migration: add user_id to existing tables if not present
        await conn.execute(text("ALTER TABLE batches ADD COLUMN IF NOT EXISTS user_id VARCHAR"))
        await conn.execute(text("CREATE INDEX IF NOT EXISTS ix_batches_user_id ON batches (user_id)"))
        # Migration: re-categorize legacy 'food' items using keyword matching on item name
        await _migrate_food_categories(conn)


async def _migrate_food_categories(conn):
    from app.services.normalise import map_category
    result = await conn.execute(text("SELECT id, name FROM items WHERE category = 'food'"))
    rows = result.fetchall()
    for row in rows:
        new_cat = map_category("", row[1])  # keyword-match on item name
        await conn.execute(
            text("UPDATE items SET category = :cat WHERE id = :id"),
            {"cat": new_cat, "id": row[0]},
        )
