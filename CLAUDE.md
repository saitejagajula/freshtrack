# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Backend
```bash
cd backend
source .venv/bin/activate
uvicorn app.main:app --reload          # dev server on :8000
python test.py                         # ad-hoc API tests
lsof -ti:8000 | xargs kill -9          # kill port if already in use
```

### Frontend
```bash
cd frontend
npm run dev        # dev server on :5173
npm run build      # production build
npm run lint       # ESLint
```

Both must run simultaneously — frontend calls backend directly at `http://localhost:8000` (no proxy).

## Architecture

### Backend (`backend/app/`)
FastAPI app. All routes under `/api` prefix. Startup runs `create_tables()` which also executes schema migrations.

**Routes:**

| Route | File | Auth | Notes |
|-------|------|------|-------|
| `POST /api/validate` | `routes/validate.py` | optional | Gemini FLASH_LITE — is this a receipt? |
| `POST /api/extract` | `routes/extract.py` | optional | Gemini FLASH — extract items from receipt |
| `POST /api/recipe` | `routes/recipe.py` | optional | Gemini FLASH_LITE — recipe from expiring items |
| `POST /api/batches` | `routes/batches.py` | required | Save scanned batch + items to NeonDB |
| `POST /api/batches/check-duplicate` | `routes/batches.py` | required | 60% item name overlap = duplicate |
| `GET /api/batches` | `routes/batches.py` | required | List user's batches |
| `GET /api/items` | `routes/items.py` | required | All active items for user |
| `PATCH /api/items/:id` | `routes/items.py` | required | Update state/shelf_days/dates |
| `PATCH /api/items/:id/status` | `routes/items.py` | required | Mark consumed/discarded/used |
| `DELETE /api/items/:id` | `routes/items.py` | required | Delete item |

**Gemini extraction pipeline:**
1. `routes/extract.py` → `services/gemini.py:call_extract()` → raw JSON
2. `services/normalise.py:normalise()` fixes all Gemini quirks (float confidence, invalid enums, null dates, context nesting, 50+ category aliases)
3. Pydantic `ExtractResponse` / `ItemSchema` validates final output

**Key constraints:**
- `services/gemini.py` uses `google.genai` (new unified SDK) — NOT `google.generativeai`. APIs differ.
- Frontend sends full data URL (`data:image/webp;base64,...`). `decode_image()` parses the header for mime type — stripping it breaks webp/png.
- `FLASH_LITE` = `gemini-2.5-flash-lite` (validate + recipe), `FLASH` = `gemini-2.5-flash` (extract)

**Auth (`auth.py`):** JWKS-based JWT verification against Supabase ECC P-256 keys. `get_current_user` dependency extracts `user_id` (Supabase UUID) from the Bearer token. All item/batch queries are scoped by `user_id`.

**Database (`db/`):** SQLAlchemy async with NeonDB (PostgreSQL). Two tables: `batches` (one per receipt scan) and `items` (one per product, FK to batch). `create_tables()` runs on startup and also handles migrations via `ALTER TABLE ... ADD COLUMN IF NOT EXISTS`.

### Frontend (`frontend/src/`)

**Routing** (`App.jsx`): `/` → Onboarding, `/login`, `/signup`, `/forgot-password`, `/dashboard`, `/scan`, `/review`.

**State flow for scanning:**
1. `ScanScreen` → `validateImage()` → `extractItems()` → navigate to `/review` with `location.state` carrying `{ items, storeName, storeType, purchaseDate, batchId }`
2. `ReviewScreen` — user edits shelf_days per item → `saveBatch()` → `POST /api/batches`
3. `DashboardScreen` — `getActiveItems()` from `GET /api/items` → enriches with computed `days_left` and `freshness` at read time

**`services/db.js`** is pure utility functions only — no IndexedDB. Contains `getDaysLeft()`, `getItemFreshness()`, `calculateExpiryDate()`. All persistence is via the backend API (`services/api.js`).

**Freshness logic** (`db.js:getItemFreshness`): `ratio = daysLeft / shelfDays`. `> 0.6` → `fresh` (green), `> 0.3` → `soon` (amber), else → `urgent` (red).

**Dashboard filter tabs:**
- Fresh → `state === 'fresh' || state === 'cooked'`
- Pantry → `state === 'packaged' || state === 'frozen'`
- Medicine → `category === 'medicine' || category === 'health'`

**Overlay components** (not routes): `RecipeScreen` and `MenuScreen` are rendered conditionally inside `DashboardScreen`. `RecipeScreen` receives expiring items (urgent + soon), calls `generateRecipe()` on mount.

**Frozen state transitions** (`ItemCard`): "Thawed" → `updateItemState(id, 'fresh', 2)`, "Cooked" → `updateItemState(id, 'cooked', 4)` — both PATCH to backend.

**CSS animations** (`index.css`): SVG stroke animations (`animate-dash`, `animate-spin-slow`) are global keyframes — not `style jsx` (Next.js-only).

**Auth** (`context/AuthContext.jsx`): Supabase email/password + Google OAuth. Every API call in `api.js` attaches `Authorization: Bearer <token>` via `getToken()`.

### Allowed enum values

| Field | Valid values |
|-------|-------------|
| `category` | `produce`, `dairy`, `meat`, `snacks`, `pantry`, `medicine`, `health` |
| `state` | `frozen`, `fresh`, `packaged`, `cooked` |
| `storage` | `fridge`, `freezer`, `pantry`, `cabinet` |
| `confidence` | `high`, `medium`, `low` |
| `status` | `active`, `consumed`, `discarded`, `used` |

### Environment

`backend/.env`:
```
GEMINI_API_KEY=...
DATABASE_URL=postgresql+asyncpg://...?sslmode=require
ALLOWED_ORIGINS=http://localhost:5173
```

`frontend/.env.production`:
```
VITE_API_URL=https://your-backend.vercel.app
```

To list available Gemini models:
```python
from google import genai; client = genai.Client(api_key="..."); [print(m.name) for m in client.models.list()]
```
