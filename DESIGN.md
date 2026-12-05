---
name: "BOUNCE — Arcade Engine"
projectId: "3587207974164004409"
projectTitle: "Bounce Arcade Engine UI"
description: "Modern vector arcade platformer design system combining a dark-slate global command bar, a crisp light-mode gameplay dashboard, and a vibrant flat-vector daytime game canvas."
---

# BOUNCE — Arcade Engine Design System

Extracted from Stitch project **`Bounce Arcade Engine UI`** (`projects/3587207974164004409`), covering all four project screens:

1. **BOUNCE — Arcade Engine Design System** (`assets/canvas_node_node_2278503398371507272`, `960×1440`)
2. **BOUNCE — Title Screen** (`projects/3587207974164004409/screens/node_14738661752072257683`, `1280×1024`)
3. **BOUNCE — Gameplay Workspace** (`projects/3587207974164004409/screens/node_2268658856598653845`, `1280×1024`)
4. **BOUNCE — Level Select** (`projects/3587207974164004409/screens/node_1618869711640978988`, `1280×1024`)

---

## 1. Overview & Aesthetic Direction

**BOUNCE — Arcade Engine** is a modern web-based 2D platformer UI inspired by Nokia's classic *Bounce*. It pairs a sleek, precision-engineered dark-slate navigation shell and title overlay with a clean, high-clarity light-mode telemetry workspace during active play, framing a bright flat-vector daytime game world.

- **Aesthetic Blend**: Corporate / Modern dashboard clarity paired with Tactile Arcade energy.
- **Visual Signature**: Crisp `1px` structural borders, glossy radial-gradient crimson ball accents, physical-feeling crimson and royal-blue action controls, tabular monospace telemetry (`Space Mono`), and bold uppercase display headings (`Space Grotesk`).
- **Voice & Content Strategy**:
  - **Tone**: Crisp, technical-arcade, energetic (`LIVE ENGINE // 60 FPS`, `MAP SECTOR 01`, `PORTAL LOCKED`).
  - **Capitalization**: All-caps for arcade badges, navigation tabs, stage labels, and primary action buttons (`PLAY GAME`, `LEVEL SELECT`); sentence case for descriptions.
  - **Numbers**: All scores, ring counts (`00/06`), lives (`03`), and timers (`00:02`) use `tabular-nums` in `Space Mono` to eliminate layout jitter during gameplay.

---

## 2. Color Tokens

The color architecture operates across three distinct visual zones: **Dark Slate Shell**, **Light Gameplay Workspace**, and **2D Daytime Game Canvas**, anchored by high-contrast interactive brand accents.

### 2.1 Semantic & Surface Token Table

