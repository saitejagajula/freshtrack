from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import validate, extract, recipe, items, batches
from app.db.connection import create_tables
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(
    title="FreshTrack API",
    description="Grocery expiry tracker powered by Gemini Vision",
    version="1.0.0"
)

origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(validate.router, prefix="/api", tags=["Validation"])
app.include_router(extract.router, prefix="/api", tags=["Extraction"])
app.include_router(recipe.router, prefix="/api", tags=["Recipe"])
app.include_router(items.router, prefix="/api", tags=["Items"])
app.include_router(batches.router, prefix="/api", tags=["Batches"])


@app.on_event("startup")
async def on_startup():
    await create_tables()


@app.get("/")
async def root():
    return {"status": "FreshTrack API running", "version": "1.0.0"}

@app.get("/health")
async def health():
    return {"status": "healthy"}