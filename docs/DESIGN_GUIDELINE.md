# Digital Garage — Brand & Design Guideline

> **Identity:** Dark Editorial Monochrome (*"Parede Queimada"*)  
> **Tagline:** *De GearHead para GearHead* · *A Plataforma do GearHead*  
> **Scope:** Web applications (`dg-ticketing` and sister Digital Garage products), mobile apps (React Native / Flutter / iOS / Android), and generated PDF passes.

---

## 1. Brand Philosophy & Visual Direction

Digital Garage's visual language is **sober, automotive-editorial, and high-contrast monochrome**:

- **Carbon & Obsidian Surfaces:** Deep matte blacks (`#050608`, `#08090b`, `#0f1117`) evoke a dark garage / burnt-wall (*parede queimada*) backdrop so event photography, partner logos, and scannable QR passes stand out effortlessly.
- **Hairline Structure:** Subtle `1px` borders (`#1e222e`, `#262a36`) define hierarchy without heavy drop shadows or noisy gradients.
- **Editorial Typography Pairing:** Combines a classic serif (`Markazi Text`) for editorial voice, a geometric display face (`Righteous`) for bold event/section titles, a clean sans-serif (`Figtree`) for dense UI and forms, and monospace for pass codes and metadata.
- **Monochrome-First Discipline:** Customer-facing and v2 flows use **pure white (`#ffffff`) and zinc neutrals** for primary actions, active states, and focus rings. Color is reserved strictly for semantic feedback (validation errors/success).

> [!NOTE]
> **Legacy v1 vs. Current v2 Palette:** Early prototypes (`LandingPageGemini.tsx`) and a few internal organizer modals (`GateScanner.tsx`, `EventConfigModal.tsx`, `CortesiaModal.tsx`) still reference `dg-cyan` (`#00f0ff`), `dg-purple` (`#8b5cf6`), `dg-gold` (`#f59e0b`), and `shadow-neonCyan`. **Do not use neon cyan/purple glows in new projects or the mobile app**—standardize on the Monochrome v2 palette below.

---

## 2. Color System

### 2.1 Surface & Background Tokens

| Token | Hex / Value | Usage |
| :--- | :--- | :--- |
| `dg-black` | `#050608` | Deepest canvas, global footer, modal backdrop base |
| `dg-dark` | `#08090b` | **Primary app background**, sticky header base, toggle tracks |
| `dg-card-alt` | `#0b0d12` | Unselected option cards, form `<select>` base |
| `dg-grad-mid` | `#0b0c11` | Modal/card gradient top, `.dg-parede-queimada` midpoint |
| `dg-grad-top` | `#0d0e14` | Hero section top gradient stop |
| `dg-card` | `#0f1117` | **Primary section & card surface**, dropdown pickers |
| `dg-grad-right` | `#101219` | `.dg-parede-queimada` right-edge gradient stop |
| `dg-panel` | `#151720` | Elevated inner tiles (date/venue/specs), active nav pills (`#15171e`) |
| `dg-glass` | `rgba(15, 16, 21, 0.9)` | Glassmorphism overlays with `16px` blur + `rgba(255,255,255,0.08)` border |

### 2.2 Signature Gradients

- **Hero Vertical:** `linear-gradient(180deg, #0d0e14 0%, #08090b 100%)`
- **Card / Modal Vertical:** `linear-gradient(180deg, #0b0c11 0%, #08090b 100%)`
- **Parede Queimada (Form & Pass Header):** `linear-gradient(to left, #101219 0%, #0b0c11 55%, #08090b 100%)`
- **Editorial CTA Button:** `linear-gradient(to top right, #000000 0%, #0f1117 100%)`

### 2.3 Borders & Dividers

| Token | Value | Usage |
| :--- | :--- | :--- |
| `dg-border` | `#1e222e` | Default `1px` hairline border for cards, sections, navbar, footer |
| `dg-border-strong` | `#262a36` | Form inputs, selects, currency toggles, status pills |
| `dg-border-hover` | `rgba(255, 255, 255, 0.32)` | Hover/active interactive borders (`border-white/30`) |
| `dg-border-selected` | `rgba(255, 255, 255, 0.60)` | Selected tier/payment option cards (`border-white/60`) |

### 2.4 Text Hierarchy

| Token | Hex / Tailwind | Usage |
| :--- | :--- | :--- |
| `text-primary` | `#ffffff` | Headings, primary values, selected button text |
| `text-soft` | `#e2e8f0` / `#e4e4e7` (`zinc-200`) | Default body copy, form labels, secondary values |
| `text-muted` | `#a1a1aa` (`zinc-400`) | Subtitles, eyebrows, inactive nav links, icons |
| `text-dim` | `#71717a` (`zinc-500`) | Captions, footer links, step counters, placeholders |

