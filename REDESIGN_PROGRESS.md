# Cryemic (`cryemic.in`) — MobPie Design System Redesign Progress

> Design reference: `C:\Users\satya\.gemini\antigravity\scratch\mobpie-design\design.md`  
> Layout/CSS reference: `C:\Users\satya\Downloads\mobpie.online-html`  
> IP Policy: Design language, layout architecture, typography, tactile receipt patterns, and motion principles applied to Cryemic's branding. Per user request, the barista mascot stages from `mobpie.online-html` are wired into Hero (`intro.webm` + `shine.webm` + `poster.webp`), Problems (`stressed.mp4` + `stressed.webp`), and Contact (`chill.mp4` + `chill-poster.webp`); the "Why Cryemic" tablet image (`public/mascot/showcase-cryemic.webp`) was re-branded to display the Cryemic Café OS logo. Remember to confirm/replace mascot media rights before public launch.

## Design Tokens Adopted
- Primary Canvas: `#FFFFFF` (`--bg`)
- Soft Surface Wash: `#EEF7E7` (`--wash`)
- Viewer / Dark Surface: `#0D140B` (`--viewer`)
- Primary Ink: `#0F1A0C` (`--ink`)
- Secondary Ink: `#3B4836` (`--ink-soft`)
- Brand Fill: `#45C800` (`--brand`)
- Brand Text (AA): `#2B9A00` (`--brand-text`)
- Brand Deep: `#167A00` (`--brand-deep`)
- Hairline Rule: `#0F1A0C24` (`--rule`)
- Display Type: `Bricolage Grotesque` (variable `wght` 200–800, `wdth` 75–100, `opsz` 12–96), condensed `font-stretch: 88%`, `tabular-nums`
- Regulatory Exception: Indian FSSAI Veg (`#2F7A4F`) / Non-Veg (`#B3261E`) marks remain unchanged.

---

## Phases

### Phase 1: Design Foundation & Landing Page
- Status: **Completed**
- Scope:
  - `app/globals.css` — MobPie 3-tier tokens, Tailwind v4 `@theme` mapping, condensed display helpers, serrated receipt tear-off edge, process rail progression, reduced-motion safeguards.
  - `app/layout.tsx` — Enable variable `wdth` + `opsz` axes on `Bricolage_Grotesque`, update `themeColor` & base canvas classes.
  - `components/ui/cryemic-logo.tsx` — Cryemic C-bean SVG tile recolored to lime/ink.
  - `components/ui/button.tsx`, `card.tsx`, `badge.tsx`, `input.tsx` — Pill buttons with ink hover invert, crisp hairline cards, AA-accessible badges, clean inputs.
  - `app/page.tsx` & `features/marketing/components/landing/*` — Full landing page redesign (Header, Hero, Asymmetric Sticky Problems `01`–`04`, Scroll-Driven Process Rail, Alternating Product Tour, Interactive Demos Hub, Push vs WhatsApp Comparison, 3-column Proof Stage, `#0d140b` Lightbox Gallery, Interactive Thermal Receipt Pricing Card, Founder Honesty Note, FAQ, Rounded `--wash` Contact Panel, 4-column Footer with Ask AI tiles).
  - `test/redesign-phase1.test.ts` — Automated checks for tokens, routes, schemas, and zero MobPie leaks.
- Verification:
  - `npx tsx test/redesign-phase1.test.ts` — PASSED
  - `pnpm test` (all 26 suites) — PASSED
  - `npx tsc --noEmit` — PASSED (0 errors)
  - `pnpm build` — PASSED (75/75 static pages generated)
  - Playwright real browser check (Chrome/Edge, `1440×900` & `390×844`) — PASSED (`overflowDesktop: 0`, `overflowMobile: 0`, `errors: []`, receipt toggle & lightbox verified visually).
  - Refreshed all 9 retina (2x) marketing screenshots as cache-busted `public/marketing/screen-*-v2.webp` files (6-step `#tour`, 9-card 3×3 `#gallery` including restored `owner-reports`, relative KDS timestamps) using the redesigned UI and live demo café session (`aarambh`, with credentials passed strictly via env vars and never committed).

