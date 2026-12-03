# MERCIAN WEALTH — FRONTEND REDESIGN, EDITORIAL COMPOSITION, REAL PORTFOLIO MODALS & LIVE CMS PLAN (v2.1)

**Document Version:** 2.1.0 (Master Source of Truth — supersedes v2.0)  
**Target Domain:** `mercianwealth.com`  
**Brand Palette:** Obsidian Black (`#030206`), Midnight Purple (`#0a0614`), Royal Navy (`#0a1020`), Soft Amethyst (`#b794f6`), Rich Violet (`#7c3aed`), Champagne Gold (`#d4af37`)  
**Official Emblem:** `/NewLogo.png` only  
**Commercial Scope Policy:** Cerbo-inspired discovery-led phased quoting paired with transparent **Full Capabilities & Indicative Engagement Scope Bands (`£500–£1,500`, `£1,500–£5,000`, `£5,000+`)** on `/services#scopes` (`/pricing` redirects cleanly to `/services#scopes`). Indicative £ ranges are toggleable ON/OFF from `/admin/pricing`.

---

## 1. Completed v2.0 Baseline (Shipped in `1910869`)
- Stripped all legacy template clutter (`StickyCTAButton`, `ScrollToTop`, `Watermark`, `TabRetention`, global floating green `WhatsAppButton`) from `app/layout.tsx`.
- Purged all fictional business names (*Vance & Partners*, *Thornton Building*, *Aurelia Clinic*, *Vanguard*, *Raw Accounting*, *Goringe*, *Mayfair Atelier*) and mismatched stock screenshots.
- Replaced AI buzzwords (*Sovereign Portal Gateway*, *Direct Engineering Dispatch*, *Operational Dividend*) with calm, restrained UK studio copy.
- Verified Desktop (`1440×900`, `60 FPS`) and Mobile (`390×844`, `40 FPS`, zero overflow) framing with zero Hero H1-on-MW-Crest collision.
- Preserved verified Google Business Profile link (`https://share.google/nrwvFRnDwIeWKR5mi`) with zero fabricated reviews.

---

## 2. v2.1 Upgrade: Real 4-Build Showcase & Interactive `ProjectShowcaseModal`

### 2.1 The 4 Real Mercian Wealth Live Builds (Seeded & Managed via Supabase `portfolio_items`)
Both **Homepage SEC 06** (crisp `2×2` architectural grid over the facing Stage 6 Double Orbital Portal) and **`/portfolio` (`/work`)** pull live from Supabase `portfolio_items` (hydrated on SSR with instant typed fallbacks):

| # | Project Title | Live Production URL | Category | Verified HTTP Framing Headers | Default `embed_mode` |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **01** | **UK Accountancy OS** | `https://uk-accountancy-os-prototype.vercel.app/` | Custom Software | `XFO: SAMEORIGIN`, `CSP: frame-ancestors 'self'` | `interactive_showcase` |
| **02** | **VEYRA 3D Jewellery** | `https://veyra-premium-3-d-jewellery-e-comme.vercel.app/` | 3D & E-Commerce | Open (no `XFO`/`CSP` block) | `live_iframe` |
| **03** | **Niraj Jewellers** | `https://www.niraj-jewellers.co.uk/` | Luxury Storefronts | `XFO: DENY`, `CSP: frame-ancestors 'none'` | `interactive_showcase` |
| **04** | **ChitramTV UK** | `https://www.chitramtvstreaming.co.uk/` | Streaming & Subscriptions | `XFO: SAMEORIGIN` | `interactive_showcase` |

### 2.2 Real Preview Captures (Zero Generic Mockups)
- Capture genuine high-resolution Desktop (`1440×900`) and Mobile (`390×844`) screenshots of all 4 live sites into `public/work/` (`uk-accountancy-os`, `veyra-3d`, `niraj-jewellers`, `chitramtv`).
- Admin can replace any Desktop or Mobile cover image anytime via `/admin/portfolio` upload (Supabase Storage `portfolio` bucket).

### 2.3 Hybrid `ProjectShowcaseModal` Architecture (Zero Broken Grey Iframe Errors)
Clicking any work card on `/` (SEC 06) or `/portfolio` opens a sharp dark-luxury modal (`#05030b`, `1px` champagne-gold hairline border, Lenis scroll lock while open, `Esc` & backdrop dismiss, mobile bottom-sheet ergonomics):
- **Header Bar:** Project index (`[ 01 ]`), project title, category pill, **Desktop / Mobile viewport toggle**, **`Open Live Site ↗`** button, and close (`×`).
- **Interactive Viewport Stage (Controlled by `embed_mode` per project in `/admin/portfolio`):**
  - **`live_iframe` (Active immediately for VEYRA 3D Jewellery):** Embeds the real interactive live app directly inside the modal with Desktop (`100%`) / Mobile (`390px`) frame toggle, shimmer loader, and direct fullscreen launch button.
  - **`interactive_showcase` (Active immediately for UK Accountancy OS, Niraj Jewellers, ChitramTV UK):** Prevents Chrome/Safari `"Refused to connect"` errors caused by `X-Frame-Options: DENY/SAMEORIGIN`. Renders an interactive Desktop / Mobile framed preview using the real live site captures with a prominent **`Launch Live Site ↗`** CTA so visitors open the full native app in one click.
  - **Future-Proof Switch:** Whenever `frame-ancestors 'self' https://mercianwealth.com` is added to the other 3 repos, flipping `embed_mode` to `live_iframe` in `/admin/portfolio` activates live embedding immediately with zero code changes on `mercianwealth.com`.
