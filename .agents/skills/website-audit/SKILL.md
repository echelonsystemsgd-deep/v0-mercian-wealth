---
name: website-audit
description: Use when conducting an exhaustive, full-conscience website audit across Performance & Core Web Vitals (LCP, INP, CLS, TTFB), Accessibility (WCAG 2.2 AA), Technical SEO & Schema.org JSON-LD, Security Defense Headers & Privacy, Mobile Viewport Ergonomics, Conversion Rate Optimization (CRO), and finding all active defects or missing infrastructure hindering website success.
---

# Full-Conscience Website Audit & Practice Intelligence Protocol

A rigorous, two-layer diagnostic framework for auditing professional services (UK accountancy practices) and commercial websites.

> [!IMPORTANT]
> **The Two-Layer Doctrine for Professional Practices**:
> 1. **Layer 1: Observable Site Frictions**: Measured and evidenced on a 390px mobile viewport (overflow, sub-44px tap targets, multi-input forms, missing viewport). Used **only** as supporting proof that we personally inspected their business. Never lead with cosmetic fixes on builder sites, or the practice simply forwards it to their web builder and you lose the lead.
> 2. **Layer 2: Operational Process Gaps the Builder Cannot Fix**: What happens *after* the enquiry (out-of-hours response speed, document chasing before statutory MTD deadlines, onboarding drop-off, retainer pre-qualification). This is where you win the instruction.
> 3. **The Contact Form Baseline**: A contact form with no booking flow is the normal baseline for UK accountants. Never make "no booking flow" the headline friction. Flag only genuine form problems (>= 6 inputs, broken captcha quotas, no phone/WhatsApp alternative, no visible response promise).
> 4. **False-Positive Elimination Rule Engine**:
>    - **CSS-Hidden Honeypots**: Never flag fields with opacity: 0, display: none, or width: 1px; height: 1px as visual bugs. They are anti-bot honeypots invisible to human prospects.
>    - **Controlled SPA Forms**: Never flag inputs lacking HTML name attributes as broken if client-side React/Vue state submits to Supabase/API.
>    - **Subpage vs Homepage Discrepancy**: Never claim a firm has no contact form if their homepage features an active intake form. Always verify both routes.
> 5. **Unobservable Guardrail**: Things that cannot be observed from public pages (auto-replies, response time, staff follow-up) must be labelled `"unknown, validate on call"`, never `"verified"`. Never submit live forms.

---

## Operational Execution:

1. **Execute Headless Evidence Probe (390px Mobile Viewport)**:
   - Run the automated probe:
     ```bash
     node scripts/run_evidence_audit.mjs <url> [--screenshot] [--json]
     ```
   - Measures real layout metrics:
     - Horizontal overflow: `document.documentElement.scrollWidth > window.innerWidth`
     - Tap target sizes (< 44px)
     - Forms inspection (input counts, types, action, visible response promises)
     - Regulators & trust (ICAEW, ACCA, AAT, ICAS, AML supervisor, Companies House number)
     - Content & statutory dates (MTD for Income Tax mentions, Self Assessment crunch)
     - Build fingerprint (WordPress/Elementor, Wix, Squarespace, Webflow, Framer, Lovable, v0)

3. **Perform Deep Multi-Pillar Forensic Analysis**:
   - **Flaw Hunting Playbook**: [flaw-detection-playbook.md](./references/flaw-detection-playbook.md)
     - Audit active defects (broken links, failed form submissions, console exceptions, broken images).
     - Audit omission defects (missing WhatsApp instant channels, missing guarantees, missing social proof, missing FAQs).
   - **Official Specs & Standards**: [official-docs-and-specs.md](./references/official-docs-and-specs.md)
     - Canonical W3C, Google Search Central, web.dev, MDN, OWASP, and Schema.org references.
   - **Pillar 1: Performance & Core Web Vitals**: [performance-and-cwv.md](./references/performance-and-cwv.md)
     - Audit LCP (hero image preloading, `fetchpriority="high"`, AVIF/WebP, render-blocking CSS).
     - Audit INP (long tasks > 50ms, hydration latency, debouncing on inputs).
     - Audit CLS (missing width/height attributes, dynamic ad shifts, font layout shifts).
     - Audit caching headers (`Cache-Control: immutable` on static assets, Brotli compression).
   - **Pillar 2: Accessibility & Inclusivity**: [accessibility-wcag-22.md](./references/accessibility-wcag-22.md)
     - Verify WCAG 2.2 Level AA compliance.
     - Inspect color contrast ratios (4.5:1 body copy, 3:1 UI components).
     - Audit keyboard navigation (visible `:focus-visible` rings, no keyboard traps, skip-link).
     - Validate form input `<label>` associations, ARIA attributes, and image `alt` tags.
   - **Pillar 3: Technical SEO & Schema.org**: [technical-seo-and-schema.md](./references/technical-seo-and-schema.md)
     - Inspect self-referential canonical tags, robots.txt, and sitemap indexability.
     - Review Title tag (50–60 chars) and Meta description (120–155 chars with CTA).
     - Verify Open Graph (1200x630) and Twitter Card tags for social preview rendering.
     - Validate JSON-LD structured data (Product, Offer, FAQPage, Organization, LocalBusiness).
   - **Pillar 4: Security & Privacy Compliance**: [security-and-headers.md](./references/security-and-headers.md)
     - Inspect 6 core defensive headers: HSTS, CSP, X-Content-Type-Options, X-Frame-Options, Referrer-Policy, Permissions-Policy.
     - Audit cookie security flags (`Secure`, `HttpOnly`, `SameSite=Lax`).
     - Check for mixed content warnings and secure form submissions.
   - **Pillar 5: Mobile & Touch Ergonomics**: [mobile-and-ux-ergonomics.md](./references/mobile-and-ux-ergonomics.md)
     - Verify responsive viewport tag without user scalability restrictions.
     - Audit form input font size: enforce `font-size: 16px` on mobile to prevent iOS Safari auto-zoom.
     - Enforce minimum 48x48px touch targets for thumb-zone usability.
     - Diagnose and eliminate horizontal overflow ("side-scrolling") bugs.
     - Check dynamic viewport height (`dvh`) and safe area insets on mobile sticky footers.
   - **Pillar 6: Conversion Rate Optimization (CRO)**: [conversion-and-cro.md](./references/conversion-and-cro.md)
     - Apply the 5-second value proposition test above the fold.
     - Inspect trust architecture: payment guarantees, risk reversals, Trustpilot/review badges.
     - Audit form field count and checkout friction steps.

4. **Classify by Severity & Business Impact**:
   - Categorize all findings using the [audit-methodology.md](./references/audit-methodology.md) matrix:
     - 🔴 **P0 (Critical)**: Immediate blockers, broken checkout/booking flows, security vulnerabilities, 404 routes.
     - 🟠 **P1 (Major)**: Missing primary CTA, Core Web Vitals failures, mobile layout bugs, missing key schema, missing rapid response channel.
     - 🟡 **P2 (Moderate)**: Uncompressed media, missing FAQ objection handlers, suboptimal contrast, missing OG tags.
     - 🟢 **P3 (Minor)**: Code polish, heading hierarchy nuances, minor cache tuning.

5. **Formulate Production-Ready Deliverables**:
   - Provide exact, drop-in code snippets for every single issue.
   - Generate client-ready audit report using [audit_report_template.md](./assets/audit_report_template.md).
   - Formulate a prioritized remediation roadmap.

---

## Directory & Resource Map

```text
website-audit/
├── SKILL.md                          # Master runbook & full-conscience protocol (this file)
├── openai.yaml                       # Codex UI metadata & parameters
├── agents/                           # Agent definitions & interaction protocols
│   ├── openai.yaml                   # Model instructions & trigger configurations
│   └── agent-interaction.md          # 4-phase operational workflow & flaw-hunting persona
├── references/                       # Comprehensive technical manuals & scoring rubrics
│   ├── flaw-detection-playbook.md    # Active defects & commercial barrier detection guide
│   ├── official-docs-and-specs.md    # Authoritative W3C, RFC, Google, and OWASP specs
│   ├── audit-methodology.md          # 8-pillar audit framework, severity matrix, ROI translation
│   ├── performance-and-cwv.md        # LCP, INP, CLS, TTFB, resource budgets, caching
│   ├── accessibility-wcag-22.md      # WCAG 2.2 AA standards, contrast, keyboard nav, screen readers
│   ├── technical-seo-and-schema.md   # Indexability, metadata, Open Graph, Schema.org JSON-LD
│   ├── security-and-headers.md       # HSTS, CSP, X-Frame-Options, cookie flags, GDPR/ePrivacy
│   ├── mobile-and-ux-ergonomics.md   # Viewport, touch targets, iOS zoom, dvh, thumb zone
│   ├── conversion-and-cro.md         # 5-second test, trust anchors, checkout friction, CTAs
│   └── prospect-audit-ledger.md      # Living audit intelligence ledger (all 55+ audited prospects)
├── scripts/                          # Executable automated inspection tools
│   ├── find_site_flaws.mjs           # Active defect, dead-link & commercial barrier hunter
│   ├── audit_site.mjs                # Complete automated auditor (Node.js native)
│   ├── check_security_headers.mjs    # SSL/TLS & HTTP defense headers inspector
│   ├── check_seo_schema.mjs          # Schema.org JSON-LD structured data parser
│   └── check_accessibility.mjs       # WCAG 2.2 semantic HTML & contrast checker
├── assets/                           # Reusable deliverables & checklists
│   ├── audit_report_template.md      # Formal client audit report presentation template
│   ├── audit_checklist.json          # Exhaustive 100-point audit item data structure
│   └── executive_summary_deck.md     # Stakeholder briefing slide deck format
```

