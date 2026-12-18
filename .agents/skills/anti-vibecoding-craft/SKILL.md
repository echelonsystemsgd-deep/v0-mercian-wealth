---
name: anti-vibecoding-craft
description: Domain-native Anti-Vibecoding Audit, Design Contract, and Site-Wide Refactor protocol for turning AI-generated prototypes into authentic, conversion-ready websites and mobile-first web apps across luxury retail, UK B2B services, consumer subscriptions, and SaaS/PWA builds.
---

# Anti-Vibecoding Craft & Domain-Native Refactor Protocol

Use this skill whenever auditing, polishing, or refactoring a client prototype or production website to eliminate every trace of "AI-generated / developer-template / vibecoded" feel while preserving working backend architecture and authentic brand equity.

Work strictly in **4 phases**: `Audit → Design Contract (Approval Gate) → Site-Wide Refactor → Hard Verification`.

---

## Guardrails Before Touching Any Code

1. **Define Protected Scope First:**
   - Explicitly list what MUST NOT be broken: `/admin`, `/client`, `/api`, auth/RLS, Supabase SSR/CMS bindings, live payment/booking webhooks, and intentional brand signature elements (e.g. a bespoke 3D particle core on a software studio site, or an established heritage palette).
   - Never replace dynamic CMS/database queries with hardcoded static strings.
2. **Match Aesthetics to the Niche (Never One-Size-Fits-All):**
   - **Software / AI Studio / Custom OS** (*Mercian Wealth*, *UK Accountancy OS*): Obsidian surfaces, restrained precision typography, interactive calculators/simulators, and optimized WebGL fit — *still* purge decorative fake `FPS` HUDs, overlapping mobile pills, and `<Sparkles />` clichés.
   - **Luxury / Heritage Fine Jewellery** (*Niraj Jewellers*, *Amaan Jewellers*, *VEYRA 3D*): Ivory or midnight-navy editorial surfaces, champagne/antique gold accents, sharp `0px` architectural geometry, serif display + tracked uppercase sans (**0 `font-mono`**), real atelier/product photography, and a sticky mobile `Call / WhatsApp / Directions` dock.
   - **Consumer Subscriptions & UK Retail** (*ChitramTV UK*): High-clarity above-the-fold product visuals, explicit GBP tariffs, domain-native interactive proof widgets (e.g., time-zone catch-up, multi-device toggles), and `>=16px` mobile inputs (`text-base sm:text-sm`).
   - **Mobile-First Web Apps & PWAs** (*Bhullar Coach*): Single-source-of-truth state stores (zero KPI vs list desync), `100dvh` flex-shell chat/editors, `pb-[calc(104px+env(safe-area-inset-bottom))]` floating bottom-bar clearance, explicit Reorder mode with unambiguous `"Save order"` exit, horizontal swipe between tabs/days, and drag-down-to-dismiss bottom sheets.

---

## Phase 1: Anti-Vibecoding Forensic Audit

Inspect layouts, components, copy, media, metadata, and real `1440×900` + `390×844` renders for 5 categories:

1. **Developer-Dashboard & SaaS-Template Clutter:**
   - Gratuitous `font-mono` on consumer prices, gram weights, buttons, or form fields.
   - Bracketed counters (`[ 01 / ... ]`, `FRAME [ 01 / 72 ]`), decorative `FPS`/clock overlays, or SaaS jargon (`Vault`, `Inspect Piece`, `SERIES`, `PROOF ARCHITECTURE`).
   - Scattered `"To confirm"` amber prototype badges polluting customer-facing cards.
2. **AI-Slop Visual & Copywriting Tells:**
   - `<Sparkles />`, `<Zap />`, or decorative icons stuffed into section eyebrows and headings.
   - Em dashes (`—`) and contrast cliché formulas (`"Solid Gold. Zero Compromise."`, `"elevate your..."`, `"seamless fusion"`).
   - Fake review pills (`Google Verified Client`, `HELPFUL`) or placeholder 1-line review strips with zero authentic social proof.
   - Mixed UK/US localization (`JEWELLERY` + `jewelry` + `$440 USD` alongside `British Standard 925`).