| Token | Hex / Value | Foreground Pair | Tailwind Key | Usage |
|---|---|---|---|---|
| `primary` | `#D90429` | `#FFFFFF` (`on-primary`) | `bg-primary` / `text-primary` | Glossy red ball, active nav tab, primary CTAs, active border highlight |
| `primary-hover` | `#BF0022` | `#FFFFFF` | `hover:bg-primary-hover` | Hover state for primary crimson buttons |
| `primary-soft` | `#FFEDEB` | `#68000E` (`on-primary-soft`) | `bg-primary-soft` / `text-on-primary-soft` | Active ball state card, `HARD` / `EXPERT` pills, remaining rings pill |
| `secondary` | `#0077B6` | `#FFFFFF` (`on-secondary`) | `bg-secondary` / `text-secondary` | `LEVEL SELECT` CTA, secondary navigation/dialog actions, info icon tint |
| `secondary-hover` | `#006399` | `#FFFFFF` | `hover:bg-secondary-hover` | Hover state for royal-blue buttons |
| `secondary-soft` | `#E7F2FF` | `#003352` (`on-secondary-soft`) | `bg-secondary-soft` / `text-on-secondary-soft` | `MEDIUM` difficulty pills, active Beach Ball card state |
| `accent` | `#FFD166` | `#1A222D` (`on-accent`) | `bg-accent` / `text-accent` | Golden rings, trophy icons, `11 STAGES` / `MASTER` badge, unlocked portal arch |
| `slate-nav` | `#1A222D` | `#F8FAFC` (`on-slate-nav`) | `bg-slate-nav` / `text-on-slate-nav` | Persistent top navbar, floating HUD pill (`bg-slate-nav/90`), inner modal stat rows |
| `slate-card` | `#26303E` | `#F8FAFC` (`on-slate-card`) | `bg-slate-card` / `text-on-slate-card` | Title modal card, `<dialog>` modals, navbar tablist & icon button surface |
| `slate-border` | `#354254` | — | `border-slate-border` | `1px` borders on dark slate navbar, cards, dividers, and modals |
| `slate-muted` | `#94A3B8` | — | `text-slate-muted` | Inactive nav tabs, secondary dark-mode labels, keyboard shortcut pills |
| `workspace-bg` | `#F1F5F9` | `#0F172A` | `bg-workspace-bg` | Light-mode workspace & level-select page background, subtle button fills |
| `workspace-card` | `#FFFFFF` | `#0F172A` (`on-workspace-card`) | `bg-workspace-card` / `text-on-workspace-card` | Sub-header bar, sidebar telemetry cards, level cards, telemetry footer card |
| `workspace-muted` | `#475569` | — | `text-workspace-muted` | Light-mode descriptions, locked stage text, secondary telemetry text |
| `workspace-border` | `#E2E8F0` | — | `border-workspace-border` | `1px` borders on light-mode cards, sub-headers, and dividers |
| `sky-canvas` | `#63B3ED` | — | `bg-sky-canvas` | Full-bleed daytime sky backdrop on Title Screen and 16:9 Game Canvas |
| `meadow-green` | `#2B9348` | — | `bg-meadow-green` | Foreground rolling green hills in 2D world canvas |
| `success` | `#15803D` | `#FFFFFF` (`on-success`) | `bg-success` / `text-success` | Live engine status dot, completed stage checkmark & hover border |
| `success-soft` | `#DCFCE7` | `#14532D` (`on-success-soft`) | `bg-success-soft` / `text-on-success-soft` | `LIVE ENGINE // 60 FPS` pill, `EASY` difficulty badges |
| `warning` | `#B45309` | `#FFFFFF` (`on-warning`) | `bg-warning` | Warning token; also used as `1.5px` stroke outline on golden rings |
| `error` | `#BA1A1A` | `#FFFFFF` (`on-error`) | `bg-error` | Error state token |

### 2.2 Light / Dark Theme Surface Mapping

```yaml
colors:
  primary: "#D90429"
  on-primary: "#FFFFFF"
  primary-hover: "#BF0022"
  primary-soft: "#FFEDEB"
  on-primary-soft: "#68000E"
  secondary: "#0077B6"
  on-secondary: "#FFFFFF"
  secondary-hover: "#006399"
  secondary-soft: "#E7F2FF"
  on-secondary-soft: "#003352"
  accent: "#FFD166"
  on-accent: "#1A222D"
  slate-nav: "#1A222D"
  on-slate-nav: "#F8FAFC"
  slate-card: "#26303E"
  on-slate-card: "#F8FAFC"
  slate-border: "#354254"
  slate-muted: "#94A3B8"
  workspace-bg: "#F1F5F9"
  workspace-card: "#FFFFFF"
  on-workspace-card: "#0F172A"
  workspace-muted: "#475569"
  workspace-border: "#E2E8F0"
  sky-canvas: "#63B3ED"
  meadow-green: "#2B9348"
  success: "#15803D"
  on-success: "#FFFFFF"
  success-soft: "#DCFCE7"
  on-success-soft: "#14532D"
  warning: "#B45309"
  on-warning: "#FFFFFF"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  light:
    surface: "#F1F5F9"
    surface-container: "#FFFFFF"
    on-surface: "#0F172A"
    on-surface-variant: "#475569"
    outline: "#E2E8F0"
  dark:
    surface: "#1A222D"
    surface-container: "#26303E"
    on-surface: "#F8FAFC"
    on-surface-variant: "#94A3B8"
    outline: "#354254"
```