---

## The 4 Principles of Full-Conscience Auditing

### 1. Evidence Over Assumption
Never report an issue without citing its exact metric, line number, DOM element, or HTTP header. Every claim must be reproducible.

### 2. Actionable Code Diffs
Every reported defect must include the exact before-and-after code diff required to fix it, tailored to the project's framework (e.g. Next.js, React, Tailwind CSS, Nginx, or Apache).

### 3. Commercial ROI Translation
Bridge the gap between engineering and business. Explain how an LCP reduction translates into lower ad bounce rates, or how rapid WhatsApp channels increase customer conversions.

### 4. Verification Protocol
Always specify the exact testing command or browser tool (e.g. `npm run build`, Chrome Lighthouse, axe DevTools, Rich Results Test) that confirms the issue is resolved.

---

## Quick Start CLI Inspection

To hunt flaws and audit any local or live website immediately:

```bash
# 1. Hunt all functional, commercial, and technical flaws
node skills/website-audit/scripts/find_site_flaws.mjs http://localhost:3000

# 2. Run multi-pillar forensic audit
node skills/website-audit/scripts/audit_site.mjs http://localhost:3000

# 3. Inspect security defense headers
node skills/website-audit/scripts/check_security_headers.mjs http://localhost:3000

# 4. Validate Schema.org structured data
node skills/website-audit/scripts/check_seo_schema.mjs http://localhost:3000

# 5. Check WCAG 2.2 accessibility semantics
node skills/website-audit/scripts/check_accessibility.mjs http://localhost:3000
```


---

## Skill Version & Changelog

### Version 4.1.0 (2026-12-17)
* **Real-Chromium 65-Site Full Re-Audit & Static-HTML False-Positive Elimination (Auditor v3)**:
  - Audited all **65** active CRM prospects (`38 Grade A`, `12 Grade B`, `9 Grade C`, `6 Auto-Hold`) in real headless Chromium across Mobile (`390x844` Homepage + Contact) and Desktop (`1440x900`), replacing every brittle visual assumption with empirically measured truth.
  - Upgraded serverless auditor (`lib/auditor/live-site-auditor.ts` + `lib/auditor/persist-audit.ts` → `v3-forensic-verified`) to eliminate static-HTML false positives: radio/checkbox group deduplication, multi-step wizard detection, JS-SPA form shell protection (Squarespace/Next.js/Wix/HubSpot), dropdown-safe `#` navigation checking, and regional networking/membership club misclassification blocking.
  - Added **Competitive Speed, Page Weight & Tech Stack Bloat** detection (`WordPress + Divi/WPBakery/Avada/Elementor`, `Drupal/Joomla`, legacy `jQuery 1.x/2.x`, script/stylesheet bloat, slow server response, outdated `© 2016–2024` branding) translated into plain commercial English so every claim is 100% undeniable when a prospect checks their own site.
  - Updated Living Prospect Audit Ledger (`references/prospect-audit-ledger.md`) across all 65 verified prospects including the latest 10-lead drop (`My Probate Solicitors`, `Blackstone Financial Management`, `Keepstead Money`, `Complete Business Finance`, `PBS Mortgage Solutions LTD`, `thinkmoney`, `CanDo Payments`, `Pro Manchester`, `Healey Mortgages`, `Red Sea Finance`).

### Version 4.0.0 (2026-12-16)
* **Added Sections P, Q & R + Living Prospect Audit Ledger (`references/prospect-audit-ledger.md`) across 55 Verified UK Wealth & B2B Prospect Audits (`37 Grade A`, `9 Grade B`, `4 Grade C`, `5 Auto-Hold Misclassified`)**:
  - Extended Master Taxonomy with IDs `153–168` capturing real-world UK Wealth, Mortgage, Property, Insurance, Commercial Finance, and Accountancy defects (`TECH-TEL-LABEL-PREFIX`, `TECH-MAILTO-DEAD-HASH`, `UI-LIVE-DEMO-EMAIL-LEAK`, `UI-INVISIBLE-LOGO-CONTRAST`, `UI-UNFINISHED-TEAM-TBC`, `UI-BRAND-NAME-MISMATCH`, `INTAKE-BLANK-BOOKING-EMBED`, `INTAKE-BROKEN-RECAPTCHA-WALL`, `INTAKE-PDF-APPLICATION-WALL`, `MOBILE-COOKIE-OVERLAY-TRAPS-CTA`, `MOBILE-EMAIL-TEXT-OVERFLOW`, `TECH-BROKEN-STYLESHEET-RENDER`, `UI-GOOGLE-MAPS-BILLING-WATERMARK`, `UX-EMPTY-CONTACT-OR-ABOUT-PAGE`, `QUAL-MISCLASSIFIED-NON-UK-OR-NON-WEALTH`, `UX-HIDDEN-MOBILE-OPPORTUNITY`).
  - Codified **Zero-False-Positive Automation & Human Outreach Copy Guardrails** (mixed-content only on actual loaded media/scripts, embedded form/Calendly/HubSpot detection, never flag hidden `alt="..."` attributes as visible demo branding, automatic non-UK/non-Wealth `Hold` blocking, zero em/en dashes, zero `"which it"`, zero developer jargon, zero raw URLs in Day-1 outreach, binary Yes/No ask).
  - Synced serverless forensic auditor (`lib/auditor/live-site-auditor.ts`, `lib/auditor/persist-audit.ts`, `/api/audit`, `/api/cron/outreach-drip`) with this skill's rules.
  - Established **Mandatory Continuous Knowledge Update Protocol (Section R)**: every future prospect batch audited through this skill MUST append all audited prospects and newly discovered patterns to `references/prospect-audit-ledger.md` and bump the skill changelog.

### Version 3.0.0 (2026-12-09)
* **Added Pillar 15 (Anti-Vibecoding, Authentic Domain Craft & Real-Device PWA/WebGL Integrity)** and Extended Taxonomy IDs `135–152`:
  - Codified concrete detection rules for AI-template tells (`font-mono` misuse on luxury/retail, bracketed `[ 01 / ... ]` counters, decorative `<Sparkles />` eyebrows, em-dash clichés, fake `"Interactive 3D Showcase"` over 2D `<img>`, dead `"Preview Enquiry Form"` stubs, baked-in social photo watermarks contradicting catalog copy, blank WebGL canvases without studio-photo fallbacks, CSP blocking Google Fonts, client-side KPI/chat state desyncs, iOS Safari/PWA carousel zoom-out leaks, floating bottom-bar overlap, and duplicate action buttons in mobile reorder modes).
  - Added **Real-World Portfolio & Client Benchmark Matrix** across 7 verified live audits: *Niraj Jewellers*, *ChitramTV UK*, *UK Accountancy OS*, *VEYRA 3D Jewellery Studio*, *Amaan Jewellers*, *Bhullar Coach*, and *Mercian Wealth*.
  - Updated `references/flaw-detection-playbook.md`, `references/mobile-and-ux-ergonomics.md`, and `references/performance-and-cwv.md` with SSR hydration vs client waterfall patterns, WebGL zero-downgrade optimization, and real-iPhone PWA ergonomics.

### Version 2.0.0 (2026-10-24)
* **Integrated ADDENDUM v2 (Pillars 9-14 & Master Taxonomy Extension)**:
  - Extended taxonomy items 30 to 134 across Performance, Technical, Mobile, Visual UI, Intake, Content, Trust, UX Flow, A11y, SEO/AEO, Measurement, Compliance, Security Hygiene, and Maintenance.
  - Added Layer 2 Process Catalogue hypotheses for discovery calls (never verified, always validate on call).
  - Added Industry Modules (Accountants, Trades, Clinics, Shops, Estate Agents, Hospitality).
  - Added Severity Levels 1 (cosmetic/watchlist) and 2 (minor/hygiene) with strict rule: never lead outreach.
  - Replaced hardcoded date with variable `{CALL_DATE}` (defaults to "a 10-minute call this week").
  - Added WhatsApp sequence architecture (1. Initial + stop line, 2. Observation, 3. Friction, 4. Solution, 5. Call?) in 'we' voice.

