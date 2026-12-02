# Implementation Master Directory & Architecture Guide
**Mercian Wealth — Bespoke Software, Websites & Automation Systems**

> [!IMPORTANT]
> **Active 2026 Source-of-Truth Master Plans (Read These First — Supersede Older Archived Sub-Plans):**
> 1. **`docs/MERCIAN_CINEMATIC_IMPLEMENTATION_PLAN.md` (v2.0)** — Real 3D Liquid-Obsidian Reflective Floor, Procedural Midnight Purple & Navy Silk-Nebula Sky, Volumetric Extruded 3D MW Crest, Curl-Noise Morphing, Cinema-Lens DOF + Cerbo Spring-Velocity Mouse Physics.
> 2. **`Implementation/FRONTEND_REDESIGN_PLAN.md` (v2.0)** — De-Vibecoding Cleanup (stripping legacy global clutter from `app/layout.tsx`), Zero Named Businesses & Matching Showcase Previews, Human Restrained Copy, Subpage Architecture, and Mobile Ergonomics.
> 3. **`docs/IMPLEMENTATION_PLAN.md`** — Proof Integrity & Anonymisation Doctrine, Zero Public Pricing Policy (`/pricing` → `/book`), and Private Admin Quote Suite.
> 4. **`Implementation/ADMIN_DASHBOARD_AND_OUTREACH_AUTOMATION_PLAN.md`** — P0 SSR Client Directory Overhaul (eliminating the `"Syncing directory profiles..."` hang permanently) & Full Admin Route Audit.

This directory also archives historical plans, brand transition logs, and system component specs for reference.

---

## 🏛️ Directory Organisation