### 2.3 Canvas & Glossy Ball Gradients (Screen Implementation Details)

- **CSS `.glossy-ball`**:
  - Background: `radial-gradient(circle at 32% 28%, #ff6b7a 0%, #D90429 48%, #7a0014 100%)`
  - Shadow: `inset -3px -4px 6px rgba(0, 0, 0, 0.35), 0 4px 10px rgba(217, 4, 41, 0.35)`
- **Canvas Rubber Ball Gradient**: `#FF8984` (`0%`) → `#D90429` (`45%`) → `#68000E` (`100%`)
- **Canvas Beach Ball Gradient**: `#FFFFFF` (`0%`) → `#FFD166` (`45%`) → `#D90429` (`100%`)
- **2D World Canvas Secondary Palette**:
  - Back hill layer: `#3EA456` (front hill layer: `#2B9348`)
  - Clouds: `rgba(255, 255, 255, 0.92)` (Title) / `rgba(255, 255, 255, 0.94)` (Gameplay)
  - Checkered platform tiles (`36×36px`): alternating `#D90429` and `#FFFFFF` with `1px` `rgba(26, 34, 45, 0.14–0.15)` stroke
  - Metallic floor spikes: `#94A3B8` fill with `1.5px` `#334155` stroke
  - Exit portal tower: `#E2E8F0` tower body, `#D90429` peaked roof, arch fill `#1A222D` (locked) / `#FFD166` (unlocked)

---

## 3. Typography

### 3.1 Font Families & Imports

- **Display / Headline**: `"Space Grotesk", sans-serif` (weight `700`) — used for `display`, `headline`, and brand lockup headings
- **UI / Body / Labels**: `"Inter", sans-serif` (weights `400`, `500`, `600`, `700`) — used for `title`, `body`, `label`
- **Monospace Telemetry**: `"Space Mono", monospace` (weights `400`, `700`) — used for `mono` scores, ring counters, timers, stage numbers, and engine telemetry
- **Iconography**: `Material Symbols Outlined` (`wght,FILL@100..700,0..1`, `display: inline-block; width: 1em; height: 1em; line-height: 1`)

### 3.2 Type Scale Tokens

| Token | Font Family | Size | Weight | Line Height | Letter Spacing | Typical Usage |
|---|---|---|---|---|---|---|
| `display-lg` | Space Grotesk | `44px` | `700` | `48px` | `-0.5px` | Title Screen `BOUNCE` hero heading (`md:`+) |
| `display-lg-mobile` | Space Grotesk | `32px` | `700` | `36px` | `-0.25px` | Title Screen `BOUNCE` hero heading (mobile) |
| `headline-lg` | Space Grotesk | `28px` | `700` | `34px` | `-0.25px` | Large section headlines & modal trophy icons |
| `headline-md` | Space Grotesk | `22px` | `700` | `28px` | `0px` | Sub-header title (`SECTOR CAMPAIGN — 11 STAGES`), modal headings |
| `title-lg` | Inter | `18px` | `700` | `24px` | `0px` | Navbar `BOUNCE` wordmark, sub-header stage title, card headings |
| `title-md` | Inter | `16px` | `600` | `22px` | `0px` | Ball State option titles, utility icon sizing |
| `body-md` | Inter | `14px` | `400` | `20px` | `0px` | Card descriptions, body copy |
| `body-sm` | Inter | `12px` | `500` | `16px` | `0.1px` | Subtitles, ball form helper text, modal stat labels |
| `label-lg` | Inter | `14px` | `700` | `20px` | `0.4px` | Primary/secondary button labels (`PLAY GAME`, `LEVEL SELECT`, `NEXT STAGE`) |
| `label-sm` | Inter | `11px` | `700` | `14px` | `0.6px` | Nav tabs, status pills (`EASY`, `MEDIUM`, `HARD`, `MASTER`), compact buttons |
| `mono-md` | Space Mono | `13px` | `700` | `18px` | `0px` | Navbar stat counters (`03`, `00/06`, `00,000`), modal metric values |
| `mono-sm` | Space Mono | `11px` | `400` | `16px` | `0px` | `ARCADE ENGINE`, stage codes (`STAGE 01`), keycaps, telemetry strings, HUD counters |

