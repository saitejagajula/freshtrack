<div align="center">

```
  ███████╗██████╗ ███████╗███████╗██╗  ██╗
  ██╔════╝██╔══██╗██╔════╝██╔════╝██║  ██║
  █████╗  ██████╔╝█████╗  ███████╗███████║
  ██╔══╝  ██╔══██╗██╔══╝  ╚════██║██╔══██║
  ██║     ██║  ██║███████╗███████║██║  ██║
  ╚═╝     ╚═╝  ╚═╝╚══════╝╚══════╝╚═╝  ╚═╝
        ████████╗██████╗  █████╗  ██████╗██╗  ██╗
        ╚══██╔══╝██╔══██╗██╔══██╗██╔════╝██║ ██╔╝
           ██║   ██████╔╝███████║██║     █████╔╝
           ██║   ██╔══██╗██╔══██║██║     ██╔═██╗
           ██║   ██║  ██║██║  ██║╚██████╗██║  ██╗
           ╚═╝   ╚═╝  ╚═╝╚═╝  ╚═╝ ╚═════╝╚═╝  ╚═╝
```

**Snap a receipt. Know what's fresh.**

*An AI-powered food intelligence app that turns grocery receipts into a live freshness dashboard — with recipe ideas before anything goes to waste.*

---

![React](https://img.shields.io/badge/React_19-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)
![Google Gemini](https://img.shields.io/badge/Gemini_2.5_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=for-the-badge&logo=postgresql&logoColor=white)

</div>

---

## The Problem

Most grocery apps make you scan barcodes, type in items manually, or maintain a running list you'll definitely forget to update. That's friction. Humans don't track food — they buy it, forget it, and throw it away.

**FreshTrack eliminates that friction entirely.**

Point your phone at a receipt. Gemini reads it. Your fridge is tracked.

---

## What It Does

```
📸 Snap receipt  →  🤖 AI extracts items  →  📊 Live freshness dashboard  →  🍳 Recipe ideas
```

| Feature | What's actually happening |
|---------|--------------------------|
| **Receipt scanning** | Gemini 2.5 Flash reads your grocery receipt image, identifies every item, infers category, storage location, and estimated shelf life |
| **Smart normalization** | A custom normalization engine corrects Gemini quirks — remaps ~50 category aliases, fixes float confidence scores, repairs bad dates, fills missing fields |
| **Freshness tracking** | Items are color-coded: green (>60% shelf life remaining), amber (30–60%), red (<30%) — all computed at read time, never stale |
| **AI recipe generation** | When food is about to expire, Gemini suggests recipes using exactly those ingredients |
| **Frozen → Fresh transitions** | Tap "Thawed" or "Cooked" on a frozen item to restart its shelf life clock |
| **Category intelligence** | 7-category system with 200+ keyword mappings to correctly classify produce, dairy, meat, snacks, pantry, medicine, and health items |

---

## The AI Pipeline

```
                    ┌─────────────────────────────────────┐
                    │           User's Receipt Photo        │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │   /api/validate  (Gemini Flash-Lite)  │
                    │   "Is this actually a receipt?"       │
                    └──────────────┬──────────────────────┘
                                   │  ✓ valid
                    ┌──────────────▼──────────────────────┐
                    │   /api/extract  (Gemini 2.5 Flash)    │
                    │   Extracts: items, store, date,       │
                    │   category, storage, shelf_days       │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │        normalise.py                   │
                    │   • Float confidence → high/med/low   │
                    │   • Invalid enums → nearest valid     │
                    │   • Bad/null dates → today            │
                    │   • 50+ category aliases remapped     │
                    │   • Shelf days clamped to ≥ 1         │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │   ReviewScreen  (user confirms)       │
                    │   Adjust shelf_days per item          │
                    └──────────────┬──────────────────────┘
                                   │
                    ┌──────────────▼──────────────────────┐
                    │   IndexedDB → DashboardScreen         │
                    │   days_left & freshness computed      │
                    │   on every read (never stored stale)  │
                    └─────────────────────────────────────┘
```

---

## Tech Stack

### Backend
- **FastAPI** — three focused routes: `/validate`, `/extract`, `/recipe`
- **Google Gemini 2.5 Flash** — full model for extraction accuracy
- **Google Gemini 2.5 Flash-Lite** — lighter model for validation and recipe generation
- **Pydantic v2** — strict response validation with custom `ItemSchema`
- **SQLAlchemy + NeonDB** — PostgreSQL for persistent batch/item storage
- **Supabase** — authentication and user management
- **google-genai** — the new unified SDK (not the legacy `google.generativeai`)

### Frontend
- **React 19** with Vite
- **TailwindCSS** — warm cream design system (`#FAF7F2` base, terracotta accents)
- **React Router v7** — SPA routing with proper Vercel redirects
- **IndexedDB** — offline-first local storage for items, batches, and products
- **Supabase JS** — auth integration
- **Capacitor** — Android mobile packaging

---

## Screens

```
Onboarding → Login/Signup → Scan → Review → Dashboard
                                                │
                                    ┌───────────┼───────────┐
                                  Fresh       Pantry    Medicine
                                                │
                                    ┌───────────┴────────┐
                                  Menu              Recipes
                                (overlay)           (overlay)
```

- **Scan** — camera capture + receipt validation before extraction
- **Review** — per-item shelf day adjustment before saving
- **Dashboard** — tabbed view with freshness color bars, urgent banner for items expiring today
- **Recipes** — AI-generated recipes from your expiring `urgent` + `soon` items
- **Category** — drill down into any food category

---

## Freshness Logic

```js
// Computed at read time in db.js — never stored
ratio = daysLeft / shelfDays

ratio > 0.6  →  fresh   (green)
ratio > 0.3  →  soon    (amber)
else         →  urgent  (red)
```

Dashboard tab logic:
- **Fresh tab** → `state === 'fresh' || state === 'cooked'`
- **Pantry tab** → `state === 'packaged' || state === 'frozen'`
- **Medicine tab** → `category === 'medicine' || category === 'health'`

---

## Getting Started

### Prerequisites
- Python 3.11+
- Node.js 18+
- A [Google AI Studio](https://aistudio.google.com) API key (Gemini)
- A [Supabase](https://supabase.com) project
- A [Neon](https://neon.tech) PostgreSQL database

### Backend
```bash
cd backend
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt

# Create backend/.env
GEMINI_API_KEY=your_key_here
ALLOWED_ORIGINS=http://localhost:5173

uvicorn app.main:app --reload    # API live at :8000
```

### Frontend
```bash
cd frontend
npm install
npm run dev                      # App live at :5173
```

Both must run simultaneously — the frontend calls the backend directly at `http://localhost:8000`.

---

## Project Structure

```
freshtrack/
├── backend/
│   └── app/
│       ├── routes/
│       │   ├── validate.py      # Receipt validation
│       │   ├── extract.py       # Item extraction
│       │   └── recipe.py        # Recipe generation
│       └── services/
│           ├── gemini.py        # Gemini API calls
│           ├── normalise.py     # Response cleaning engine
│           └── prompts.py       # Structured AI prompts
└── frontend/
    └── src/
        ├── screens/             # All page-level components
        ├── components/          # ItemCard, BottomNav, UrgentBanner...
        ├── services/
        │   ├── db.js            # All IndexedDB operations
        │   └── api.js           # Backend API calls
        └── context/
            └── AuthContext.jsx  # Supabase auth state
```

---

## Design System

Inspired by farmers markets and handwritten labels — warm, tactile, human.

| Token | Value | Use |
|-------|-------|-----|
| Background | `#FAF7F2` | Warm cream canvas |
| Primary text | `#2D2417` | Deep espresso brown |
| Accent | `#C17F4A` | Terracotta |
| Fresh | `#4CAF50` | Green freshness |
| Soon | `#FF9800` | Amber warning |
| Urgent | `#F44336` | Red alert |

---

## Why This Project

Food waste is a $1 trillion/year problem. The average household throws away 30% of food they buy. Most existing solutions require too much manual input to stick.

FreshTrack's bet: **if the scanning is automatic, people will actually use it.** One photo from a receipt you were already given, and your entire grocery haul is tracked.

---

<div align="center">

Built with curiosity and way too many grocery receipts.

**[saitejagajula](https://github.com/saitejagajula)**

</div>
