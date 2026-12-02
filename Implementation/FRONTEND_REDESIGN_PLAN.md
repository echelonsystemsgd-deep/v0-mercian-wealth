# MERCIAN WEALTH — FRONTEND REDESIGN, EDITORIAL COMPOSITION & PROOF INTEGRITY PLAN (v2.0)

**Document Version:** 2.0.0 (Master Source of Truth)  
**Target Domain:** `mercianwealth.com`  
**Brand Palette:** Obsidian Black (`#030206`), Midnight Purple (`#0a0614`), Royal Navy (`#0a1020`), Soft Amethyst (`#b794f6`), Rich Violet (`#7c3aed`), Champagne Gold (`#d4af37`)  
**Official Emblem:** `/NewLogo.png` only  
**Pricing Rule:** Zero public pricing numbers anywhere on the site (`/pricing` redirects cleanly to `/book`).

---

## 1. De-Vibecoding Audit: What Must Be Removed Immediately

### 1.1 Strip Global Template Clutter (`app/layout.tsx`)
Remove every legacy widget currently floating on top of the site and colliding with the HUD:
- Remove `<StickyCTAButton />`
- Remove `<ScrollToTop />`
- Remove `<Watermark position="center" opacity={0.15} />`
- Remove `<TabRetention />` (gimmicky tab-title hijacking)
- Remove global floating green `<WhatsAppButton />` from public cinematic pages (keep direct phone/email/WhatsApp links tastefully inside `/contact` and `/book` only).

### 1.2 Enforce Strict Proof Integrity & Zero Named Businesses
Per `docs/IMPLEMENTATION_PLAN.md` Section 2, **NO fictional or named businesses may appear anywhere on the site**, and every preview image must match its card 100%:
- **Purge immediately:** *Vance & Partners*, *Thornton Building*, *Aurelia Clinic*, *Vanguard*, *Raw Accounting*, *Goringe*, *Mayfair Atelier*, and mismatched screenshots (e.g. Vanguard header inside a Thornton card; nootropic supplement bottles inside an Aesthetics Clinic card).
- **Replace with Honest, Matching Archetypes & Clearly Labelled Example Builds:**
  1. **UK Accountancy & Tax Practice Platform** — *Illustrative Example Build* (real clean preview of the Mercian Accountancy OS interface).
  2. **Commercial Construction Quote & Booking Engine** — *Illustrative Example Build* (real clean preview of `/preview/demo` with matching generic architectural branding).
  3. **Bespoke Luxury Retail & Private Viewing Storefront** — *Illustrative Example Build* (real clean preview of `/preview/jewellery`).
  - Only confirmed real metrics (e.g., *Artisanal Bakery & Confectionery, London* — `499 hrs saved`, `+£32,400/yr`) may ever be cited as verified production outcomes, strictly anonymised.
- **Google Business Profile (`https://share.google/nrwvFRnDwIeWKR5mi`):** Zero fabricated Google reviews. Keep the verified link in `app/layout.tsx` JSON-LD (`sameAs` + `hasMap`), Footer, and `/contact` (*Read or Leave a Review*). Add `AggregateRating` schema **only** after real public reviews appear on Google.

### 1.3 Calm, Restrained Human Copy (Eliminate AI Buzzwords)
Replace overly wordy AI clichés across all pages with concise, grounded studio prose:
- Replace *"Sovereign Portal Gateway"* → **"Client Portal"**
- Replace *"Direct Engineering Dispatch"* → **"Tell Us About Your Project"**
- Replace *"Operational Dividend"* → **"Measured Impact"**
- Replace *"7-Stage Leak Simulator"* → **"Interactive Cost & Time Estimator"**
- Keep every display headline 4–7 words and every supporting paragraph 1–2 crisp sentences.

---

## 2. Navigation, HUD & Landing Page Composition

### 2.1 Minimal Single-Row Header (`components/navbar.tsx`)
- **Left:** Official `/NewLogo.png` + `MERCIAN WEALTH`
- **Center (4 direct links — zero dropdowns):** `Software` (`/services`), `Work` (`/portfolio`), `About` (`/about`), `Contact` (`/contact`)
- **Right:** `UK`, `Login` (`/login` — or `Account` dropdown when authenticated), chamfered `LET'S TALK ◆` (`/book`)

