# DESIGN.md — FreshTrack

FreshTrack is a dark-mode grocery expiry tracker app. The design language is **premium, minimal, and data-forward** — like a health/fitness app crossed with a personal finance dashboard. Every UI decision should reduce cognitive load and make expiry urgency immediately obvious at a glance.

---

## 1. Visual Theme & Atmosphere

- **Dark, immersive** — near-black backgrounds, not grey. `#0a0a0a` base, never `#1a1a1a` or grey-based darks.
- **High contrast accents** — lime green `#c8f53c` as the primary action color. Pops against black like neon.
- **Food photography** — hero sections use real Unsplash food/grocery images with gradient overlays. Makes the app feel alive.
- **Urgency through color** — the entire UI uses a traffic light system: green (fresh), amber (use soon), red (urgent). Never use these colors for anything other than freshness status.
- **No borders on dark surfaces** — use `border-white/8` (8% white) max. Heavier borders feel dated.

---

## 2. Color Palette & Roles

| Token | Hex | Role |
|-------|-----|------|
| `bg-primary` | `#0a0a0a` | App background, never deviate |
| `bg-card` | `rgba(255,255,255,0.05)` | Card/panel backgrounds (`bg-white/5`) |
| `bg-card-hover` | `rgba(255,255,255,0.08)` | Hovered card state |
| `accent-lime` | `#c8f53c` | Primary CTA, active nav, logo bg — FreshTrack brand color |
| `accent-lime-dim` | `rgba(200,245,60,0.10)` | Lime tinted backgrounds |
| `fresh` | `#22c55e` | Freshness: fresh state — green |
| `soon` | `#f59e0b` | Freshness: use soon — amber |
| `urgent` | `#ef4444` | Freshness: urgent/expired — red |
| `frozen` | `#60a5fa` | Frozen state indicator — blue |
| `text-primary` | `#ffffff` | Headings, item names |
| `text-muted` | `rgba(255,255,255,0.25)` | Dates, labels, secondary info |
| `text-dimmed` | `rgba(255,255,255,0.50)` | Descriptions, hints |
| `border-subtle` | `rgba(255,255,255,0.08)` | Card borders, dividers |

**Freshness colors are sacred** — green/amber/red ONLY represent food freshness. Never use red for destructive actions in primary positions.

---

## 3. Typography Rules

**Font**: System font stack (Inter/SF Pro via Tailwind default). No custom fonts needed — weight contrast does the work.

| Use | Class | Notes |
|-----|-------|-------|
| Screen title | `text-[32–36px] font-black tracking-tight` | "FreshTrack", "All Items" |
| Section label | `text-[11px] font-bold uppercase tracking-widest text-white/25` | "CATEGORIES", "USE TODAY" |
| Card title | `text-[15px] font-bold text-white` | Item names — always Title Case |
| Body | `text-sm text-white/50` | Descriptions |
| Badge/pill | `text-[10–11px] font-bold` | Freshness labels, counts |
| Big stat | `text-2xl–text-4xl font-black` | Day counts, item counts |

**Title Case rule**: All item names from the database come in ALL CAPS. Always convert with `.toLowerCase().replace(/\b\w/g, c => c.toUpperCase())` before displaying.

---

## 4. Component Stylings

### Cards
```
bg-white/5 backdrop-blur-sm rounded-2xl border border-white/8
hover:border-white/15 transition-all duration-200
```
- Left border accent for freshness: `border-l-[3px]` in freshness color at 60% opacity
- Emoji thumbnail (not stock photos) on left — freshness-colored gradient background
- Content on right with name, freshness pill, ColourBar

### Buttons — Primary CTA
```
bg-[#c8f53c] hover:bg-[#b8e030] text-black font-black rounded-xl px-6 py-3.5
transition-all duration-200
```

### Buttons — Secondary/Ghost
```
bg-white/10 hover:bg-white/15 backdrop-blur-md border border-white/25
text-white font-semibold rounded-xl
```