3. **Inconsistent Design Language:**
   - Mixed corner radii (`rounded-2xl` next to sharp `0px` grids), drifting headers/footers, orphan filter pills, or awkward `col-span-2` grid stretches on odd category counts.
4. **Media Integrity & Fake/Broken 3D:**
   - Labelling a 2D `<img>` with CSS sheen an `"Interactive 3D Showcase"`, OR shipping a WebGL `<canvas>` that renders blank with no studio-photo fallback.
   - Raw phone/social images with baked-in price/weight text (`0.6g/£110`) contradicting live card text (`1.0g / £155`).
   - Duplicate imagery reused across unrelated items (`rings` on Unboxing cards, `dumbbells` on Whey Isolate), or empty `"Guide price"` footers on photo-less cards.
5. **Conversion, Technical & Mobile Ergonomics (`390×844`):**
   - Dead `"Preview Enquiry Form"` stubs (`"no data was sent to a server"`) or forced WhatsApp-only exits with no on-site enquiry/viewing option.
   - `<16px` (`text-sm`/`text-xs`) mobile form inputs causing iOS Safari auto-zoom.
   - `<44px` mobile touch targets (footer links, inline phone links, `6px` range sliders, `8–10px` dots).
   - iOS Safari/PWA horizontal carousel zoom-out leaks (missing `overflow-x: clip`), floating bottom nav clipping bottom cards, top toasts overlapping buttons/sheets, crushed `Clie...` headers, missing modal scroll-lock, CSP blocking Google Fonts, or multiple `<h1>`s inside carousels.

---

## Phase 2: Domain-Native Design Contract (Approval Checkpoint)

Before editing code, output a short contract defining:
- **Typography:** Exact display, body, and eyebrow styles (confirming whether `font-mono` is completely banned or strictly restricted to tabular/code surfaces).
- **Geometry & Surfaces:** One coherent corner radius (`0px` sharp vs `8px/12px` refined), border weight, and elevation system enforced across every route, drawer, and modal.
- **Hero & Proof Restraint:** Clear 5-second value proposition, at most 2 decisive CTAs, and real visuals/interactive proof replacing synthetic fluff.
- **Media & Conversion Plan:** Exact plan to resolve watermarked/duplicate/missing media and wire real on-site intake alongside instant WhatsApp/Call channels.

*(Pause for user approval when running on large multi-route projects; proceed directly if the user requested full autonomous execution.)*

---

## Phase 3: Site-Wide Refactor Execution

Apply the contract systematically across all public routes, modals, drawers, nav, footer, and metadata:
- Purge all flagged developer clutter, `<Sparkles />` eyebrows, fake 3D claims, em-dash clichés (scoped strictly to marketing copy — do not break empty table cell dashes or code), and mixed localization.
- Reconcile every media/catalog mismatch (Single Source of Truth per item), remove empty `"Guide price"` footers (`Price on Enquiry`), fix orphan filter rows and stretched grids, and self-host fonts (`.woff2`) so strict CSP never falls back to system fonts.
- Wire real on-site enquiry/appointment handlers (with optional prefilled WhatsApp handoff) and consolidate any unconfirmed prototype items into a single subtle, dismissible preview bar.
- Enforce mobile ergonomics: `text-base sm:text-sm` (`>=16px`) on every input/select/textarea, `min-h-[44px]` on every interactive link/button/slider wrapper, `overflow-x: clip`, `pb-[calc(104px+env(safe-area-inset-bottom))]` above sticky bars, `h-[100dvh]` flex shells on chat/editors, and `body` scroll-lock on open modals/drawers.
- Ensure complete brand metadata, favicons (`apple-touch-icon`, manifest icons), and a real branded `1200×630` OpenGraph preview image.

---

## Phase 4: Hard Verification Gate (Zero Exceptions)

Never mark done until ALL 4 gates pass:
1. **Cleanliness Greps (Scoped to Customer UI & Marketing Copy):**
   - `0` unintended `font-mono`, `0` `[ 01 /` bracketed counters, `0` `<Sparkles` eyebrow icons, `0` `"Preview Enquiry"` / fake `"Interactive 3D"` strings, `0` em-dash clichés in marketing copy, `0` `<16px` mobile form inputs.