---

## 4. Spacing, Shape, Elevation & Motion Tokens

### 4.1 Spacing Scale

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 24px
```

### 4.2 Border Radius

```yaml
rounded:
  sm: 6px       # Active nav tabs inside segmented control
  DEFAULT: 10px # Default radius token
  md: 12px      # Buttons, inner stat rows, touch direction pads, nav tablist container
  lg: 16px      # Workspace cards, 16:9 game viewport frame, title modal, dialogs
  xl: 20px      # Extra-large container token
  full: 9999px  # Pills, status badges, circular icon/jump buttons, progress bars
```

### 4.3 Elevation & Borders

- **Structural Separation**: Relies primarily on crisp `1px` borders (`#354254` on dark slate, `#E2E8F0` on light workspace) and tonal surface contrast rather than heavy shadows.
- **Dark Slate Overlays**: `bg-slate-card` (`#26303E`) + `1px` `#354254` border + `shadow-2xl` / soft ambient shadow (`0 20px 40px -12px rgba(15, 23, 42, 0.45)`) + `backdrop:bg-slate-nav/80` on `<dialog>` backdrops.
- **Light Workspace Cards**: `bg-workspace-card` (`#FFFFFF`) on `#F1F5F9` with `1px` `#E2E8F0` border and `shadow-sm` (or `shadow-md` on the 16:9 canvas frame and active stage card).

### 4.4 Motion & Transitions

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 200ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

- Tactile buttons use `active:scale-95` with `transition-transform duration-state-change ease-state-change`.
- Interactive cards use `transition-colors` or `hover:-translate-y-0.5` (`100ms ease-out`).

---

## 5. Layout Structure Across Screens

### 5.1 Global Persistent Shell (All Screens)

- **Top Global Navigation Bar** (`<header>`, sticky `top-0 z-30`, `bg-slate-nav`, `border-b border-slate-border`):
  - Container: `max-w-[1440px] mx-auto px-gutter-lg lg:px-page-margin min-h-[64px] py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md`.
  - **Left Zone**: Brand link (`32×32px` `.glossy-ball` + `BOUNCE` / `ARCADE ENGINE`) + `hidden md:flex` stat counters separated by `border-l border-slate-border` (Lives `03`, Golden Rings `00/06`, Score `00,000`).
  - **Center Zone** (`order-3 lg:order-2`): Segmented tablist (`TITLE`, `LEVELS (11)`, `PLAY STAGE`).
  - **Right Zone** (`order-2 lg:order-3`): Keyboard shortcut pill (`WASD / Arrows • Space Jump`, `hidden xl:inline-flex`) + three `36×36px` circular icon buttons (`volume_up`, `help`, `fullscreen`).

### 5.2 Screen 2 — BOUNCE Title Screen (`1280×1024`)