### Phase 2: Restaurant Dashboard
- Status: **Completed**
- Scope:
  - `features/dashboard/components/dashboard-shell.tsx` — Rebuilt sidebar & header with `CryemicLogo`, crisp hairline white chrome, `--wash` active pills with `#45c800` indicator dot, rounded mobile drawer & safe-area bottom nav (keeping all `test/dashboard-mobile.test.ts` selectors intact).
  - Re-themed all 18 dashboard component files to the white / `#0f1a0c` / `#3b4836` / `#eef7e7` / `#d7e3d0` / `#167a00` palette (`live-orders-board.tsx`, `pos-terminal.tsx`, `billing-view.tsx`, `receipt-modal.tsx`, `upi-qr-modal.tsx`, `inventory-manager.tsx`, `reports-dashboard.tsx`, `floor-view.tsx`, `tables-manager.tsx`, `qr-modal.tsx`, `printable-a4-sheet.tsx`, `table-card-preview.tsx`, `table-form-dialog.tsx`, `menu-manager.tsx`, `bulk-price-modal.tsx`, `item-form-dialog.tsx`, `modifier-manager-dialog.tsx`, `subscription-manager.tsx`).
  - `receipt-modal.tsx` — Added tactile serrated thermal tear-off edge (`mp-receipt-edge print:hidden`) and MobPie pill toolbar actions while preserving 80mm `@media print`.
  - `test/redesign-phase2.test.ts` — Automated checks for `CryemicLogo`, zero legacy warm-coffee hex colors across Phase 2 files, print safety, and mobile drawer integrity.
  - Note: Left pre-existing uncommitted diff in `features/marketing/components/marketing-dashboard.tsx` untouched.
- Verification:
  - `npx tsx test/redesign-phase2.test.ts` — PASSED
  - `pnpm test` (all 26 suites including `dashboard-mobile.test.ts`) — PASSED
  - `pnpm build` — PASSED (75/75 static pages generated)
  - Playwright real browser check (`/preview/billing`, `/preview/receipt`, `/preview/settings` at `1280×800` & `390×844`) — PASSED (`overflowDesktop: 0`, `overflowMobile: 0`, `errors: []`). Note: `/preview/receipt` renders `public-receipt-client-view.tsx` which is scheduled for Phase 3.

### Phase 3: Customer-facing Menu & Ordering
- Status: **Completed**
- Scope:
  - Re-themed all customer-facing pages & components to the white / `#0f1a0c` / `#3b4836` / `#eef7e7` / `#d7e3d0` / `#167a00` / `#45c800` palette (`app/[slug]/page.tsx`, `[table]/page.tsx`, `takeaway/page.tsx`, `customer-ordering-view.tsx`, `customer-order-status-view.tsx`, `cart-drawer.tsx`, `modifier-sheet.tsx`, `app/explore/explore-client.tsx`, `app/my-orders/page.tsx`, `app/my-rewards/page.tsx`, `offers-opt-in-view.tsx`, `push-opt-in-banner.tsx`). Verified `features/discovery/components/*` already use semantic tokens.
  - `features/billing/components/public-receipt-client-view.tsx` — Upgraded to tactile thermal receipt (`mp-receipt`, serrated `mp-receipt-edge print:hidden`, CSS `mp-barcode`, electric lime `Print / Save PDF` pill) while preserving browser `@media print`.
  - Preserved Indian FSSAI `FoodMark` badges and `Restaurant` JSON-LD schema.
  - `test/redesign-phase3.test.ts` — Automated checks for zero legacy warm-coffee hexes, thermal receipt edge, print safety, FSSAI marks, and JSON-LD schema.