2. **Type Check & Production Build:**
   - `npx tsc --noEmit` and `npm run build` exit with **0 errors** across all routes.
3. **Desktop (`1440×900`) & Mobile (`390×844`) Visual QA:**
   - `scrollWidth <= innerWidth` (`0px` horizontal overflow), `0` console/CSP/network errors, `>=44px` touch targets, crisp non-stretched media with `0` watermark contradictions, locked modal scroll, and working form/booking submission.
4. **Structured Final Summary:**
   - Report changes grouped by **Removed**, **Unified**, **Fixed (Media & Conversion)**, and **Verified**.


## Zero-WebGL "Complete Silhouette" Editorial Cinema Pattern (2026–2027 Standard)
When designing luxury flagship homepages (wealth, bespoke software, luxury retail, advisory):
1. **Zero WebGL Particle Snow:** Replace heavy Three.js background canvases (`0` `<canvas>` elements) with bespoke, overhead-spotlight obsidian studio WebP plates (`< 65 KB`, `1920×1080`, pure `#04060A` negative space on the left for editorial typography).
2. **Calm Editorial Typography:** Use regular-weight (`font-normal`) Title-Case serif (`Cormorant Garamond`) with a single champagne-gold italic accent (`#D4AF37`), paired with `1px` architectural hairlines and `10px–11px` uppercase monospace section indices (`01 · THE HOUSE` through `07 · PRIVATE COMMISSION`). Never use chunky bold ALL-CAPS headlines or SaaS pill badges.
3. **Pinned Scroll-Scrubbed Exploded Stage:** On desktop (`lg+`), use a `220vh` sticky stage driven by Framer Motion `useScroll`/`useTransform` to smoothly separate isometric architectural plates vertically with an interactive cursor spotlight loupe; on mobile (`< lg`), render a clean `44px+` tap-to-inspect layer switcher.
4. **Hairline Cadence Over Boxed Cards:** Present narrative contrast (`Off-The-Rack` vs `Bespoke`), operational divisions, and engagement steps using `divide-y divide-white/[0.08]` hairline grids instead of generic boxed cards.
5. **Interactive 3D Arc Stage + Precision Ruler Dial:** Reserve dimensional interaction for real portfolio proof (`ArcPortfolioStage`), keeping every screen `0px` horizontal overflow and verified in real headless Chrome at `1440×900` and `390×844`.


## Real-Time 3D WebGL Architectural City Flythrough Standard (Quai / Mercian 2027 Pattern)
When building flagship 3D WebGL showcase sites (bespoke software, AI infrastructure, architectural wealth platforms):
1. **GPU-Instanced 3D World (`Three.js` `InstancedMesh`):** Render 150+ procedural architectural towers, razor-fine gold edge seams (`0.055`), warm horizontal window bands, and animated fiber-optic laser data beams in 4–5 GPU draw calls for locked 60fps across desktop and mobile (`devicePixelRatio` capped at `1.75` desktop / `1.25` mobile).
2. **1-to-1 Section-Synced `CatmullRomCurve3` Camera Rail:** Map camera waypoints directly to the exact scroll percentages of each section (`0%` Hero Core → `16%` Skyline Entrance → `32%` Laser Data Canyon → `48%` Dual Orbital Engine Plaza → `65%` Elevated Panorama Showroom → `81%–100%` Towering Gold Spire Ascent) with smooth `0.11` damping and subtle cursor parallax.
3. **Transparent-Over-3D Editorial Overlays:** Keep section backgrounds transparent so the 3D world shines live behind and beside typography, using localized obsidian glass scrims (`bg-[#040308]/68 backdrop-blur-md`) with generous right-edge clearance (`lg:pr-32`) for the vertical chapter HUD rail.
4. **Split-Screen Live Showroom:** Pair a high-contrast dark left spec/selector panel (`44px+` touch buttons) with a dramatic right preview plate and interactive live modal over the elevated 3D skyline.
5. **Mandatory WebGL Visual Verification:** Always launch real Chrome with WebGL active and visually inspect every scroll waypoint on Desktop (`1440×900`) and Mobile (`390×844`) before committing.