### 2.2 Viewport HUD (`components/hud/viewport-hud.tsx`)
- Desktop (`md+`): 4 crisp `26×26px` Champagne Gold CSS corner L-brackets inset `14px`, 4 crisp `11×11px` rule-of-thirds `+` CSS crosshairs at `(33.3%, 22%)`, `(66.6%, 22%)`, `(33.3%, 78%)`, `(66.6%, 78%)`, bottom-left `● SEC XX / YY · XXX %`, bottom-right `UK HH:MM:SS · XX FPS`, right-edge centered `22vh` Champagne Gold progress rail.
- Mobile (`< md`): Single-line floating safe-area pill (`SEC XX/YY · XXX% · XX FPS`) with `whitespace-nowrap shrink-0` and `bottom-[max(14px,env(safe-area-inset-bottom))]`.

### 2.3 Pure Editorial Landing Page Rhythm (`/`)
- **Zero dark card boxes** on Hero, Approach, 01 Websites, 02 Automation, and 03 Intelligence — typography floats cleanly over the live 3D WebGL world.
- **Zero Text-on-Sculpture Collisions:** Hero display H1 sits cleanly in the lower-left third (`max-w-[15ch]` / tight 3-line lock on both `1440×900` and `390×844`) while the volumetric MW Crest floats higher in open space above the liquid-obsidian mirror floor.
- **Scroll-Choreographed Masked Line Reveals:** Headlines enter and exit cleanly via `.cerbo-line > .cerbo-line__in` overflow masks synchronized with Lenis smooth scroll (`html.lenis { height: auto; }`).
- **Only 3 Contained Surfaces on `/`:**
  1. Minimal blurred capability pills in Sections 03, 04, 05 (balanced `2×2` grid on mobile).
  2. 3 perspective-tilted showcase cards in Section 06 (*Selected Work*) with matching honest previews over the facing Double Orbital Portal.
  3. 4 frosted dark-glass phase cards (`PHASE 01–04`) with top Champagne Gold hairlines in Section 07 (*Method*) below the downward-pitched Architectural Grid.

---

## 3. Subpage Architecture (Fast, Clean, Cohesive — Zero Heavy GPU Canvas)

Editorial subpages use pure obsidian `#030206` with subtle Midnight Purple radial ambience (`canvas: 0`), persistent Navbar + dynamic Viewport HUD (`SEC 01/XX`) + Footer:
- **`/services` (`SEC 01/09`–`09/09`):** Software & Systems overview, interactive Cost & Time Estimator, *Instead Of vs. Tailor-Made* comparison, 4 UK sector tabs, 3-step rollout, direct ownership, interactive FAQs, closing CTA.
- **`/portfolio` (`SEC 01/04`–`04/04`):** Filterable *Illustrative Example Builds* + *Core Production Systems* (`SYSTEM 01–04`) with honest matching visuals and zero invented client names.
- **`/about` (`SEC 01/06`–`06/06`):** *One Director, Zero Hand-Offs*, Two Disciplines, Time/Quality/Cost/Ownership commitments, 4-Phase Method, interactive FAQs.
- **`/contact` (`SEC 01/01`):** 2-column correspondence & briefing form wired to `/api/forms/submit`, plus direct email, telephone, Berkshire/UK hub, and verified Google Business Profile link.
- **`/privacy` (`SEC 01/01`):** Single-column UK GDPR notice.
- **`/login` (`hud: 0`, `canvas: 1`):** Dedicated minimal portal over a lightweight gold/amethyst Three.js starfield canvas.

---

## 4. Verification & Vercel Deployment Discipline
Because Vercel deployment storage is limited, **NO `git commit` or `git push` may ever occur until:**
1. Every functional flow (`/`, `/services`, `/portfolio`, `/about`, `/contact`, `/book`, `/login`, `/admin`, `/admin/clients`) is verified working locally.
2. Desktop (`1440×900`) and Mobile (`390×844`) screenshots are visually inspected with zero text-on-sculpture collisions, zero mismatched images, zero horizontal overflow, and zero console errors.
3. `npm run build` compiles with 0 errors and `node scripts/verify_metadata.mjs` passes `37/37`.