- Verification:
  - `npx tsx test/redesign-phase3.test.ts` — PASSED
  - `pnpm test` (all 26 suites) — PASSED
  - `pnpm build` — PASSED (75/75 static pages generated)
  - Playwright real browser check (`/preview/receipt`, `/preview/takeaway`, `/my-orders` at `1280×800` & `390×844`) — PASSED (`overflowDesktop: 0`, `overflowMobile: 0`, `errors: []`).

### Phase 4: Super Admin Dashboard
- Status: **Completed**
- Scope:
  - `features/admin/components/admin-shell.tsx` & `admin-nav.tsx` — Rebuilt with `CryemicLogo`, crisp hairline white chrome, pill `⌘K` search trigger, `--wash` active pills with `#45c800` indicator dots, and rounded mobile drawer (keeping `CommandPalette` & `logoutAction` intact).
  - Re-themed all 15 admin component/page files with legacy hexes (`audit-log-view.tsx`, `command-palette.tsx`, `create-restaurant-dialog.tsx`, `extend-trial-dialog.tsx`, `impersonate-dialog.tsx`, `impersonation-banner.tsx`, `metric-card.tsx`, `restaurant-detail-editor.tsx`, `restaurant-table.tsx`, `subscriptions-view.tsx`, `svg-charts.tsx`, `trials-dashboard.tsx`, `app/admin/marketing/page.tsx`, `app/admin/revenue/page.tsx`, `app/admin/stats/page.tsx`).
  - Visually caught & fixed `MetricCard` sparkline/GMV overflow, `DailyOrdersChart` bar color (`#D46B55` → `#45c800` lime), and mobile toolbar wrapping in `app/preview/admin/page.tsx`.
  - `test/redesign-phase4.test.ts` — Automated checks for `CryemicLogo`, `CommandPalette`, `AdminNav` tokens, and zero legacy hexes across `features/admin/components/*` and `app/admin/*`.
- Verification:
  - `npx tsx test/redesign-phase4.test.ts` — PASSED
  - `pnpm test` (all 26 suites including `super-admin-phase5.test.ts`) — PASSED
  - `pnpm build` — PASSED (75/75 static pages generated)
  - Playwright real browser check (`/preview/admin` at `1280×800` & `390×844`) — PASSED (`overflowDesktop: 0`, `overflowMobile: 0`, `errors: []`).

### Phase 5: Remaining Pages & Components
- Status: **Completed**
- Scope:
  - Upgraded `app/login/page.tsx` and `app/signup/page.tsx` with `CryemicLogo`, radial lime hero glow, condensed `Bricolage Grotesque` headers, and rounded card framing.
  - Re-themed all 67 remaining files across `app/`, `features/`, and `components/` (auth, `/pricing`, `/about`, `/contact`, `/features/*`, `/for/*`, `/compare/*`, `/blog/*`, `/tools/*`, `/glossary`, `/cities/*`, `/privacy`, `/terms`, `/refund`, `/settings`, `/preview/*`, `error.tsx`, `not-found.tsx`, `manifest.ts`, `[slug]/manifest.webmanifest`, `breadcrumbs.tsx`, `table-card-canvas.ts`, `qr-generator.ts`, `upi-qr.ts`, `svg-charts.tsx`, etc.).
  - Left pre-existing uncommitted diff in `features/marketing/components/marketing-dashboard.tsx` (and related push-subscription files) untouched.
  - `test/redesign-phase5.test.ts` — Automated whole-platform scan asserting zero legacy warm-coffee hex codes across `app/`, `features/`, and `components/` (excluding `marketing-dashboard.tsx`).
- Verification:
  - All 5 redesign tests (`redesign-phase1..5.test.ts`) — PASSED
  - `pnpm test` (all 26 suites) — PASSED
  - `pnpm build` — PASSED (75/75 static pages generated)
  - Playwright spot-checks (`/login`, `/signup`, `/pricing`, `/tools/gst-calculator`, `/about`) — PASSED (0px overflow, 0 errors).