### Version 1.7.0 (2026-10-24)
* **Added 5 Critical Infrastructure & Visual Blunder Frictions to Taxonomy**:
  * SECURITY-CAPTCHA-QUOTA-EXCEEDED: Google reCAPTCHA widget quota exceeded (`This site is exceeding reCAPTCHA Enterprise free quota`), failing token validation and locking out inquiries (Level 5 Critical severity).
  * TECH-SSL-EXPIRED-SELF-SIGNED: Untrusted/self-signed SSL certificate expired years ago, triggering browser full-screen red warning interstitial (Level 5 Critical severity).
  * TECH-DNS-UNRESOLVED: Complete domain DNS resolution failure (NXDOMAIN / unrouted NS), taking website 100% offline (Level 5 Critical severity).
  * UI-SCRAPED-TEXT-ARTIFACT: Uncleaned copy-paste scraper artifacts published in live client copy (Level 3 severity).
  * BRAND-KEYWORD-STUFFING-STRIP: Archaic 2000s-era SEO keyword stuffing rows degrading practice authority (Level 3 severity).
* **Source Audits**: ASTON Accountants, ST Accountants Limited, MPI Accounting & Management Services (Batch 12 Cohort).

### Version 1.6.0 (2026-10-24)
* **Added 3 Critical Crash & Placeholder Frictions to Taxonomy**:
  * TECH-WP-CRITICAL-ERROR: Fatal WordPress crash taking down public website (Level 5 Critical severity).
  * UI-DUMMY-PLACEHOLDER-LEFTOVER: Developer demo data published live (`+44 1234 567890`, `your@email.com`, `some-randome-random`) (Level 4 severity).
  * UI-HERO-COUNTER-ZERO-STUCK: Statistics counters displaying `0+ Satisfied Clients` and `0% Client Retention` (Level 4 severity).
* **Source Audits**: Al-Baraka Chartered Certified Accountants, Abacus Accountants, A G Accountancy.

### Version 1.5.0 (2026-10-24)
* **Added 3 DNS Outage & Form Visibility Frictions to Taxonomy**:
  * TECH-DNS-CLOUDFLARE-1000: Cloudflare Error 1000 "DNS points to prohibited IP" taking site down (Level 5 Critical severity).
  * FORM-HONEYPOT-EXPOSED: Visible honeypot field labels ("Do not fill this field") confusing human visitors (Level 3 severity).
  * BRAND-REGIONAL-DIALLER-MISMATCH: Local Berkshire practice displaying only London/Surrey 0208 diallers, causing local friction (Level 3 severity).
* **Source Audits**: NAFS Accountants Slough, H A & Co Accountants, IAC Accountants.

### Version 1.4.0 (2026-10-24)
* **Added 3 Messaging Handover & Legacy Intake Frictions to Taxonomy**:
  * TECH-WHATSAPP-WEB-TRAP: Using `web.whatsapp.com` desktop protocol breaking smartphone app launch (Level 4 severity).
  * INTAKE-FORM-OMISSION: Complete absence of any interactive enquiry form on contact page (Level 4 severity).
  * SECURITY-CAPTCHA-DISTORTED-IMAGE: Outdated alphanumeric image CAPTCHA forcing high mobile drop-off (Level 4 severity).
* **Source Audits**: Adam Accountancy Limited, E-Tax Associates, Uppal Accountants.

### Version 1.3.0 (2026-10-23)
* **Added 3 Accessibility & Pseudo-Booking Frictions to Taxonomy**:
  * MOBILE-ZOOM-DISABLED: Viewport meta tag locks pinch-to-zoom (`user-scalable=0`, `maximum-scale=1`), blocking clients with vision impairment (WCAG 1.4.4 violation, Level 4 severity).
  * INTAKE-BOOKING-ANCHOR-BAIT: "Book a Meeting" CTA button anchor-jumps down the page to a static delayed contact form with no live scheduler (Level 4 severity).
  * TECH-TEL-ENCODED-SPACES: Telephone links containing URL-encoded spaces (`%20`), breaking diallers on Android and VoIP softphones (Level 3 severity).
* **Source Audits**: DNS Accountants Slough, Direct Assist Accountants, Smooth Feathers Accountants.

### Version 1.2.0 (2026-10-23)
* **Added 4 Direct Response & Technical Dialler Frictions to Taxonomy**:
  * TECH-TEL-MALFORMED: Trunk-0 error in UK international telephone links (e.g. `tel:+4401...`) breaking smartphone diallers and VoIP calls (Level 4 severity).
  * TECH-TEL-MISSING-HREF: Plain-text phone numbers without clickable `tel:` links on mobile viewports, preventing 1-tap dialling (Level 4 severity).
  * INTAKE-BOOKING-FAKEOUT: Dropdown promises "Book a Meeting / Video Call" but routes to an asynchronous email inbox without calendar scheduling (Level 4 severity).
  * BRAND-POSITIONING-DISCONNECT: Critical disconnect between Google Business Profile / search snippet and live website niche positioning (Level 3 severity).
* **Source Audits**: Sterling Gate Accountants, MA Accountancy Services Ltd, Asmat & Co (Slough Practice Cohort).

### Version 1.1.0 (2026-10-22)
* **Added 6 Real-World Enrolment & Intake Frictions to Taxonomy**:
  * INTAKE-POSTCODE-REQ: Mandatory physical address/postcode fields on general consultation forms (Level 4 severity).
  * TECH-CONTACT-404: Contact slug 404 failure where /contact/ route is renamed without 301 redirection (Level 5 severity).
  * INTAKE-DUAL-FORMS: Fragmented dual-form structure competing on a single page without unified guided triage (Level 4 severity).
  * INTAKE-CORP-REQ: Mandatory corporate field enforcement on private individual services (Level 4 severity).
  * INTAKE-SURPRISE-MODAL: Deceptive multi-step modal popping up unexpectedly after a simple 2-field teaser (Level 4 severity).
  * INTAKE-SLA-EXCESSIVE: Explicit published callback delays (> 24-48 hours) causing high-intent panic leads to bounce (Level 4 severity).
* **Source Audits**: Monahans, Milsted Langdon, Jerroms, Hazlewoods, Hunter Gee Holroyd, Jackson Stephen.


---

# ADDENDUM v2: ADDITIONS ONLY
Append to the existing skill. Do not delete or rewrite anything above. If an addition conflicts with existing text, keep the original, note it in the changelog and ask me.

## A. Housekeeping
- Section 4 is titled "27-Point" but lists 29 items. Do not renumber. Treat the heading as "Master Taxonomy (extended)". New items continue from 30.
- Replace the hardcoded date "Monday 26th October" with a variable {CALL_DATE} that I set per batch. If unset, say "a 10-minute call this week".
- Add severity Level 2 (minor/hygiene) and Level 1 (cosmetic/watchlist) to the existing Levels 5, 4 and 3. Level 1-2 items never lead an outreach message.

## B. Batch workflow and self-update loop
- Input: up to 3 URLs per batch, plus optional notes (business type, location). Audit each site in a fresh context so findings never leak between sites.
- After EACH site: (1) list anything observed that isn't in the taxonomy or was detected badly; (2) add or refine entries: id, category, definition, how to detect, severity, anonymised evidence example, source and date; (3) add false-positive notes; (4) merge duplicates; (5) bump the skill version and add a changelog entry (date, what changed, which audit); (6) re-run a quick regression on the new site and previous sites to confirm results don't get worse or become identical. Never add a friction without real evidence. Never store client names or personal data in the skill.

## C. Test matrix and tooling (passive, public pages only)
- Respect robots.txt, rate-limit, no logins, no form submissions, no probing or exploitation.
- Crawl the homepage plus up to 25 same-domain pages: contact, services, about, pricing, FAQ, blog, portal/login, legal pages, one deep page.
- Viewports: 320, 390, 768, 1024, 1440 px. Full-page and above-the-fold screenshots for each.
- Tools: Lighthouse (mobile, run 3 times, report the median), axe, link checker, console log capture, HTTP header inspection.
- Build fingerprint: platform (Wix, Squarespace, WordPress/Elementor, Webflow, Framer, Shopify, Lovable, v0, Bolt, custom) with confidence and the evidence used.

## D. Evidence schema (every finding)
id, category, severity 1-5, confidence (verified | likely | unknown), evidence (URL, viewport, selector or element, measured value, screenshot path, tool, timestamp), outcome at stake (revenue | time | risk).
- No finding without evidence. Anything not observable is "unknown, validate on the call".
- Resolve contradictions before display. One primary angle per site and at most two supporting points.
- Grade each site A, B, C or Hold ("Hold: nothing verified"), with a one-line reason.