### 2.5 Semantic & High-Contrast Utility Colors

| Token | Value | Usage |
| :--- | :--- | :--- |
| `semantic-error` | `#ef4444` (bg `rgba(239, 68, 68, 0.08)`) | Post-interaction invalid input border & error message |
| `semantic-valid` | `rgba(16, 185, 129, 0.45)` | Post-interaction valid input border (standard forms) |
| `checkout-mono-invalid` | `rgba(255, 255, 255, 0.75)` | Monochrome invalid border inside `.dg-checkout-mono` |
| `checkout-mono-valid` | `rgba(255, 255, 255, 0.28)` | Monochrome valid border inside `.dg-checkout-mono` |
| `qr-ink` / `qr-paper` | `#08090b` on `#ffffff` | Scannable gate QR codes (always high-contrast light box) |

---

## 3. Typography

All fonts are self-hosted (`@fontsource/*` on web; `.ttf` files in `backend/app/assets/fonts/` for PDF/mobile bundling).

| Family | Weights | Tracking | Role & Usage |
| :--- | :--- | :--- | :--- |
| **Markazi Text** *(Serif)* | `400`, `500`, `600`, `700` | `0.01em` | `h1` hero titles, editorial eyebrows (`• Ingresso Oficial`, `De GearHead para GearHead`), hero subtitles, editorial underlined CTAs |
| **Righteous** *(Display)* | `400` | `0.03em` | `h2`–`h6` section headings, event titles, modal & fieldset headers |
| **Figtree** *(Sans-serif)* | `400`, `600`, `700`, `800` | `0` | **Default body font**, form inputs, labels, buttons, dense dashboard tables |
| **Exo 2** *(Sans-serif)* | `400`, `600`, `800`, `900` | `0.05em` (`tracking-wider`) | Uppercase micro-badges & status pills (`11px`, bold, uppercase) |
| **Monospace** *(System Mono)* | `400`, `700` | `0.05em` | Pass codes (`PASS #...`), locations, timestamps, technical metadata |

### Type Scale Guidelines (Web & Mobile)

- **Hero `h1` (Markazi Text):** `36px–48px` (`text-4xl lg:text-5xl`), `font-medium`, tight leading (`1.15`).
- **Eyebrow (Markazi Text):** `20px–27px` (`text-xl` to `1.7rem`), `text-zinc-400`.
- **Section `h2` (Righteous):** `22px–24px` (`text-2xl`), `font-normal` (Righteous only has 400 weight—never apply synthetic bold).
- **Body / Descriptions (Figtree):** `14px–16px` (`text-sm` to `text-base`), `text-zinc-400` or `#e2e8f0`.
- **Form Controls (Figtree):** Minimum `16px` (`max(1rem, 1em)`) to prevent iOS Safari auto-zoom on focus.
- **Micro-badges (Exo 2):** `10px–11px`, `font-bold`, `uppercase`, `tracking-wider`.
- **Metadata / Codes (Mono):** `11px–12px` (`text-xs`), `text-zinc-400` / `text-zinc-500`.

---

## 4. Brand Assets, Photography & Iconography

### 4.1 Logos (`frontend/public/`)
- **Primary Wordmark:** `/dg-com-br.png` (and `/dg-com-br.svg`)
  - Navbar height: `28px` mobile (`h-7`), `36px` tablet (`sm:h-9`), `44px` desktop (`md:h-11`).
  - Modal / Footer height: `40px–48px` (`h-10` to `h-12`).
- **App Icon / Rounded Emblem:** `/dg-logo-rounded-white.png` (dark surfaces) and `/dg-logo-rounded-black.png` (light surfaces).
- **Payment Trust Marks:** `/pagarme-logo.svg`, `/stripe-logo.png`, `/infinitepay-logo.svg` (`28px–40px` height, `object-contain`).

### 4.2 Visual Motifs
- **Rotational Globe:** Circular (`88px–120px`), `bg-zinc-950`, `1px solid` `zinc-800/80`, grayscale high-contrast Earth texture (`brightness(2.1) contrast(1.2) grayscale(1)`), `19s linear infinite` horizontal spin, and inset spherical vignette shadow.
- **Editorial Photography:** High-contrast automotive/gate-scanning photography (`/dg-photo-scanning.png`) paired edge-to-edge with dark `#0f1117` panels.

### 4.3 Iconography
- **Library:** `lucide-react` (or equivalent thin-stroke vector set on mobile, `1.5px–2px` stroke width).
- **Sizes:** `14px` (`w-3.5 h-3.5`) in compact buttons/badges, `16px` (`w-4 h-4`) in nav/cards, `20px` (`w-5 h-5`) in modal headers.
- **Color:** `zinc-400` (`#a1a1aa`) default, `#ffffff` when active or hovered.

