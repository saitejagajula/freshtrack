# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Backend
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload          # dev server on :8000
python test.py                         # ad-hoc API tests
```

### Frontend
```bash
cd frontend
npm run dev        # dev server on :5173
npm run build      # production build
npm run lint       # ESLint
```

Both must run simultaneously during development — frontend proxies nothing, all API calls go directly to `http://localhost:8000`.

## Architecture

### Backend (`backend/app/`)
FastAPI app with three routes, all under `/api` prefix:

| Route | File | Model used |
|-------|------|-----------|
| `POST /api/validate` | `routes/validate.py` | `FLASH_LITE` |
| `POST /api/extract` | `routes/extract.py` | `FLASH` |
| `POST /api/recipe` | `routes/recipe.py` | `FLASH_LITE` |

**Data flow for extraction:**
1. `routes/extract.py` calls `services/gemini.py:call_extract()` → raw Gemini JSON
2. Raw JSON passes through `services/normalise.py:normalise()` which fixes all Gemini quirks (float confidence, invalid enums, null fields, bad dates, context nesting)
3. Validated via Pydantic `ExtractResponse` / `ItemSchema` before returning

**Key constraint:** `services/gemini.py` uses `google.genai` (the new unified SDK), NOT `google.generativeai`. Model names and API calls differ between the two.

**Image format:** Frontend sends full data URL (`data:image/webp;base64,...`). `decode_image()` in `gemini.py` parses the header to extract the mime type — stripping the header breaks webp/png uploads.

**Active models** (check `gemini.py` `FLASH_LITE` / `FLASH` constants before changing):
- Validate + Recipe: cheaper/faster lite model
- Extract: full flash model for accuracy

### Frontend (`frontend/src/`)

**Routing** (`App.jsx`): `/` → Onboarding, `/login`, `/signup`, `/forgot-password`, `/dashboard`, `/scan`, `/review`. Auth is stubbed (`AuthContext` returns `user: null`).

**State flow for scanning:**
1. `ScanScreen` → calls `/api/validate` then `/api/extract` → navigates to `/review` with `location.state` carrying `{ items, storeName, storeType, purchaseDate, batchId }`
2. `ReviewScreen` — user edits shelf_days per item — saves to IndexedDB via `saveBatch()`
3. `DashboardScreen` — reads from IndexedDB via `useItems()` hook, enriches items with computed `days_left` and `freshness` fields at read time

**Local storage:** Raw browser IndexedDB (no wrapper library). Three object stores: `items`, `batches`, `products`. All DB operations are in `services/db.js`. `days_left` and `freshness` are never stored — always computed from `expiry_date` and `shelf_days` when items are loaded.

**Freshness logic** (`db.js:getItemFreshness`): ratio = `daysLeft / shelfDays`. ratio > 0.6 → `fresh` (green), > 0.3 → `soon` (amber), else → `urgent` (red).

**Dashboard filter tabs:**
- Fresh → items where `state === 'fresh' || state === 'cooked'`
- Pantry → `state === 'packaged' || state === 'frozen'`
- Medicine → `category === 'medicine' || category === 'health'`

**Overlay components** (not routes): `RecipeScreen` and `MenuScreen` are rendered conditionally inside `DashboardScreen`, not as separate routes. `RecipeScreen` receives expiring food items (urgent + soon), calls `/api/recipe` on mount.

**Frozen state transitions** (`ItemCard`): Frozen items show two buttons — "Thawed" → `updateItemState(id, 'fresh', 2)` and "Cooked" → `updateItemState(id, 'cooked', 4)`.

**CSS animations** (`index.css`): SVG stroke animations for the scan screen border (`animate-dash`, `animate-spin-slow`) are defined as global keyframes — not `style jsx` (which is Next.js-only).

### Allowed enum values (enforced by `normalise.py` and Pydantic)
- `category`: `food`, `medicine`, `health`
- `state`: `frozen`, `fresh`, `packaged`, `cooked`
- `storage`: `fridge`, `freezer`, `pantry`, `cabinet`
- `confidence`: `high`, `medium`, `low`

### Environment
`backend/.env` requires:
```
GEMINI_API_KEY=...
ALLOWED_ORIGINS=http://localhost:5173
```

To list available models for a given API key:
```python
from google import genai; client = genai.Client(api_key="..."); [print(m.name) for m in client.models.list()]
```