```
Implementation/
├── Website/                                # Public marketing website, prototypes, booking & copy
│   ├── AI_AUTOMATION_AGENCY_TRANSFORMATION_PLAN.md
│   ├── AI_VOICE_OPERATIONS_RETAINER_TRANSFORMATION_PLAN.md
│   ├── BESPOKE_STUDIO_ANTI_AI_POSITIONING_PLAN.md
│   ├── BOOKING_AND_CONTACT_FORM_CONVERSION_FLOW_PLAN.md
│   ├── CALENDLY_IFRAME_MIGRATION_PLAN.md
│   ├── CALENDLY_INTEGRATION_PLAN.md
│   ├── CONCIERGE_FALLBACK_ERROR_HANDLING_PLAN.md
│   ├── CONSTRUCTION_AND_HIGH_TICKET_TRADES_PIVOT_PLAN.md
│   ├── DEDICATED_STRATEGY_BOOKING_PAGE_PLAN.md
│   ├── FULL_SITE_NAVY_GOLD_ROLLOUT_PLAN.md
│   ├── HEADER_NAVBAR_AND_TAB_TITLES_OPTIMIZATION_PLAN.md
│   ├── INTERACTIVE_LINKS_AUDIT_AND_FOOTER_FIXES_PLAN.md
│   ├── LANDING_PAGE_STREAMLINING_AND_FLAGSHIP_SANDBOX_PLAN.md
│   ├── LATENCY_CALCULATOR_AND_DIAGNOSTICS_ENHANCEMENTS_PLAN.md
│   ├── LOCAL_BRAND_LAUNCH.md
│   ├── MACHIAVELLIAN_REPOSITIONING_PLAN.md
│   ├── MOBILE_AUDIT_FIXES.md
│   ├── MOBILE_TABLET_DESKTOP_RESPONSIVENESS_PLAN.md
│   ├── MULTI_PAGE_ROUTING_AND_ARCHITECTURE_PLAN.md
│   ├── OPTION_2_LOCAL_BUSINESS_AUTOMATION_PLAN.md
│   ├── OUTCOMES_FIRST_REPOSITIONING_AND_MESSAGING_PLAN.md
│   ├── PORTFOLIO_CAROUSEL_AND_REAL_SCREENSHOTS_PLAN.md
│   ├── PORTFOLIO_INTEGRATION_BRAINSTORM.md
│   ├── PORTFOLIO_MAINTENANCE_INTERCEPT_MODAL_PLAN.md
│   ├── PORTFOLIO_PROTOTYPES_AND_DISCLAIMER_PLAN.md
│   ├── PORTFOLIO_PROTOTYPE_PREVIEW_MODAL_PLAN.md
│   ├── PROCESS_SECTION_4_STEP_ALIGNMENT_PLAN.md
│   ├── REVERSIBLE_SCROLL_ANIMATIONS_PLAN.md
│   ├── SITE_DESIGN_UX_IMPROVEMENTS.md
│   ├── SITE_INTEGRITY_AND_HONESTY_AUDIT_PLAN.md
│   ├── SOCIAL_MEDIA_HANDLES_INTEGRATION_PLAN.md
│   ├── SOVEREIGN_REBRANDING_PLAN.md
│   ├── TERMS_AND_PRIVACY_REDESIGN_PLAN.md
│   ├── UI_IMPROVEMENTS_AND_BUTTON_AUDIT_PLAN.md
│   ├── UK_PHONE_VALIDATION_IMPLEMENTATION_PLAN.md
│   ├── UNIVERSAL_LOCAL_BUSINESS_COPY_OVERHAUL_PLAN.md
│   ├── WEBSITE_IMPROVEMENTS_BRAINSTORM.md
│   └── WORKFLOW_UI_AND_CONTACT_STANDARDIZATION_PLAN.md
├── Admin dashboard/                        # Admin Command Center, CRM & webhook telemetry
│   ├── ADMIN_CMS_AND_FRONTEND_SYNC_PLAN.md
│   ├── ADMIN_COMMAND_CENTER_AND_BACKEND_OPTIMIZATIONS_PLAN.md
│   ├── ADMIN_DASHBOARD_AND_LEAD_PIPELINE_OVERHAUL_PLAN.md
│   ├── ADMIN_DASHBOARD_REDESIGN_PLAN.md
│   ├── ADMIN_DASHBOARD_SECURITY_AND_RLS_FIXES_2026_06_29.md
│   ├── CLIENT_HEALTH_STATUS_AND_READ_TRACKING_PLAN.md
│   ├── CMS_BACKEND_TO_FRONTEND_SYNC_PLAN.md
│   ├── DYNAMIC_PRICING_CMS_DATA_LAYER_PLAN.md
│   ├── P0_BACKEND_INTEGRITY_AND_PIPELINE_HYGIENE_PLAN.md
│   ├── REPOSITIONING_AND_DESIGN_SYSTEM_OVERHAUL_PLAN.md
│   ├── SUPABASE_BACKEND_AND_ADMIN_SYSTEM_PLAN.md
│   └── UNIFIED_PRICING_MANAGER_PAGE_PLAN.md
├── Client dashboard/                       # Client project war room & asset management
│   ├── CHAT_MESSAGE_UNSEND_AND_NOTIFICATIONS_PLAN.md
│   ├── CLIENT_DASHBOARD_REFINEMENT_PLAN.md
│   ├── CLIENT_DASHBOARD_UX_REFINEMENT_PLAN.md
│   ├── CLIENT_OPERATIONS_CENTER_ROADMAPS_AND_VAULT_PLAN.md
│   └── PORTAL_TOUR_ENHANCEMENT_PLAN.md
├── User dashboard/                         # End-user self-service portal
│   └── USER_DASHBOARD_SIDEBAR_BOOKING_AND_NOTIFICATIONS_PLAN.md
└── General/                                # Core architecture, branding strategy, audits & metadata
    ├── AGENCY_REVENUE_SCALE_AND_SYSTEMS_BLUEPRINT.md
    ├── BACKEND_SYSTEMS_EVOLUTION_PLAN.md
    ├── BRANDING_AND_META_CORRECTION_PLAN.md
    ├── BRANDING_AND_THEME_STRATEGY.md
    ├── COMPETITOR_UPGRADE_AND_POSITIONING_PLAN.md
    ├── CYAN_SLATE_NAVY_COLOR_UNIFICATION_PLAN.md
    ├── DISCORD_STYLE_PORTAL_HUB_AND_DASHBOARDS_PLAN.md
    ├── EMAIL_COPY_FEATURE.md
    ├── IMPLEMENTATION_METADATA.md
    ├── LUXURY_CONSULTANCY_REBRAND_PLAN.md
    ├── OPERATIONS_INFRASTRUCTURE_PLAN.md
    ├── PHASE_1_AUTH_PROFILES.md
    ├── POST_COMMIT_AUDIT.md
    ├── POST_IMPLEMENTATION_INTEGRITY_AUDIT_PLAN.md
    ├── PRICING_SYSTEM_PROOF_INTEGRITY_AND_ADMIN_QUOTE_SUITE_PLAN.md
    ├── SENTRY_GUIDE.md
    ├── STRATEGIC_REDESIGN_MASTER_PLAN.md
    ├── UNIFIED_BRAND_OVERHAUL_PLAN.md
    └── UNIFIED_NAVY_GOLD_MASTER_PLAN.md
```

---

## 🏛️ Canonical Brand Tokens

* **Canvas Charcoal**: `#09090B` (Primary canvas background)
* **Surface Charcoal**: `#111115` (Cards, dialogs & containers)
* **Elevated Charcoal**: `#18181F` (Input fields, dropdowns & elevated surfaces)
* **Tech Accent Gold**: `#DCAE53` (Primary CTA buttons, badges & active states)
* **Border Line**: `border-slate-800` / `border-[#DCAE53]/30` (Hairline separation)
* **Emblem Mark**: Geometric Hourglass/Bowtie MW Mark (`/public/Logo1.jpeg` & `/public/Logo2.jpeg`)
* **Typography**: Geometric sans-serif (`Inter`, `Geist`) and monospace (`Geist Mono`). Zero serif fonts.