- **Body**: `bg-slate-nav text-on-slate-nav min-h-screen flex flex-col`.
- **Main Stage**: `relative flex-1 bg-sky-canvas overflow-hidden flex flex-col items-center justify-center px-gutter-lg py-section`.
- **Background Layer**: Full-bleed `<canvas id="title-world-canvas">` rendering sky `#63B3ED`, clouds, rolling hills (`#3EA456` / `#2B9348`), checkered floor & floating platforms (`36px` tiles), and golden rings.
- **Centered Overlay Stack** (`relative z-10 max-w-[440px]`):
  1. **Floating High-Score Pill**: `bg-slate-nav border-slate-border rounded-full shadow-lg` (`ALL-TIME BEST: 0 PTS • NOKIA LEGEND HALL`).
  2. **Title Modal Card** (`max-w-[420px] bg-slate-card border-slate-border rounded-lg p-gutter-xl shadow-2xl`):
     - Header: `64×64px` `.glossy-ball` + `BOUNCE` (`display-lg`) + `• MODERN PHYSICS VECTOR ENGINE 2.4 •` (`mono-sm text-accent`).
     - Stage Status Pill: `bg-slate-nav border-slate-border rounded-md` (`bolt` icon + `READY: STAGE 01 — SUNNY PLAINS`).
     - Vertical CTA Stack: Primary `PLAY GAME`, Secondary `LEVEL SELECT` (with `11 STAGES` pill), and 2-column split (`HOW TO PLAY` | `SFX: ON`).
     - Footer Hint: `border-t border-slate-border` + `PRESS [ENTER] OR [SPACE] TO START • KEYBOARD & TOUCH SUPPORTED`.
  3. **Guide `<dialog>`**: Centered dark-slate modal (`max-w-md`) listing movement/jump/goal keybindings and `START STAGE 01` CTA.

### 5.3 Screen 3 — BOUNCE Gameplay Workspace (`1280×1024`)

- **Body**: `bg-workspace-bg text-on-workspace-card min-h-screen flex flex-col`.
- **Sub-Header Status Bar** (`bg-workspace-card border-b border-workspace-border`):
  - `max-w-[1440px]` row with `LIVE ENGINE // 60 FPS` pill + `STAGE 01 / SUNNY PLAINS` heading on the left, and `BALL FORM: STANDARD RUBBER` badge + `TOUCH HUD` toggle + `STAGES` primary button on the right.
- **Main Two-Column Split** (`max-w-[1440px] px-gutter-lg lg:px-page-margin py-gutter-xl`, `grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start`):
  - **Left Column (`lg:col-span-8`, ~70% visual proportion)**:
    1. **16:9 Game Viewport** (`aspect-video rounded-lg border-workspace-border shadow-md bg-sky-canvas`, internal canvas `960×540`):
       - **Floating Top Canvas HUD Pill** (`top-gutter-md inset-x-gutter-md rounded-full bg-slate-nav/90 border-slate-border`): Lives dots (`w-2.5 h-2.5 bg-primary`), `0 / 6 RINGS`, `SCORE: 000000 | TIME: 00:02`, and `28×28px` `pause` / `refresh` icon buttons.
       - **Interactive 2D Canvas**: Checkered platforms, metallic spikes, red-roofed exit portal tower, golden rings, and glossy radial-gradient ball.
       - **Touch Controls Overlay** (`bottom-gutter-md inset-x-gutter-md`): Bottom-left `48×48px` Left/Right chevron buttons (`bg-slate-nav/80 rounded-md`) + bottom-right `64×64px` circular crimson `JUMP` button (`bg-primary/95 rounded-full border-2 border-on-primary/30`).
    2. **Footer Telemetry & Keycaps Card** (`bg-workspace-card border-workspace-border rounded-lg p-gutter-lg`):
       - Top row: Monospace physics status (`• ARCADE TELEMETRY Physics: 120Hz substep • Delta-time 60fps • Portal Locked`) + `06 RINGS REMAINING` pill (`bg-primary-soft text-on-primary-soft`).
       - Bottom row (`border-t border-workspace-border`): Keybinding legend (`[A][D]/[←][→] Roll`, `[SPACE]/[W]/[↑] Bounce`, `[P] Pause`, `[R] Restart`).
  - **Right Column (`lg:col-span-4`, ~30% visual proportion)**: Three stacked white sidebar cards (`gap-gutter-lg`):
    1. **Sector Card** (`card-elevated`): `MAP SECTOR 01` + `EASY` badge, `Sunny Plains` title/copy, and `START` → `PORTAL` progress bar (`h-2.5 rounded-full bg-workspace-bg` with `bg-primary` fill).
    2. **Ball State & Powers Card** (`card-elevated`): Interactive state switcher buttons for `Rubber Density` (`ACTIVE` in `bg-primary-soft border-primary`) and `Beach Ball (Inflated)` (`STANDBY` in `bg-workspace-bg border-workspace-border`; switches to `bg-secondary-soft border-secondary` when active).
    3. **Quick Controls Card** (`card-action`): 2×2 button grid (`PAUSE`, `RESTART`, `SFX: ON`, `GUIDE`).