- **Project Brief Panel:** Full scope summary, deliverables/highlights list, tech/capability tags, **`Open Live Site ↗`**, and **`Build Something Similar →`** (`/book?project=<slug>`).

---

## 3. v2.1 Upgrade: Full Capabilities & Indicative Engagement Scope Bands (`/services#scopes`)

Combining Cerbo Solutions' discovery-led authority with transparent scope qualification (100% editable in `/admin/pricing`):
- **Headline & Framing:** *"Scoped Around Your Business. Quoted in Clear Phases."* — explicitly explains that final quotes are tailored after discovery, alongside 3 indicative engagement bands showing **everything Mercian Wealth can build for a business**:
  1. **Scope 01 · `£500 – £1,500` — Focused Launch & High-ROI Automation**
     - Conversion landing page or sharp local business website, 45-second enquiry triage (web / email / WhatsApp), automated quote follow-up flow, Google Review capture workflow, or single-workflow CRM/calendar/invoicing automation.
     - *Typical delivery: 1–2 weeks · 100% client-owned code.*
  2. **Scope 02 · `£1,500 – £5,000` — Full Platform, Storefront or Interactive 3D Build**
     - Multi-page flagship storefront (**Niraj Jewellers**), interactive 3D WebGL product studio (**VEYRA 3D Jewellery**), subscription & payment platform (**ChitramTV UK**), interactive project/cost estimators, client milestone portals, and multi-stage sales & operations automation.
     - *Typical delivery: 2–5 weeks · Phased milestone delivery.*
  3. **Scope 03 · `£5,000+` — Bespoke Business Operating System & AI Infrastructure**
     - Full custom internal software / Practice OS (**UK Accountancy OS**), bespoke CRM/ERP + double-entry ledger & compliance workflows, private AI assistants connected to internal documents with human review, multi-team dashboards, and executive live KPI hubs replacing 6+ SaaS tools.
     - *Typical delivery: 4–10+ weeks · Architecture roadmap & phased rollout.*
- **Route Behaviour:** `/pricing` redirects cleanly to `/services#scopes` so prospects land straight on the full capabilities & engagement scope guide.
- **Admin Visibility Toggle:** `/admin/pricing` exposes `show_indicative_ranges` (`true` by default) to switch cleanly between displaying `£500–£1,500 / £1,500–£5,000 / £5,000+` or pure Cerbo-style *"Custom Phased Quote"* labels.

---

## 4. v2.1 Upgrade: Full SSR CMS Wiring (Zero Hardcoded Disconnects)

Every editable public block hydrates **server-side (SSR)** from `lib/cms.ts` (reading Supabase `website_content`, `portfolio_items`, and `testimonials` with safe typed fallbacks):
- **Homepage (`app/page.tsx`):**
  - `Hero` (`website_content.hero_v2`: eyebrow, 3 explicit H1 lines, subtitle, primary/secondary CTA labels & links)
  - `SEC 02–05` (`website_content.pillars_v2`: Approach, Websites & Experiences, Automation, Intelligence & AI — titles, copy, 4 tags each)
  - `SEC 06` (`portfolio_items`: featured real builds + modal showcase)
  - `SEC 07` (`website_content.method_v2`: section header + 4 phases: Listen, Plan, Build, After Launch)
  - Optional **Verified Client Reviews Band** (`testimonials` + `website_content.reviews_settings.show_on_homepage`): stays completely hidden when `0` published reviews exist (zero fabrication); renders cleanly the moment real client/Google reviews are published in `/admin/testimonials`.
  - `SEC 08` (`website_content.closing_cta_v2`: headline, subtitle, CTA buttons)
  - `Footer` (`website_content.footer_v2`: email, phone, UK region, Google Business Profile URL, copyright)
- **Subpages:**
  - `/portfolio` reads live from `portfolio_items`
  - `/services` reads live Scope Bands + Cost & Time Estimator presets + FAQs from `website_content`
  - `/about` reads live Method Phases + FAQs from `website_content`
  - `/contact` reads live email, phone, region, and Google Business Profile link from `website_content.footer_v2`

---

## 5. Verification & Single-Push Vercel Deployment Discipline
Because Vercel deployment storage is limited, **NO `git commit` or `git push` may occur until:**
1. Real Desktop (`1440×900`) and Mobile (`390×844`) captures for all 4 live builds are verified.
2. Clicking each of the 4 cards on `/` (SEC 06) and `/portfolio` opens `ProjectShowcaseModal` cleanly (VEYRA live iframe + 3 crisp interactive showcases + live external links + Desktop/Mobile switcher, zero broken grey iframes).
3. All 4 Marketing Manager admin pages (`/admin/portfolio`, `/admin/content`, `/admin/pricing`, `/admin/testimonials`) save via server-side API routes, trigger instant `revalidatePath`, and reflect live on public pages.
4. All 8 operational admin modules (**Dashboard, Message Desk, Notifications, Leads, Bookings, Quotes & Invoices, Projects, Client Directory**) remain **100% untouched** (`git diff` verified).
5. `node scripts/verify_metadata.mjs` passes `37/37` and `npm run build` compiles with `0` errors.