### Buttons — Destructive
```
text-[#ef4444] hover:bg-[#ef4444]/20 — never a solid red background
```

### Freshness Pills
```
text-[10px] font-bold px-2 py-0.5 rounded-full
color: freshness hex, background: freshness hex at 18% opacity
```

### Section Labels
```
text-[11px] text-white/30 font-bold uppercase tracking-widest mb-3
```

### Stats Boxes (e.g. Fresh/Soon/Urgent strip)
```
bg-white/5 rounded-2xl p-3 border border-white/8 text-center
+ bottom border in freshness color for visual punch
```

### Bottom Navigation
- Active item: lime `#c8f53c` background circle, black icon
- Inactive: `text-white/30`
- Scan button: large lime circle, center position

### ColourBar
- Track: `bg-[#1a1a1a] h-1.5 rounded-full`
- Fill: freshness color, width = `daysLeft / shelfDays * 100%`

---

## 5. Layout Principles

- **Max width**: `~400px` centered — designed mobile-first, viewed on desktop centered
- **Horizontal padding**: `px-5` (20px) on all screens consistently
- **Section spacing**: `mb-5` between sections
- **Card gap**: `space-y-3` or `gap-3` between item cards
- **Hero images**: Full-bleed with `bg-gradient-to-b from-black/50 via-black/30 to-[#0a0a0a]` overlay — always fade to app bg color at bottom
- **Bottom padding**: `pb-36` on scrollable screens to clear the bottom nav

---

## 6. Depth & Elevation

- **No box shadows** — depth is created through layering and opacity, not shadows
- **Backdrop blur**: `backdrop-blur-sm` on cards, `backdrop-blur-md` on overlays/modals
- **Overlays/drawers**: `bg-black/60 backdrop-blur-xl` for dropdown menus and sheets
- **Z-index**: nav at bottom, overlays on top — keep z-layers simple

---

## 7. Do's and Don'ts

**Do:**
- Use `font-black` for numbers and headings — weight is the hierarchy
- Emoji as item thumbnails — unique, no image loading, instant recognition
- Freshness color consistently across the same item (pill + days + bar + left border)
- Title Case for all user-facing item names
- `rounded-2xl` everywhere — never sharp corners, never `rounded-full` for cards

**Don't:**
- Use stock photos for individual item cards — they all look identical
- Use grey backgrounds — only `#0a0a0a` (true black) for the app bg
- Show raw "0 days" — say "Expired" or "Today" instead
- Use `text-gray-*` — use `text-white/25`, `text-white/50` etc for consistency
- Use `#ef4444` (red) for anything except urgency/expired status
- Add drop shadows to cards

---

## 8. Responsive Behavior

- Designed mobile-first at ~390px width
- On desktop, content is **centered** in the viewport with natural max-width from the content
- Bento hero cards: `grid-cols-2` always
- Category grid: `grid-cols-3` always
- Item cards: full width, stacked vertically
- Bottom nav stays fixed at bottom on all screen sizes

---

## 9. Agent Prompt Guide

When asking AI to build a new screen or component for FreshTrack, start with:

> "This is FreshTrack, a dark grocery expiry tracker. Background #0a0a0a, accent #c8f53c lime green. Use Tailwind CSS only (no shadcn). Follow DESIGN.md conventions: rounded-2xl cards, bg-white/5 surfaces, freshness colors green #22c55e / amber #f59e0b / red #ef4444, font-black for stats, emoji thumbnails for food items, title case names. Mobile-first, ~390px wide."

**Quick reference for new components:**
- New card → `bg-white/5 rounded-2xl border border-white/8 backdrop-blur-sm`
- New section header → `text-[11px] font-bold uppercase tracking-widest text-white/30`
- New CTA → `bg-[#c8f53c] text-black font-black rounded-xl`
- New stat number → `font-black` + appropriate freshness color
- New label/pill → `text-[10px] font-bold px-2 py-0.5 rounded-full` + freshness color pair