## E. Additional pillars (9-14)
- Pillar 9, Visual design and UI components: hierarchy, clutter, contrast, type consistency, imagery quality, brand consistency, motion and autoplay, navigation, buttons, forms, footer, cookie banner, chat widgets, icons.
- Pillar 10, UX flow and next steps: primary CTA above the fold, competing CTAs, dead ends, contact paths (tap-to-call, WhatsApp, booking), response promise, confirmation, portal/login discoverability, 404 recovery, length of booking or checkout flow.
- Pillar 11, Content and messaging: value proposition in 5 seconds, outcomes vs features, jargon, scannability, outdated info, typos and duplicates, service pages, pricing signal, FAQ, case studies, CTA copy, "what happens next", specialism visibility.
- Pillar 12, Findability (search and AI answers): titles and H1, local signals (name, address, phone), Google Business Profile link, service and location pages, thin or duplicate content, FAQs as questions and answers, structured data, internal linking, facts that can be extracted.
- Pillar 13, Measurement, compliance flags, security hygiene, maintenance: observable signals only. Use "not detected" or "validate". Never say "non-compliant".
- Pillar 14, Process layer (Layer 2): see section G.

## F. Extended taxonomy (IDs continue from 30; severity in brackets)
Performance
30 PERF-LCP-SLOW: mobile LCP above 2.5s [L3]
31 PERF-CLS-HIGH: CLS above 0.1 [L3]
32 PERF-INP-BLOCKING: long main-thread tasks or INP above 200ms [L3]
33 PERF-HEAVY-PAGE: very large transfer, oversized or unoptimised images [L3]
34 PERF-RENDER-BLOCKING: render-blocking CSS or JS in the head [L2]
35 PERF-THIRDPARTY-BLOAT: heavy chat, tag or video scripts delaying load [L2]
36 PERF-NO-COMPRESSION-CACHE: no gzip/brotli or caching headers [L2]
37 PERF-FONTS-HEAVY: many font families or weights, flash of invisible text [L2]
Technical
38 TECH-MIXED-CONTENT: http assets on https pages [L3]
39 TECH-REDIRECT-CHAIN: more than 2 redirect hops or www/non-www conflicts [L2]
40 TECH-BROKEN-LINKS-IMAGES: internal 404s or broken images [L3]
41 TECH-NOINDEX-LIVE: noindex or robots disallow on money pages [L4]
42 TECH-STAGING-URL-LEAK: staging, localhost or preview URLs in links or metadata [L3]
43 TECH-CANONICAL-MISMATCH: canonical or og:url pointing at another domain [L3]
44 TECH-CONSOLE-ERRORS: runtime JS exceptions on load [L2]
45 TECH-NO-CUSTOM-404-OR-FAVICON: bare 404 page or missing favicon [L1]
46 TECH-SITEMAP-ROBOTS-MISSING [L2]
Mobile
47 MOBILE-STICKY-OVERLAP: sticky header or bar covers content or a CTA [L3]
48 MOBILE-POPUP-BLOCKS: popup or banner blocks the screen [L3]
49 MOBILE-MENU-BROKEN: hamburger menu fails or hides links [L4]
50 MOBILE-HOVER-ONLY: hover-only interactions [L3]
51 MOBILE-INPUT-TYPES: no type=tel/email or inputmode on fields [L2]
52 MOBILE-BREAKPOINT-BREAK: layout breaks at 320, 768 or 1024 [L3]
53 MOBILE-CAROUSEL-OVERFLOW: sliders or tables unusable on touch [L3]
54 MOBILE-TEXT-TOO-SMALL: body text under 16px [L2]
Visual and UI
55 UI-HIERARCHY-WEAK: no clear focal point or reading order [L3]
56 UI-CONTRAST-LOW: text or buttons below contrast ratios [L3]
57 UI-IMAGERY-GENERIC: low-res images, stock team photos [L2]
58 UI-TYPE-INCONSISTENT: mixed fonts, sizes or spacing [L2]
59 UI-AUTOPLAY-MEDIA: autoplay video or sound, heavy animation [L2]
60 UI-STALE-COPYRIGHT: footer year out of date [L1]
61 UI-TEMPLATE-LEFTOVER: lorem ipsum, theme-shop links, demo content (extends 23) [L3]
62 UI-NAV-OVERLOAD-OR-UNCLEAR: too many items or vague labels [L3]
63 UI-BUTTON-INCONSISTENT: mixed styles or no states [L2]
64 UI-LINKS-NOT-OBVIOUS: links that don't look clickable [L2]
65 UI-CHAT-WIDGET-COVERS-CTA [L3]
66 UI-ICONS-UNLABELLED [L2]
67 UI-FOOTER-WEAK: no contact details, links or legal [L2]
Forms and intake
68 INTAKE-NO-LABELS-OR-VALIDATION: placeholders as labels, vague errors [L3]
69 INTAKE-NO-RESPONSE-PROMISE: page doesn't say when to expect a reply [L3]
70 INTAKE-NO-AUTOCOMPLETE: missing autocomplete attributes [L2]
71 INTAKE-CONTACT-DETAILS-BURIED: phone or email only in the footer [L3]
72 UX-FORM-ONLY-NO-ALTERNATIVE: form is the only path, with no phone, WhatsApp or booking [L2, never the headline per Contact Form Baseline]
Content
73 CONTENT-VALUE-PROP-UNCLEAR: who, what and where not clear in 5 seconds [L4]
74 CONTENT-FEATURES-NOT-OUTCOMES [L2]
75 CONTENT-JARGON-WALL [L2]
76 CONTENT-OUTDATED-INFO: old hours, prices, news [L3]
77 CONTENT-TYPOS-DUPLICATES: typos, duplicated lines [L2]
78 CONTENT-NO-SERVICE-PAGES: all services on one page [L3]
79 CONTENT-NO-PRICING-SIGNAL [L2]
80 CONTENT-NO-FAQ [L2]
81 CONTENT-NO-CASE-STUDIES [L2]
82 CONTENT-WEAK-CTA: generic "submit" or "click here" [L2]
83 CONTENT-NO-NEXT-STEP-EXPLAINED: nothing says what happens after contact [L3]
84 CONTENT-SPECIALISM-BURIED: a key specialism appears only as a label with no page [L3]
Trust
85 TRUST-NO-REVIEWS-VISIBLE [L3]
86 TRUST-REVIEWS-UNLINKED: ratings shown with no source link [L3]
87 TRUST-NO-REGULATOR-OR-AML: where relevant [L3]
88 TRUST-NO-COMPANY-DETAILS: no address or company number [L3]
89 TRUST-NO-NAMED-PEOPLE [L2]
90 TRUST-NO-POLICIES: no privacy, terms or cookie pages [L3]
91 TRUST-UNEVIDENCED-CLAIMS: superlatives or statistics with no source [L3]
92 TRUST-FAKE-REVIEW-SIGNALS: identical wording, no source, stock-photo reviewers [L3]
UX flow
93 UX-NO-PRIMARY-CTA: nothing clear above the fold [L4]
94 UX-CTA-OVERLOAD: competing CTAs [L2]
95 UX-DEAD-END-PAGES: pages with no next step [L3]
96 UX-PORTAL-LOGIN-HIDDEN: client login hard to find [L2]
97 UX-404-NO-RECOVERY [L2]
98 UX-CHECKOUT-FRICTION: forced account, hidden fees, few payment options [L4]
99 UX-BOOKING-FLOW-LONG: too many steps or fields [L3]
Accessibility
100 A11Y-ALT-MISSING [L3]
101 A11Y-HEADING-ORDER [L2]
102 A11Y-NO-LANDMARKS-OR-SKIP-LINK [L2]
103 A11Y-FOCUS-NOT-VISIBLE [L3]
104 A11Y-UNLABELLED-INPUTS [L3]
105 A11Y-TEXT-SCALING-BREAKS: layout fails at 200% [L3]
106 A11Y-NO-CAPTIONS [L2]
107 A11Y-IGNORES-REDUCED-MOTION [L1]
Findability (search and AI answers)
108 SEO-TITLE-H1-WEAK: generic title, missing or multiple H1 [L3]
109 SEO-NO-LOCAL-SIGNALS: no town or area on the page [L3]
110 SEO-NAP-INCONSISTENT: name, address or phone differs between pages [L3]
111 SEO-NO-GBP-LINK [L2]
112 SEO-NO-SERVICE-LOCATION-PAGES [L3]
113 SEO-THIN-OR-DUPLICATE-CONTENT [L2]
114 SEO-NO-FAQ-QA-FORMAT [L2]
115 SEO-NO-STRUCTURED-DATA: no JSON-LD (extends Pillar 3) [L2]
116 SEO-INTERNAL-LINKING-WEAK [L1]
117 AEO-FACTS-NOT-EXTRACTABLE: key facts in images or hidden panels [L2]
Measurement (observable only: "not detected", never "misconfigured")
118 MEASURE-NO-ANALYTICS-DETECTED [L1]
119 MEASURE-NO-CONVERSION-TAGS-DETECTED [L1]
120 MEASURE-NO-CALL-TRACKING-DETECTED [L1]
Compliance flags (flag only, "not visible on public pages, validate")
121 COMPLY-COOKIE-CONSENT-NOT-VISIBLE [L2]
122 COMPLY-PRIVACY-INFO-MISSING [L3]
123 COMPLY-ACCESSIBILITY-STATEMENT-MISSING [L1]
124 COMPLY-CONSUMER-TERMS-MISSING: shops, refunds, delivery [L3]
125 COMPLY-CLAIMS-NEED-EVIDENCE [L3]
Security hygiene (passive only; never a lead angle, never mentioned in outreach)
126 SECURITY-HEADERS-MISSING (extends Pillar 5) [L2]
127 SECURITY-OUTDATED-CMS-VISIBLE: old version in markup [L2]
128 SECURITY-ADMIN-URL-EXPOSED [L2]
129 SECURITY-EMAIL-PLAINTEXT: scrapable addresses [L1]
130 SECURITY-NO-FORM-SPAM-PROTECTION [L2]
Maintenance
131 MAINT-PLUGIN-OR-BUILDER-BLOAT [L2]
132 MAINT-STALE-CONTENT: blog or news not updated [L2]
133 MAINT-DOMAIN-MISMATCH-IN-METADATA [L3]
134 MAINT-ABANDONED-PAGES: placeholder or empty pages live [L2]