---

## 5. Layout, Spacing, Radii & Elevation

### 5.1 Layout & Grid
- **Max Content Width:** `max-w-6xl` (`1152px`) for content pages; `max-w-7xl` (`1280px`) for the top navbar.
- **Horizontal Padding:** `16px` mobile (`px-4`), `32px` tablet/desktop (`sm:px-8`).
- **Split Workspace Pattern:** Used in `CreateEventFlow` and `ClientCheckout` (`12-column` grid: `7 cols` `.dg-parede-queimada` form workspace + `5 cols` sticky summary/preview).

### 5.2 Border Radii
- `4px` (`rounded`): Compact nav links, language selector wrapper, `.dg-select`
- `6px` (`rounded-md`): Editorial CTA links, currency toggle group
- `8px` (`rounded-lg`): Secondary card action buttons (`Instagram`, `Comprar`)
- `12px` (`rounded-xl`): Inner metadata tiles, tier/payment option cards, form inputs
- `16px` (`rounded-2xl`): Main sections, workspace containers, modals
- `9999px` (`rounded-full`): Status badges, radio indicators, modal close buttons, globe

### 5.3 Shadows & Backdrops
- **Card Glow:** `0 8px 32px rgba(0, 0, 0, 0.6)`
- **Dropdown Picker:** `0 18px 40px rgba(0, 0, 0, 0.75)`
- **Modal Backdrop:** `rgba(5, 6, 8, 0.82)`–`rgba(0, 0, 0, 0.90)` with `8px–12px` backdrop blur.

---

## 6. Core UI Component Patterns

1. **Primary / Active Pill Button (Monochrome):**
   - `bg-[#15171e] hover:bg-[#1b1e28] text-white border border-white/30 hover:border-white/50 rounded px-5 py-2 text-xs font-bold`
2. **Inverted High-Emphasis Action (Selected Toggle / Primary Checkout):**
   - `bg-white text-[#08090b] font-bold` (used for active currency/segment pills and selected radio check circles).
3. **Editorial Underlined CTA:**
   - `font-markazi text-xl text-white underline underline-offset-4 decoration-zinc-700 border-2 border-[#1e222e] hover:border-white/40 rounded-md px-5 py-2 bg-gradient-to-tr from-black to-[#0f1117]`
4. **Form Inputs (`.dg-control`):**
   - Minimum touch target `48px` height (`min-h-[48px]`), `16px` font size, `#0b0d12` background, `#262a36` border, `2px solid #e2e8f0` focus ring with `2px` offset.
   - **Post-Interaction Validation:** Never show red/green validation before the user interacts (`:user-invalid` / `:user-valid`).
5. **Status Badge (`.dg-badge`):**
   - `inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#08090b] border border-[#262a36] text-[11px] font-exo text-zinc-200 font-bold uppercase tracking-wider`
6. **Ticket Pass / Modal:**
   - Top `.dg-parede-queimada` header with centered `/dg-com-br.png` logo, Markazi eyebrow (`• Ingresso Oficial`), Exo 2 status pill, Righteous event title, and monospace `PASS #...` code.
   - Body with `2-column` `#151720` metadata tiles (`#1e222e` border) and a crisp `#ffffff` QR container.

---

## 7. Mobile & Cross-Platform Token Sheet (Copy-Paste Ready)

Use this token object in React Native, Expo, or Flutter theme providers to stay 100% aligned with Digital Garage Web:

```json
{
  "colors": {
    "background": "#08090b",
    "backgroundDeep": "#050608",
    "surface": "#0f1117",
    "surfaceElevated": "#151720",
    "surfaceInput": "#0b0d12",
    "paredeGradient": ["#101219", "#0b0c11", "#08090b"],
    "heroGradient": ["#0d0e14", "#08090b"],
    "border": "#1e222e",
    "borderStrong": "#262a36",
    "borderActive": "rgba(255, 255, 255, 0.60)",
    "textPrimary": "#ffffff",
    "textBody": "#e2e8f0",
    "textMuted": "#a1a1aa",
    "textDim": "#71717a",
    "error": "#ef4444",
    "success": "#10b981"
  },
  "typography": {
    "editorial": "MarkaziText-Medium",
    "display": "Righteous-Regular",
    "sans": "Figtree",
    "badge": "Exo2-Bold",
    "mono": "monospace"
  },
  "radii": {
    "xs": 4,
    "sm": 6,
    "md": 8,
    "lg": 12,
    "xl": 16,
    "full": 9999
  },
  "spacing": {
    "screenPadding": 16,
    "cardPadding": 20,
    "sectionGap": 24,
    "minTouchTarget": 48
  }
}
```