- **Mobile Adaptation (`< 1024px`)**: Sidebar cards stack below the 16:9 viewport while the floating HUD pill and touch controls remain anchored inside the canvas bounds.

### 5.4 Screen 4 — BOUNCE Level Select (`1280×1024`)

- **Body**: `bg-workspace-bg text-on-workspace-card min-h-screen flex flex-col`.
- **Sub-Header Bar** (`bg-workspace-card border-b border-workspace-border`):
  - Left: `SECTOR CAMPAIGN — 11 STAGES` (`headline-md`) + campaign summary (`2 stages cleared • 14 / 88 golden rings collected across Nokia Legend Hall`).
  - Right: Overlay preview buttons (`PREVIEW CLEARED`, `PREVIEW GAME OVER`).
- **Stage Grid** (`max-w-[1440px] py-gutter-xl`):
  - Responsive 1→2→3→4 column grid (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-gutter-lg items-stretch`).
  - **11 Stage Cards** (`p-gutter-xl rounded-lg flex flex-col justify-between gap-gutter-md`):
    - **Completed** (Stages 01–02): `bg-workspace-card border border-workspace-border hover:border-success shadow-sm`, green `STAGE 01` + filled `check_circle`, `EASY` pill (`bg-success-soft`), footer `06/06 RINGS` + `BEST: 04,250`.
    - **Current / Active** (Stage 03): `bg-workspace-card border-2 border-primary shadow-md hover:-translate-y-0.5`, crimson `STAGE 03 • CURRENT` + filled `play_circle`, `MEDIUM` pill (`bg-secondary-soft`), footer `00/08 RINGS` + `PLAY NOW` (`text-primary`).
    - **Locked** (Stages 04–11): `bg-workspace-card border border-workspace-border`, muted `STAGE 04–11` + `lock` icon, muted stage title, difficulty pill (`MEDIUM` `bg-secondary-soft`, `HARD` / `EXPERT` `bg-primary-soft`, `MASTER` `bg-accent text-on-accent`), footer `LOCKED`.
- **End-of-Stage Overlays**: `STAGE CLEARED!` and `GAME OVER` `<dialog>` modals (`bg-slate-card border-slate-border rounded-lg p-gutter-xl max-w-md`).

---

## 6. UI Components Inventory

All canonical components defined in the Design System (`components/*.html`) and instantiated across the screens:

### 6.1 Navigation & Feedback

- **Segmented Tabs (`tabs-horizontal`)** — `@components/tabs.html`:
  - Container: `inline-flex items-center gap-gutter-xs p-gutter-xs rounded-md bg-slate-card border border-slate-border`
  - Active Tab (`aria-selected="true"`): `px-gutter-lg py-gutter-sm rounded-sm bg-primary text-on-primary font-label text-label-sm uppercase`
  - Inactive Tab (`aria-selected="false"`): `px-gutter-lg py-gutter-sm rounded-sm text-slate-muted hover:text-on-slate-card font-label text-label-sm uppercase`
- **Badges (`badge-numeric`, `badge-status`, `badge-dot`)** — `@components/badge.html`:
  - `badge-numeric`: `inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-accent text-on-accent font-mono text-label-sm tabular-nums uppercase` (`11 STAGES`)
  - `badge-status`: `inline-flex items-center px-gutter-sm py-gutter-xs rounded-full bg-success-soft text-on-success-soft font-label text-label-sm uppercase` (`EASY`; variants use `bg-secondary-soft text-on-secondary-soft` for `MEDIUM`, `bg-primary-soft text-on-primary-soft` for `HARD`/`EXPERT`, `bg-accent text-on-accent` for `MASTER`)
  - `badge-dot`: `inline-block w-2.5 h-2.5 rounded-full bg-success` (or `w-2 h-2` in sub-header, `bg-primary` in canvas HUD lives)

### 6.2 Buttons (`@components/button.html`)

- **Primary (`button-primary`)**: `px-gutter-xl py-gutter-md rounded-md bg-primary hover:bg-primary-hover active:scale-95 text-on-primary font-label text-label-lg uppercase transition-transform duration-state-change ease-state-change`
- **Secondary (`button-secondary`)**: `px-gutter-xl py-gutter-md rounded-md bg-secondary hover:bg-secondary-hover active:scale-95 text-on-secondary font-label text-label-lg uppercase transition-transform duration-state-change ease-state-change`
- **Icon (`button-icon`)**: `w-9 h-9 rounded-full bg-slate-card border border-slate-border text-on-slate-card hover:bg-primary hover:border-primary` (compact HUD variant: `w-7 h-7`)
- **With Icon (`button-with-icon`)**: `px-gutter-lg py-gutter-sm rounded-md bg-workspace-bg hover:bg-workspace-border border border-workspace-border text-on-workspace-card font-label text-label-lg uppercase` (used in compact `label-sm` form inside Quick Controls and sub-header preview buttons)
- **Touch Arcade Controls (Gameplay Screen)**:
  - Direction Pads: `w-12 h-12 rounded-md bg-slate-nav/80 hover:bg-slate-nav active:scale-95 border border-slate-border text-on-slate-nav shadow-lg`
  - Jump Button: `w-16 h-16 rounded-full bg-primary/95 hover:bg-primary active:scale-95 border-2 border-on-primary/30 text-on-primary shadow-xl`

### 6.3 Cards (`@components/card.html`)

- **Elevated (`card-elevated`)**: `bg-workspace-card border border-workspace-border rounded-lg p-gutter-xl shadow-sm flex flex-col gap-gutter-md` (Sector card, Ball State card)
- **Action (`card-action`)**: `card-elevated` structure with a `footer` action grid (`grid-cols-2 gap-gutter-sm`) of `bg-workspace-bg border-workspace-border` buttons (`Quick Controls`)
- **Interactive (`card-interactive`, `card-interactive-2`)**:
  - Highlighted / Current stage card: `bg-workspace-card border-2 border-primary rounded-lg p-gutter-xl shadow-sm`
  - Standard interactive stage card: `bg-workspace-card border border-workspace-border rounded-lg p-gutter-xl shadow-sm hover:border-secondary` (or `hover:border-success` for cleared stages)

### 6.4 Modals (`@components/modal.html`)

- **Standard Modal (`modal-standard`)**:
  - Container: `<dialog>` with `bg-slate-card text-on-slate-card border border-slate-border rounded-lg p-gutter-xl max-w-md w-full shadow-2xl backdrop:bg-slate-nav/80`
  - Header: Uppercase `headline-md` title (`text-on-slate-card`, `text-accent` for Stage Cleared, `text-primary` for Game Over) + `body-sm text-slate-muted` subtitle + `32×32px` circular close button (`bg-slate-nav border-slate-border`)
  - Body rows: `flex items-center justify-between p-gutter-md rounded-md bg-slate-nav border border-slate-border` with `body-sm text-slate-muted` label and `mono-md` / `mono-sm` value
  - Footer: Right-aligned secondary (`bg-slate-nav` or `bg-secondary`) and primary (`bg-primary`) action buttons