## G. Layer 2 catalogue: process hypotheses (never "verified"; always "unknown, validate on the call", with the signal that triggered it)
- Form-only enquiry with no response promise: reply speed and out-of-hours handling unknown.
- No WhatsApp or booking option: speed-to-lead may be slow.
- No portal or upload link: documents likely arrive by email or post, so chasing may be manual.
- No deadline or MTD content (accountants): record chasing before quarterly deadlines may be manual.
- No onboarding explanation: engagement letter, ID/AML checks and authorisations may be slow.
- Few or unlinked reviews: no review-request process.
- No newsletter, reminders or sign-up: no client nurture or reactivation.
- No analytics detected: enquiry sources and conversion rate probably unknown.
- Multiple conflicting forms or contacts: enquiries may be routed inconsistently.
For each hypothesis suggest 1-2 questions to ask on the call.

## H. Industry modules (add when evidenced)
- Accountants: specialism and sector pages visible, MTD for Income Tax content, regulator and AML supervisor, client portal or uploads, pricing signal, named partners with credentials, onboarding explainer.
- Trades: area coverage, quote flow, photos of real work, accreditations and insurance, emergency contact, reviews.
- Clinics and health: booking, registration or regulator details, treatment pages, pricing, privacy of health data.
- Shops: product pages, checkout friction, delivery and returns, payment options, stock info.
- Estate and letting agents: valuation request flow, listings freshness, reviews on site, area pages, membership and redress information (validate).
- Hospitality: menu as text (not just PDF), booking, hours, allergen information (validate).

## I. Additional false-positive rules
- Bot-protection or CAPTCHA interstitials in a headless browser are not outages. Retry with a normal user agent and note "blocked to automation".
- Content in accordions, tabs and lazy-loaded sections is present. Check after interaction and scroll before claiming it is missing.
- Consent-gated or server-side analytics may not be visible. "Not detected" means unknown.
- Minimal design is not a defect. Flag only evidenced usability problems.
- Third-party widgets (chat, maps) blocked in headless mode are not broken.
- Mobile-menu items hidden until opened are not missing. Verify the open state.
- Missing security headers are hygiene (L2), never a lead angle and never mentioned to the prospect.
- Automated accessibility tools catch only part of the issues. Label results "automated check".
- Lab performance scores vary. Report the median of 3 runs.
- Geo-redirects may change content. Record the test location.

## J. Outreach additions (additive to Section 5)
- WhatsApp is the primary channel. Email and call script are optional extras.
- Voice is "we", not "I". Outcome-first.
- Structure each WhatsApp sequence as 1. Initial, 2. Observation, 3. Friction, 4. Solution, 5. Call?. Label the steps in the report only, not in the message copy. Send a step only if there is no reply.
- The first message includes "If you'd rather not hear from us, just say stop."
- Use one verified friction. Every claim maps to a finding id with evidence. No invented statistics and no claims about their business that we can't evidence.
- Never mention security headers or other Level 1-2 hygiene in outreach.
- Only promise a prototype or mock-up we will actually produce. Use {CALL_DATE}.
- Only business numbers they publish. Check the suppression list. No pricing in outreach.

## K. Output spec
Per site: one-page report readable on a phone (verdict and grade, build fingerprint, primary angle with evidence, up to two supporting points, full findings grouped by category with severity, unknown items to validate on the call), a JSON file and the screenshots, and the outreach copy (labelled WhatsApp sequence, plus optional email and call script). After the batch: summary table (site, platform, grade, primary angle, strongest friction), skill diff, new version and changelog.

## L. Tests and guardrails
- Tests fail if: two different sites produce the same finding set; any finding has no evidence; an unobservable item is marked verified; a message contains a claim with no matching finding id; a false-positive rule is violated (for example a honeypot field flagged); a Level 1-2 finding leads a message; or the first message lacks the stop line.
- Guardrails: public pages only, respect robots.txt and rate limits, no form submissions or logins, no scanning or exploitation, minimal data with source and date, no claims of legal compliance or non-compliance. If unsure, ask me.


---

## M. Caller Conviction & Human-Observable Friction Rules (Accepted vs Rejected)

> [!CRITICAL]
> **The Human Eyeball Test**: The friction MUST be immediately obvious and undeniable to a human business owner looking at their phone screen without opening DevTools or inspecting source code. If the managing director cannot see or replicate the flaw in 2 seconds on their own smartphone, caller conviction collapses and the lead is rejected.

### 1. Accepted Winning Frictions (High Caller Conviction)
- **Broken Copy-to-Form Promise**: Page text explicitly directs action (*"Complete the enquiry form below"*, *"Fill in your details"*) but the area below is empty or missing (e.g. Avery Clifton, verified live by director).
- **Dead Primary Conversion CTAs**: Key action buttons (*"Book a Free Consultation"*, *"Get in Touch"*) that reload the page or do nothing on tap (`href="#"`).
- **Midday 'Closed' Status**: Website banner/header actively declaring *"We are currently closed"* during prime business hours (e.g. Tuesday midday).
- **Missing Contact Pathway**: Complete absence of an enquiry form or booking flow on `/contact/`, forcing visitors off-site into raw unguided email (e.g. Holy Brook).
- **Broken Mobile Navigation / Visual Overlap**: Hamburger menus that fail to open or sticky elements that visibly obscure headlines/CTAs on a 390px viewport.

### 2. Rejected Frictions (Never Lead Outreach With These)
- **Subtle DOM Syntax Quirks**: Invisible code-level issues like `tel:++44`, URL-encoded spaces, or missing country prefixes when the visible phone number looks perfectly normal on screen. Owners dismiss this as technical pedantry.
- **Hidden / Attribute Mismatches**: Unexposed developer test mailto targets that aren't obvious without inspecting links.
- **Premature 'Missing Form' Claims**: Claiming a page has no form when a form is situated lower down or lazy-loaded. Always inspect the entire rendered DOM and viewports.
- **Baseline Industry Norms**: A standard 4-field contact form without live diary sync is the UK accounting standard; never claim it is a "bug" or "broken". Frame it solely around conversion speed-to-lead during the discovery transition.


---

## N. The AI Search & Instant-Decision Audit Framework (Conversion Infrastructure)

> [!IMPORTANT]
> **The AI Decision-Maker Shift**: In the AI era, search is compressed. Buyers don't browse 15 websites for 20 minutes—they ask AI, receive a recommendation, click one link, and land decision-ready with "credit card half out." The website is the only object standing between paid and the back button. If the site is slow, vague, generic, or confusing, they bounce instantly and that qualified buyer is lost forever.

### The 5 Core Conversion Infrastructure Audits (Run Automatically on Every Lead)

#### 1. Speed of Comprehension (3-Second Above-the-Fold Test)
- **Check**: Does the visitor immediately understand who the practice is for, what core outcome they deliver, and what exact step to take next?
- **Flag**:
  - Gimmicky typewriter animations that pause mid-sentence (e.g. leaving *"Expert accountants for small|"* on screen).
  - Vague headlines (*"Welcome to our practice"*, *"Your trusted partner"*).
  - Missing immediate action buttons above the fold.

#### 2. Booking Ease & Action Ergonomics (The Back-Button Test)
- **Check**: How many friction points exist between landing and a confirmed conversation?
- **Flag**:
  - Missing interactive intake forms on `/contact/` (forcing users off-site into email apps).
  - Requiring multiple manual steps without an interactive triage or direct diary booking.
  - Form fields that trigger numeric keypads for email addresses or image captchas on mobile viewports.

#### 3. Media & Visual Credibility (Functional Proof vs Distraction)
- **Check**: Do images and videos build commercial authority and trust, or do they undermine professional credibility?
- **Flag**:
  - Unprofessional memes or joke imagery on core commercial conversion pages (e.g. Lionel Richie meme on a professional practice contact page).
  - Heavy video embeds that destroy mobile Time-to-Interactive (TTI).
  - Generic stock photos of models shaking hands instead of verified partner proof, ICAEW/ACCA credentials, or authentic reviews.

#### 4. Speed-to-Lead & Channel Utility
- **Check**: Are direct response channels (WhatsApp, Phone, Email) configured for instant 1-to-1 client capture?
- **Flag**:
  - WhatsApp buttons routed to one-way "Broadcast Channels" rather than direct 1-to-1 partner triage.
  - Plain-text phone numbers that cannot be tapped to dial on mobile devices.
  - Contact pages with no out-of-hours capture, leaving prospects who visit at 8 PM waiting days for an email reply.

#### 5. Audience-Specific Triage & Scoping
- **Check**: For practices listing multiple sectors (e.g. Photographers, Freelancers, Contractors, Limited Companies), can a visitor select their niche and get scoped in 60 seconds?
- **Flag**:
  - Listing 10+ niche sectors in the footer, but routing all of them to the same generic contact box with zero intake qualification.

---

## O. Pillar 15: Anti-Vibecoding, Authentic Domain Craft & Real-Device Integrity (v3.0.0)

> [!IMPORTANT]
> **The Anti-Vibecoding Rule**: Modern buyers recognize AI-generated developer templates within 2 seconds. Never confuse "high-tech software studio aesthetic" (where restrained `font-mono` and custom WebGL fit) with "heritage retail / local business" (where monospace labels, bracketed `[ 01 ]` counters, and decorative `<Sparkles />` icons instantly destroy brand credibility).

### Extended Taxonomy (IDs 135–152; Verified Across 7 Live Audits)
- `135 AV-MONO-MISUSE`: Gratuitous `font-mono` on prices, weights, buttons, or ref codes in luxury/heritage retail or non-technical consumer brands [L3]
- `136 AV-BRACKET-HUD-CLUTTER`: Bracketed counters (`[ 01 / ... ]`, `FRAME [ 01 / 72 ]`), fake `FPS`/clock HUD readouts, or SaaS jargon (`Vault`, `Inspect Piece`, `SERIES`) on consumer/luxury storefronts [L3]
- `137 AV-FAKE-3D-SHOWCASE`: Labelling a static 2D `<img>` with CSS hover sheen as `"Interactive 3D Showcase"` (0 `<canvas>` elements), or shipping a `<canvas>` 3D viewer that renders blank with no studio-photo fallback [L4]
- `138 AV-SPARKLES-EMDASH-CLICHE`: Decorative `<Sparkles />` / `<Zap />` icons stuffed into eyebrows/headings + em-dash (`—`) contrast clichés (`"Solid Gold. Zero Compromise."`) in marketing copy [L2]
- `139 AV-MEDIA-WATERMARK-CONTRADICTION`: Raw social-media/phone photos with baked-in price/weight text (`0.6g/£110`) contradicting the card's live text (`1.0g / £155 guide`), or cross-contaminated product thumbnails (e.g., dumbbells on Whey Isolate; rings reused on Unboxing cards) [L4]
- `140 AV-EMPTY-CATALOG-PLACEHOLDER`: Photo-less catalog cards rendering monogram boxes with empty `"Guide price"` footers instead of clean `"Price on Enquiry"` editorial presentation [L3]
- `141 AV-GRID-ORPHAN-ASYMMETRY`: Odd category counts causing awkward `col-span-2` stretches or single dangling orphan filter pills on desktop (`1440px`) [L2]
- `142 AV-PREVIEW-FORM-STUB`: Live/client-demo contact form labelled `"Preview Enquiry Form"` displaying `"no data was sent to a server"` instead of a real working intake/booking handler [L4]
- `143 AV-MIXED-LOCALIZATION`: Mixing UK/US spelling or currency on the same page (`JEWELLERY` + `jewelry` + `$440 USD` alongside `British Standard 925`) [L3]
- `144 TECH-CSP-FONT-BLOCK`: Strict CSP (`style-src 'self'`) blocking the site's own external `fonts.googleapis.com` stylesheet, forcing system-font fallback [L3]
- `145 SEO-MULTI-H1-CAROUSEL`: Hero carousel rendering multiple simultaneous `<h1>` tags (one per slide) [L2]
- `146 MOBILE-IOS-CAROUSEL-ZOOM-LEAK`: Uncontained carousel tracks leaking past `100vw` on real iOS Safari/PWA, zooming the entire page out with black sidebars (fix: `overflow-x: clip` on `html, body` + track wrapper) [L4]
- `147 MOBILE-HEADER-TOOLBAR-CRUSH`: Multi-button top toolbars squeezing page `<h1>` titles into truncated stubs (`Clie...` / `C...`) at `390px` [L3]
- `148 MOBILE-FLOATING-NAV-OCCLUSION`: Floating bottom pill nav bars overlapping bottom cards (`Pending signups`) or primary CTAs (`Send to client`) without `pb-[calc(104px+env(safe-area-inset-bottom))]` [L3]
- `149 MOBILE-DUPLICATE-EXIT-CTA`: Two identical primary-colored `Done` buttons visible simultaneously in mobile edit/reorder modes, or stacked duplicate hero CTAs (`Book a call` shown twice back-to-back) [L3]
- `150 MOBILE-TOAST-OCCLUSION`: Top-anchored toasts (`y ≈ 90px`) covering header actions (`Copy`), top cards, or persisting over open bottom sheets [L3]
- `151 APP-STATE-KPI-DESYNC`: Dashboard KPI counts contradicting the visible list directly beneath them (e.g., `Active clients: 1` above 3 listed clients, or `Unread: 1` when all threads say `"No messages yet"`), or `/admin/leads` showing `0` from a failed client fetch while SSR `/admin` shows `179` [L5]
- `152 APP-EMPTY-PLAN-SEND`: Admin workflow allowing empty deliverables (`0 kcal / 0 exercises`) to trigger a green `"Sent to client!"` success confirmation with zero validation guard [L4]

### Portfolio & Real-World Benchmark Reference Matrix (7 Verified Builds)

| Site / Build | Niche & Archetype | Winning Patterns to Replicate | Verified Defects / Lessons Learned |
| :--- | :--- | :--- | :--- |
| **Niraj Jewellers** (`niraj-jewellers.co.uk`) | UK Heritage Fine Jewellery | Warm ivory/antique-gold `0px` sharp geometry, real Hayes atelier photography, transparent repair pricing (`From £35`), sticky mobile `Call / WhatsApp / Directions` dock, `0` `font-mono`. | Consultation form inputs used `text-sm` (`14px`, iOS zoom risk); `33` inline/footer links `<44px`. |
| **ChitramTV UK** (`chitramtvstreaming.co.uk`) | UK Streaming & Hardware Subscriptions | Domain-native interactive proof widgets (5.5-hour time gap / 14-day catch-up + multi-room toggle), clear GBP tariffs, `text-base sm:text-sm min-h-[48px]` inputs (`0` zoom risk). | CSP blocked `fonts.googleapis.com` (`Plus Jakarta Sans`); hero carousel rendered 3 `<h1>`s; `8px` carousel dot targets. |
| **UK Accountancy OS** (`uk-accountancy-os-prototype.vercel.app`) | Custom B2B Practice OS | Deep UK statutory authority (Section 24 ITTOIA 2005, CTA 2010, FRS 102/105, MTD Box 1–9) + live Section 24 tax slider simulator. | Over-heavy `font-mono` (`45` nodes), decorative `FPS`/clock HUD overlapping `SEC 02` on mobile, `6px`-tall range slider touch targets. |
| **VEYRA 3D Studio** (`veyra-premium-3-d-jewellery-e-comme.vercel.app`) | Interactive 3D Luxury Commerce | Crisp macro studio photography, 72-frame scrubbed hero canvas, tactile alloy selector (`Silver / Bronze / Brass`). | `360° 3D Studio` WebGL canvas rendered blank with no fallback; `65` `font-mono` / `[ 01 ]` nodes; overflowing mobile filter pills; `10px` dots; `12px` newsletter input; mixed UK/US currency (`JEWELLERY` + `$440 USD`). |
| **Amaan Jewellers** (`amaan-jewellers-prototype-nine.vercel.app`) | Sheffield 22ct Gold Jeweller Prototype | Clean midnight navy (`#0B111E`) + champagne gold (`#DFC16B`) + sharp `0px` corners; `0` console errors. | `45+` `font-mono`, fake `"Interactive 3D Showcase"` (2D `<img>` + `<Sparkles />`), baked `"0.6g/£110"` photo contradicting `"1.0g / £155"` card, dead `"Preview Enquiry Form"`, `14px` inputs, orphan `ANKLETS (2)` row. |
| **Bhullar Coach** (`marcus-reed-coach-og.vercel.app`) | Mobile-First Coaching Web App / PWA | Native mobile bottom sheets, `>=44px` trainer touch targets, replacing mobile HTML5 drag-and-drop with explicit Reorder mode, collapsible desktop rails. | Real-iPhone KPI desync (`2` → `1` above 3 clients), blank Chat thread whose header scrolled off-screen, empty `0 kcal / 0 ex` plan sent, `Clie...` crushed header, iOS carousel zoom-out leak, unrounded `18:29` booking times. |
| **Mercian Wealth** (`mercianwealth.com`) | Bespoke Software & AI Engineering Studio | Zero-downgrade WebGL (DPR cap `1.35×/1.0×` + zero-burn tab/modal pause), on-demand ISR (`revalidate = 3600`), SSR `initialLeads` hydration (`0ms` load, immune to client fetch failures), parallel `Promise.allSettled` admin queries. | Never leave admin data pages as client-only mount fetches (`0` leads risk vs SSR `179`); always add `app/(admin)/loading.tsx` for instant route transition feedback. |

---

## P. Extended Taxonomy (IDs 153–168; Verified Across 55 UK Wealth & Property Audits, v4.0.0)

- `153 TECH-TEL-LABEL-PREFIX`: Phone button `href` polluted with words/labels (`tel:Office:...`, `callto:`) or dead `#` anchor instead of valid E.164 digits, causing mobile tap-to-call to fail [L4]
- `154 TECH-MAILTO-DEAD-HASH`: Visible contact email wrapped in `href="#"` or broken anchor instead of `mailto:`, failing to open the visitor's mail app [L4]
- `155 UI-LIVE-DEMO-EMAIL-LEAK`: Live site exposing unedited template emails (`yourwebsitename.com`, `yourdomain.com`) or `+1 555` placeholder phone numbers [L4]
- `156 UI-INVISIBLE-LOGO-CONTRAST`: White/light firm logo rendered onto a white/light header or sticky bar, making branding invisible [L4]
- `157 UI-UNFINISHED-TEAM-TBC`: Live `/team` or `/about` page displaying unfinished `"TBC - Head of ..."` placeholders or broken asymmetric leadership card gaps [L3]
- `158 UI-BRAND-NAME-MISMATCH`: Website domain/header displaying a different or legacy company name than the director's active trading firm and email domain [L4]
- `159 INTAKE-BLANK-BOOKING-EMBED`: Embedded third-party booking/calendar widget (`Calendly`, `ActiveCRM`, iframe) rendering blank/empty or returning `HTTP 403` [L5]
- `160 INTAKE-BROKEN-RECAPTCHA-WALL`: Contact/enquiry form blocked by broken CAPTCHA configuration or failing submission silently [L5]
- `161 INTAKE-PDF-APPLICATION-WALL`: Site forces prospects to download/print/email static PDF application forms instead of an online 60-second mobile intake flow [L4]
- `162 MOBILE-COOKIE-OVERLAY-TRAPS-CTA`: Cookie consent popup or floating banner covering primary hero buttons or phone links on `390px` mobile screens [L4]
- `163 MOBILE-EMAIL-TEXT-OVERFLOW`: Long email address or contact card overflowing past the `390px` screen edge and triggering horizontal sideways scrolling [L3]
- `164 TECH-BROKEN-STYLESHEET-RENDER`: Core CSS stylesheet returning `404` or failing to load, rendering broken/unstyled pages [L5]
- `165 UI-GOOGLE-MAPS-BILLING-WATERMARK`: Contact map displaying `"For development purposes only"` / `"Do you own this website?"` billing error overlay [L4]
- `166 UX-EMPTY-CONTACT-OR-ABOUT-PAGE`: Linked `/contacts.html` or `/about` page loading with empty body content or broken placeholder shells [L5]
- `167 QUAL-MISCLASSIFIED-NON-UK-OR-NON-WEALTH`: Prospect CSV row is outside UK/Ireland (e.g. US `+1` / Texas / California agency) or non-commercial / non-Wealth (`.org.uk` church/charity, timber wholesaler, dental clinic) → **MANDATORY `Hold / disqualified_misclassified`** [HOLD]
- `168 UX-HIDDEN-MOBILE-OPPORTUNITY`: CSV provides only an office landline while a direct UK mobile (`07...` / `+447...` / `wa.me/447...`) is published on the site → auto-extract into `whatsapp_direct_url` while preserving the office landline [OPS]

---

## Q. Mercian Wealth Zero-False-Positive & Human Outreach Copy Guardrails (v4.0.0)

1. **Zero False-Positive Detection Rules**:
   - **Mixed Content**: Flag ONLY real `http://` loaded assets (`<img>`, `<script>`, `<iframe>`, `<video>`, `<audio>`, `<link rel="stylesheet">`). Never flag `xmlns="http://..."` attributes or outgoing `<a>` links.
   - **Missing Contact Form**: Always check BOTH root homepage AND `/contact` (even when CSV links to a deep subpage) AND check embedded form/booking widgets (`Calendly`, `Cal.com`, `Typeform`, `Jotform`, `HubSpot`, `ActiveCRM`, `Contact Form 7`, `WPForms`, `Gravity Forms`).
   - **Visible Demo Branding Only**: Never flag hidden `<img alt="Canvas Logo">` attributes as visible demo branding. Only flag defects a business owner can visibly see or tap on their own phone in 2 seconds.
   - **Auto-Hold Misclassification Gate**: Always verify UK/Ireland geography and Wealth/B2B relevance before assigning Grade `A`/`B`. Any US/non-UK firm, church/charity, or non-Wealth trade (timber/dental) MUST be marked `grade = 'Hold'` and `verification_status = 'disqualified_misclassified'` so Email Autopilot blocks it automatically.
   - **Preserve Founder First Names**: Do NOT strip a director's first name when the company is named after them (e.g. `Amy Zhang` at `Amy Zhang Insurance`); only fall back to `"there"` when the entire contact name equals the company name or is generic (`Team`, `Admin`, `Info`).
2. **Strict Human Outreach Copy Standard (Day 1–7 Email, WhatsApp & Cold Call)**:
   - **Zero em dashes or en dashes (`—`, `–`)** anywhere in outreach copy.
   - **Zero grammar glitches** (`"which it"`, double spaces, or awkward `Agents's` instead of `Agents'`).
   - **Zero developer/marketer jargon** in client-facing outreach: never write `CTA`, `390px`, `HTTP 404`, `404`, `viewport`, `above the fold`, `tel:`, `mailto:`, or raw `https://` URLs in Day-1 messages. Describe every defect in plain English a managing director immediately understands.
   - **Plain-text binary Yes/No ask**: Always end Day-1 outreach with a low-friction Yes/No offer to send the tailored 2-minute prototype link (`Want me to send the link over? Yes or no is totally fine.`), signed `Gurtej\nMercian Wealth`.

---

## R. Living Prospect Audit Ledger & Mandatory Continuous Self-Update Protocol

- **Full 55-Prospect Intelligence Ledger**: [prospect-audit-ledger.md](./references/prospect-audit-ledger.md) (contains every audited UK Wealth & B2B prospect across Grades `A`, `B`, `C`, and `Hold`, with verified observable friction, prototype angle, direct WhatsApp discovery, and recurring defect frequency analysis).
- **AI Automation Builder Doctrine (Campus Transition v2)**: [AI_AUTOMATION_BUILDER_DOCTRINE.md](../../../docs/AI_AUTOMATION_BUILDER_DOCTRINE.md) — governs all workflow, API, webhook, bounded AI Node (6-part prompt + fixed-shape JSON + post-AI validation gate), and Dial 1–3 deterministic automation designs pitched to prospects and built inside Mercian Wealth.
- **Mandatory Post-Audit Update Rule (Runs Every Time New Prospects Are Audited)**:
  1. Whenever new prospects are audited via this skill, **append every newly audited prospect** (business name, domain, niche, grade, verified observable friction, prototype angle, direct WA flag — never personal emails or private phone numbers) into [prospect-audit-ledger.md](./references/prospect-audit-ledger.md) and update its header totals & date.
  2. If any new defect type, false-positive edge case, or CSV misclassification signature is discovered during a live audit, **add it to `SKILL.md` (next Taxonomy ID)**, **bump the Skill Version & Changelog**, and **sync the new detector/guardrail into `lib/auditor/live-site-auditor.ts`** so both manual audits and automated cloud audits get smarter together after every single drop.


## Mandatory Zero-False-Positive Reputation Gate (Hard Production Rule)
Before any prospect email or follow-up is allowed into Autopilot:
1. **Real-Browser Verification Only (`v3-chromium-verified` / `v3-forensic-verified`):** Never rely on static HTML alone for visual layout, blank-hero, or popup-overlap claims. Every outbound claim must be verified in real Chrome or deterministic forensic telemetry (`lib/auditor/live-site-auditor.ts`).
2. **Dropdown `href="#"` Exemption:** Never flag a header phone/menu icon with `href="#"` as a "dead link" if it toggles a submenu/dropdown containing valid `tel:` branch numbers (e.g., `kearns.co`).
3. **Sync Both Metadata Layers:** Whenever re-auditing a lead, ALWAYS update BOTH top-level `scraped_metadata` (`observable_problem`, `email_sequence`, `whatsapp_sequence`, `auditor_version`) AND `scraped_metadata.audit_report` so no stale pre-v3 claim can ever survive in any modal or receipt.
4. **Hard Dispatcher Guardrails (`lib/outreach-dispatcher.ts`):** Autopilot deterministically blocks any lead marked `Lost`, `Won`, `STOP`, `is_archived`, `automation_paused`, `pre_v3_paused`, `do_not_contact`, `outreach_stopped`, any non-v3 `auditor_version`, or any text matching legacy false-positive patterns.


---

## v5.0.0 Bulletproof Commercial-Loss & "Screenshare Test" Protocol

### The Golden Rule: The 5-Second Screenshare Test
Before ANY friction is saved for outreach, it **MUST** pass the **5-Second Screenshare Test**:
> *"If the firm's Marketing Director puts me on a Teams screenshare tomorrow and opens their site live on mobile and desktop, can I point straight to this exact defect in 5 seconds and prove it is costing them clients?"*
If the answer is **NO**, downgrade or discard the claim immediately. Reputation beats volume every single time.

### Strictly Permitted Commercial-Loss Frictions (Real Client-Losing Defects Only)

#### Tier 1 — Hard Client-Losing Blockers (Grade A · High-Confidence Outreach)
1. **Broken Contact / Call Paths:** Malformed `tel:` links (e.g., extra leading zero `+4407...`), phone links routing to internal 404/error pages, broken contact forms, or missing `/contact` page (`HTTP 404/5xx`).
2. **Zero Online Enquiry Path / PDF Wall:** Neither homepage nor contact page offers a working online enquiry form (or forces mobile users to download a PDF form).
3. **Live Placeholder / Broken Brand Trust:** Leftover theme/demo text (`Lorem Ipsum`, `"Exciting updates due shortly"`, `"Coinage Finance"`, `"Creote"`, obvious banner typos like `"consulation"`), or broken visible images (`naturalWidth === 0`).
4. **Severe Mobile Performance Bloat:** Real Chromium measured load `>= 5.0s` AND/OR page weight `>= 4.0MB` / `>= 85` requests (proven to cause 40–53% mobile prospect bounce before the page even settles).
5. **Aggressive Mobile Screen Blockers:** Cookie/promo overlays verified in real `390×844` Chrome covering `>= 35%` of the initial mobile viewport.
6. **Security / Trust Failure:** Missing HTTPS, expired SSL, or active mixed-content warnings.

#### Tier 2 — Real Commercial Friction Leaks (Grade B · Solid Outreach)
1. **Unclickable Plain-Text Phone on Mobile:** Phone number displayed only as plain text with `0` clickable `tel:` links anywhere on the site (forces manual copy-paste on mobile).
2. **Dated Stack & Stale Brand Presence:** Copyright year `<= currentYear - 2` paired with legacy builder bloat (`WordPress + Elementor/Divi/Avada/WPBakery`, `Drupal`, `jQuery 1.x/2.x`) making an established firm look neglected next to modern local competitors.
3. **High-Friction Intake Forms:** Un-paginated mobile forms demanding `>= 8` visible fields up front without a quick callback or WhatsApp option.
4. **Missing Above-the-Fold Mobile CTA:** Opening `390×844` screen offers no direct enquiry/consultation button, forcing prospects to hunt through menus.

#### Tier 3 — STRICTLY FORBIDDEN False Positives (NEVER Pitch as Broken Defects)
- `href="#"` header icons or nav items that open a dropdown/submenu containing real links or branch `tel:` numbers (`uael-menu-item`, `elementor-item-anchor`, `has-submenu`, `menu-item-has-children`).
- Unverified "blank white hero" or "hidden search bar" claims from static HTML fetches where JS/lazy-load renders the hero normally in real Chrome.
- CSS-hidden honeypot inputs (`opacity: 0`, `display: none`, `1px×1px`).
- Third-party chat badges sitting neatly in a corner unless visually verified in a `390×844` screenshot to physically cover a primary button.
- Minor developer nitpicks (heading hierarchy, minor ARIA labels, cache headers) that never make a business owner lose a client.


---

## v5.1.0 — Eyes-On Visual QA & 6×19 False-Positive Hardening (2026-12-24)

Lessons permanently enforced from eyes-on inspection of 88 live mobile (`390×844`) screenshots across the UK Wealth Market CRM:

1. **Never Claim "Visually Checked" Without Literally Opening the Screenshot:** Running headless Chrome to capture metrics/screenshots is *automated rendering*, NOT eyes-on visual verification. Every Grade A/B claim must pass eyes-on image review (or explicit Vision AI check) before outreach.
2. **Cloudflare / Bot-Verification Wall Guardrail:** Any page rendering `"Performing security verification"`, `"Just a moment..."`, or a Cloudflare challenge MUST be immediately marked **`Hold` (`automation_paused = true`)** — never flag `#1 No way to act` or `#6 No SSL` on a security challenge page.
3. **Dropdown-Parent Nav Label Exemption (`#5 Dead links`):** Never flag common dropdown-parent labels (`Services`, `Our Services`, `About Us`, `Contact Us`, `Home`, `Locations`, `Resources`) as dead links. Only flag `#5 Dead links` on verified HTTP `404` destinations or malformed `tel:`/`mailto:` links (`http://tel:...`, `tel:http://...`, `/Tel:...`, `callTo:...`, `+440...` double-zero).
4. **H2-Instead-of-H1 Exemption (`#14 Weak headline`):** Never flag "Missing `<h1>`" as a weak headline — modern WordPress/Elementor/Webflow themes routinely style clear visible hero headlines as `<h2>`. Only flag `#14 Weak headline` when an explicit generic `"Welcome to..."` / `"Home"` headline is visibly rendered.
5. **Invisible Utility Image Exemption (`#8 Broken images`):** Never flag hidden CSS utility/spinner assets (`ajax-loader.gif`, `spacer.gif`, `pixel.gif`) as broken images on an otherwise clean modern site.
6. **WAF HTTPS Probe Exemption (`#6 No SSL`):** If real Chrome (`ignoreHTTPSErrors: false`) loads `https://` cleanly, NEVER flag `#6 No SSL` or `#9 Domain issues` even if Node `fetch()` was blocked by Cloudflare/WAF.


---

## v5.2.0 — UK + USA Wealth Market Parity, Direct Contact Harvesting & Zero-Hallucination n8n V3.2 Standard (2026-12-26)

1. **UK & USA Wealth Market Parity:** Both UK and USA Wealth Market practices (Chartered Accountants, CPAs, Wealth Management, IFAs, Mortgage Brokers, Business/Estate Lawyers, Conveyancing Solicitors, Property Developers, Insurance & Tax Advisors, Bookkeepers, Management Consultants) are **equally valid outreach targets**. NEVER flag or hold a prospect solely for being US-based or having a `+1` phone number.
2. **Strict Non-Wealth Market Disqualification Only:** Flag (`Hold` / `disqualified_misclassified`) ONLY entities outside the Wealth Market — Home Services & Trades (garage doors, fencing, HVAC, solar, windows & doors, kitchen fitters, plasterers, plumbers, roofers), Health/Dental clinics, Charities/Churches, Schools, Public-Sector/Government agencies, Regional Networking/Membership clubs, and National Chains.
3. **Actual UK Mobile & WhatsApp Priority Rule:** When harvesting UK prospect phone numbers from `/` + `/contact` + `/team`, prioritize **real UK mobile numbers (`+44 7...` / `07...`) and direct WhatsApp links (`wa.me/`)** over `01`/`02`/`03`/`08` landlines. If only a landline is published, store it truthfully as a landline (`phone_type: landline_or_intl`) — NEVER invent or guess a mobile number.
4. **Actual Contact Name & Direct Email Verification Rule:** Crawl `/` + `/contact` + `/team` (or `/about`) to extract real Partner/Director/Founder names and verified business emails. Rank personal corporate emails (`firstname@firm.co.uk`) above role inboxes (`info@`, `enquiries@`), strip junk (`noreply@`, `sentry@`, `wixpress.com`, image filenames), and NEVER fabricate an email address or person's name.
5. **Dual-Page Verification Before Friction Claims:** Never claim `#1 No way to act` ("no online enquiry form") from homepage HTML alone without also probing the firm's `/contact` or `/contact-us` page.
6. **Full 4-Touch Same-Thread V3 Cadence + Spacing & Idempotency:** Every verified audit generates all 4 plain-English emails (`day1`, `day3`, `day5`, `day7`) with **0 em-dashes** and **0 cold links in Email 1**. Stage 3 enforces **48h / 72h / 96h spacing**, a **15/day warm-up cap**, and `V3_Send_Receipts` double-send protection.
7. **Valid `tel:` Whitespace Exemption:** Never flag spaces inside `href="tel:+44 113 398 1100"` as broken — iOS Safari and Android Chrome dial spaced `tel:` numbers cleanly. Only flag `+440` trunk-zero bugs, `tel:http`, `tel:#`, or empty `tel:` attributes.
