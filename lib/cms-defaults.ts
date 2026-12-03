export type PortfolioCategory = "software" | "commerce" | "storefront" | "streaming"
export type EmbedMode = "live_iframe" | "interactive_showcase"

export interface PortfolioProject {
  id: string
  slug: string
  project_name: string
  client_name: string | null
  category: PortfolioCategory
  category_label: string
  badge_type: string
  description: string
  highlights: string[]
  tags: string[]
  metric: string
  website_link: string
  cover_image: string
  mobile_image: string
  embed_mode: EmbedMode
  sort_order: number
  is_featured: boolean
  is_archived: boolean
  under_construction: boolean
  created_at?: string
}

export interface HomepageContent {
  hero: {
    eyebrow: string
    line1: string
    line2: string
    line3: string
    subtitle: string
    primaryCtaText: string
    primaryCtaHref: string
    secondaryCtaText: string
    secondaryCtaHref: string
  }
  approach: {
    eyebrow: string
    headlineStart: string
    headlineAccent: string
    paragraph1: string
    paragraph2: string
  }
  websites: {
    eyebrow: string
    headlineStart: string
    headlineAccent: string
    body: string
    tags: string[]
  }
  automation: {
    eyebrow: string
    headlineStart: string
    headlineAccent: string
    body: string
    tags: string[]
  }
  intelligence: {
    eyebrow: string
    headlineStart: string
    headlineAccent: string
    body: string
    tags: string[]
  }
  workTeaser: {
    eyebrow: string
    headlineStart: string
    headlineAccent: string
    body: string
    ctaText: string
  }
  method: {
    eyebrow: string
    headlineStart: string
    headlineAccent: string
    phases: {
      phase: string
      title: string
      desc: string
    }[]
  }
  closingCta: {
    eyebrow: string
    headline: string
    body: string
    primaryCtaText: string
    primaryCtaHref: string
    secondaryCtaText: string
    secondaryCtaHref: string
  }
  footer: {
    email: string
    phone: string
    region: string
    googleProfileUrl: string
    googleProfileLabel: string
    copyright: string
  }
}

export interface ScopeBand {
  id: string
  index: string
  name: string
  priceRange: string
  customLabel: string
  timeline: string
  summary: string
  idealFor: string
  capabilities: string[]
  exampleProjects: string[]
  ctaText: string
  featured?: boolean
}

export interface EstimatorPreset {
  key: "manual" | "saas" | "agency" | "legacy"
  label: string
  leakageFactor: number
  monthlyToolWaste: number
}

export interface ScopesAndEstimatorConfig {
  showIndicativeRanges: boolean
  sectionEyebrow: string
  sectionHeadlineStart: string
  sectionHeadlineAccent: string
  sectionIntro: string
  phasedQuoteNote: string
  bands: ScopeBand[]
  estimatorDefaults: {
    monthlyLeads: number
    avgClientValue: number
    replyHours: number
  }
  estimatorPresets: EstimatorPreset[]
}

export interface FaqItem {
  q: string
  a: string
}

export interface FaqsContent {
  services: FaqItem[]
  about: FaqItem[]
}

export interface TestimonialItem {
  id: string
  client_name: string
  company: string | null
  testimonial: string
  badge: string | null
  profile_image: string | null
  is_featured: boolean
  is_archived: boolean
  source?: "Google Review" | "Direct Client"
  rating?: number
  review_url?: string
  created_at?: string
}

export interface TestimonialsMeta {
  show_on_homepage: boolean
  section_eyebrow: string
  section_headline: string
  sources: Record<string, "Google Review" | "Direct Client">
  ratings: Record<string, number>
  review_urls: Record<string, string>
}

export const CATEGORY_LABELS: Record<PortfolioCategory, string> = {
  software: "CUSTOM SOFTWARE",
  commerce: "3D & E-COMMERCE",
  storefront: "LUXURY STOREFRONT",
  streaming: "STREAMING & SUBSCRIPTIONS",
}

export const DEFAULT_REAL_PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "real-uk-accountancy-os",
    slug: "uk-accountancy-os",
    project_name: "UK Accountancy OS",
    client_name: "Custom Practice Operating System",
    category: "software",
    category_label: "CUSTOM SOFTWARE",
    badge_type: "LIVE PLATFORM",
    description:
      "Full bespoke operating system for UK accountancy and tax practices — combining double-entry ledger automation, Making Tax Digital VAT filing workflows, corporate tax modelling, and a unified client onboarding portal.",
    highlights: [
      "Automated double-entry ledger & reconciliation workflows",
      "Real-time UK corporation tax & dividend relief simulator",
      "MTD VAT filing readiness gates & client document chase automation",
      "Dedicated director portal replacing fragmented spreadsheets & SaaS tools",
    ],
    tags: ["CUSTOM OS", "DOUBLE-ENTRY LEDGER", "MTD READY", "CLIENT PORTAL"],
    metric: "Scope 03 · Custom Business OS",
    website_link: "https://uk-accountancy-os-prototype.vercel.app/",
    cover_image: "/work/uk-accountancy-os-desktop.jpg",
    mobile_image: "/work/uk-accountancy-os-mobile.jpg",
    embed_mode: "interactive_showcase",
    sort_order: 1,
    is_featured: true,
    is_archived: false,
    under_construction: false,
  },
  {
    id: "real-veyra-3d",
    slug: "veyra-3d-jewellery",
    project_name: "VEYRA 3D Jewellery Studio",
    client_name: "Interactive 3D Luxury E-Commerce",
    category: "commerce",
    category_label: "3D & E-COMMERCE",
    badge_type: "LIVE 3D APP",
    description:
      "Real-time 3D jewellery e-commerce storefront featuring interactive WebGL product inspection, metallic PBR material switching, smooth editorial transitions, and high-ticket bespoke checkout.",
    highlights: [
      "Real-time 3D WebGL jewellery viewer with interactive rotation & zoom",
      "Instant PBR metal & finish switching directly inside the browser",
      "Editorial luxury typography paired with fast mobile-first checkout",
      "Sub-second page transitions built in Next.js & Three.js",
    ],
    tags: ["THREE.JS / 3D PBR", "LUXURY COMMERCE", "INTERACTIVE STUDIO", "NEXT.JS"],
    metric: "Scope 02 · Interactive 3D Commerce",
    website_link: "https://veyra-premium-3-d-jewellery-e-comme.vercel.app/",
    cover_image: "/work/veyra-3d-desktop.jpg",
    mobile_image: "/work/veyra-3d-mobile.jpg",
    embed_mode: "live_iframe",
    sort_order: 2,
    is_featured: true,
    is_archived: false,
    under_construction: false,
  },
  {
    id: "real-niraj-jewellers",
    slug: "niraj-jewellers",
    project_name: "Niraj Jewellers",
    client_name: "Bespoke Fine Jewellery Storefront",
    category: "storefront",
    category_label: "LUXURY STOREFRONT",
    badge_type: "LIVE CLIENT SITE",
    description:
      "Flagship UK fine jewellery storefront engineered for instant authority on mobile and desktop — featuring live gold-rate awareness, curated bridal & heirloom collections, and private showroom appointment booking.",
    highlights: [
      "High-trust editorial storefront tailored for 22ct gold & bridal collections",
      "Live bullion & currency integration with clean product presentation",
      "Frictionless private showroom appointment & concierge enquiry flow",
      "Optimised for fast UK mobile browsing and local search discovery",
    ],
    tags: ["BESPOKE STOREFRONT", "LIVE GOLD RATES", "APPOINTMENT BOOKING", "UK RETAIL"],
    metric: "Scope 02 · Flagship Luxury Website",
    website_link: "https://www.niraj-jewellers.co.uk/",
    cover_image: "/work/niraj-jewellers-desktop.jpg",
    mobile_image: "/work/niraj-jewellers-mobile.jpg",
    embed_mode: "interactive_showcase",
    sort_order: 3,
    is_featured: true,
    is_archived: false,
    under_construction: false,
  },
  {
    id: "real-chitramtv",
    slug: "chitramtv-uk",
    project_name: "ChitramTV UK",
    client_name: "Multi-Device Streaming & Subscription Platform",
    category: "streaming",
    category_label: "STREAMING & SUBSCRIPTIONS",
    badge_type: "LIVE CLIENT SITE",
    description:
      "Complete UK subscription and streaming storefront engineered for instant multi-device plan selection, PayPal subscription checkout, channel guides, and automated customer onboarding.",
    highlights: [
      "Clean multi-device plan comparison & instant subscription checkout",
      "Direct PayPal billing integration with automated order handling",
      "Mobile-first channel discovery and customer support architecture",
      "Built for high conversion across desktop, tablet, and mobile shoppers",
    ],
    tags: ["SUBSCRIPTIONS", "PAYPAL BILLING", "MULTI-DEVICE UX", "HIGH CONVERSION"],
    metric: "Scope 02 · Subscription Platform",
    website_link: "https://www.chitramtvstreaming.co.uk/",
    cover_image: "/work/chitramtv-desktop.jpg",
    mobile_image: "/work/chitramtv-mobile.jpg",
    embed_mode: "interactive_showcase",
    sort_order: 4,
    is_featured: true,
    is_archived: false,
    under_construction: false,
  },
]

export const DEFAULT_HOMEPAGE_CONTENT: HomepageContent = {
  hero: {
    eyebrow: "WEBSITES · AUTOMATION · CUSTOM SOFTWARE",
    line1: "BESPOKE SOFTWARE.",
    line2: "BUILT TO MOVE YOUR",
    line3: "BUSINESS FORWARD.",
    subtitle:
      "We design and build custom websites, workflow automations, and internal software tailored to how your business actually operates.",
    primaryCtaText: "Book a Call ◆",
    primaryCtaHref: "/book",
    secondaryCtaText: "Explore Software",
    secondaryCtaHref: "/services",
  },
  approach: {
    eyebrow: "APPROACH",
    headlineStart: "FIRST THE WHY,",
    headlineAccent: "THEN THE CODE.",
    paragraph1:
      "Before building a single screen, we look closely at how your business wins work, replies to enquiries, and delivers for clients.",
    paragraph2:
      "Then we build the exact website, automation, or custom system that removes the bottleneck—clean, fast, and completely yours.",
  },
  websites: {
    eyebrow: "01 — WEBSITES & EXPERIENCES",
    headlineStart: "YOUR WEBSITE SHOULD",
    headlineAccent: "BRING IN BUSINESS.",
    body: "Bespoke websites, interactive 3D showcases, and booking platforms built from scratch around your brand. Fast on mobile, clear in structure, and designed to turn visitors into enquiries.",
    tags: ["Bespoke Websites", "3D & Interactive", "Booking & Portals", "Brand Craft"],
  },
  automation: {
    eyebrow: "02 — AUTOMATION",
    headlineStart: "IF IT'S REPETITIVE,",
    headlineAccent: "IT SHOULD RUN ITSELF.",
    body: "Stop copying data between spreadsheets, chasing quotes by hand, or answering the same questions every evening. We connect your calendar, CRM, and billing so routine admin happens automatically.",
    tags: ["Quote Follow-Up", "CRM & Billing Sync", "Client Updates", "Zero Double-Entry"],
  },
  intelligence: {
    eyebrow: "03 — INTELLIGENCE & AI",
    headlineStart: "PRACTICAL AI THAT",
    headlineAccent: "FITS YOUR TEAM.",
    body: "Private assistants trained on your services, pricing rules, and documents—answering enquiries within seconds, preparing drafts, and keeping a clear human review step before anything sensitive goes out.",
    tags: ["45s Enquiry Triage", "Document Assistants", "Owner KPI Briefs", "Human Review"],
  },
  workTeaser: {
    eyebrow: "04 — SELECTED WORK",
    headlineStart: "REAL SYSTEMS",
    headlineAccent: "WE'VE BUILT.",
    body: "Live UK storefronts, real-time 3D commerce studios, subscription platforms, and custom business operating systems. Click any build to inspect it up close.",
    ctaText: "View All Work ◆",
  },
  method: {
    eyebrow: "05 — METHOD",
    headlineStart: "ONE MOVE",
    headlineAccent: "AT A TIME.",
    phases: [
      {
        phase: "PHASE 01",
        title: "Listen",
        desc: "A focused call to understand your business, your clients, and the single bottleneck slowing growth down most.",
      },
      {
        phase: "PHASE 02",
        title: "Plan",
        desc: "We map out structure, design direction, and automation logic with a clear phased quote before writing code.",
      },
      {
        phase: "PHASE 03",
        title: "Build",
        desc: "Clean, fast engineering across desktop and mobile, wired directly into your calendar, payments, and daily tools.",
      },
      {
        phase: "PHASE 04",
        title: "After Launch",
        desc: "Everything deploys to your own accounts with full handover, training, and ongoing support as your business grows.",
      },
    ],
  },
  closingCta: {
    eyebrow: "06 — START A CONVERSATION",
    headline: "LET'S TALK.",
    body: "Tell us what feels slow, messy, or outdated in your business. We'll walk through your options clearly—no sales pressure, no agency fluff.",
    primaryCtaText: "Book a Call ◆",
    primaryCtaHref: "/book",
    secondaryCtaText: "Send an Enquiry",
    secondaryCtaHref: "/contact",
  },
  footer: {
    email: "info@mercianwealth.com",
    phone: "+44 7851 055929",
    region: "Berkshire & Across the United Kingdom",
    googleProfileUrl: "https://share.google/nrwvFRnDwIeWKR5mi",
    googleProfileLabel: "Google Profile",
    copyright: "Mercian Wealth. All rights reserved. United Kingdom.",
  },
}

export const DEFAULT_SCOPES_AND_ESTIMATOR: ScopesAndEstimatorConfig = {
  showIndicativeRanges: true,
  sectionEyebrow: "+ 02B — FULL CAPABILITIES & ENGAGEMENT SCOPES",
  sectionHeadlineStart: "SCOPED AROUND YOUR BUSINESS.",
  sectionHeadlineAccent: "QUOTED IN CLEAR PHASES.",
  sectionIntro:
    "Every project is scoped properly after a discovery call—because a focused landing page and a custom business operating system are not the same build. Below are typical engagement bands showing everything we can engineer for your business.",
  phasedQuoteNote:
    "All builds deploy to your own cloud accounts with 100% source ownership and phased milestone billing. No SaaS lock-in.",
  bands: [
    {
      id: "scope-focused",
      index: "SCOPE 01",
      name: "Focused Website or Quick-Win Automation",
      priceRange: "£500 – £1,500",
      customLabel: "Phase 1 · Focused Build",
      timeline: "Typical delivery: 1 – 2 weeks",
      summary:
        "Ideal when you need one sharp commercial upgrade fast—either a high-converting website presence or a high-ROI automation that immediately stops leads leaking.",
      idealFor: "Local businesses, consultants & growing UK teams fixing their first major bottleneck.",
      capabilities: [
        "Bespoke conversion landing page or sharp local business website",
        "45-second enquiry auto-triage across website, email & WhatsApp",
        "Automated Day 1 / Day 3 / Day 7 quote follow-up engine",
        "Automated Google Review capture & post-job check-in flow",
        "Single-workflow calendar, CRM, or invoicing automation bridge",
      ],
      exampleProjects: ["Conversion Landing Pages", "Enquiry Triage & Quote Chasers"],
      ctaText: "Scope a Focused Build",
      featured: false,
    },
    {
      id: "scope-platform",
      index: "SCOPE 02",
      name: "Full Storefront, 3D Showcase or Client Platform",
      priceRange: "£1,500 – £5,000",
      customLabel: "Phase 2 · Flagship Build",
      timeline: "Typical delivery: 2 – 5 weeks",
      summary:
        "Complete bespoke digital infrastructure—combining flagship brand design, interactive customer tools, payments or bookings, and connected backend automations.",
      idealFor: "Established UK brands, luxury retail, clinics, construction & subscription businesses.",
      capabilities: [
        "Multi-page flagship custom website (e.g. Niraj Jewellers)",
        "Interactive 3D WebGL product studio & configurator (e.g. VEYRA 3D)",
        "Multi-device subscription & PayPal/Stripe platform (e.g. ChitramTV UK)",
        "Interactive mobile quote/cost estimators & private booking locks",
        "Client milestone portals with automated status notifications",
        "Multi-stage sales, onboarding & operations automation suite",
      ],
      exampleProjects: ["Niraj Jewellers", "VEYRA 3D Studio", "ChitramTV UK"],
      ctaText: "Scope a Flagship Build",
      featured: true,
    },
    {
      id: "scope-os",
      index: "SCOPE 03",
      name: "Custom Business OS & Private AI Infrastructure",
      priceRange: "£5,000+",
      customLabel: "Phase 3 · Custom System",
      timeline: "Typical delivery: 4 – 10+ weeks (phased)",
      summary:
        "Full tailor-made internal operating software replacing disconnected spreadsheets and 6+ SaaS subscriptions—engineered around your exact workflows and compliance rules.",
      idealFor: "Accountancy practices, multi-partner firms & scaling UK enterprises.",
      capabilities: [
        "Bespoke Practice OS or Operations Hub (e.g. UK Accountancy OS)",
        "Custom CRM / ERP, double-entry ledgers & UK MTD / compliance gates",
        "Private AI assistants trained on company documents with human review",
        "Role-based admin, staff & client portals with audit logging",
        "Real-time executive KPI dashboards & automated weekly owner briefings",
        "End-to-end API integrations (Xero, QuickBooks, Stripe, PayPal, CRM)",
      ],
      exampleProjects: ["UK Accountancy OS", "Enterprise Internal Portals"],
      ctaText: "Scope a Custom OS",
      featured: false,
    },
  ],
  estimatorDefaults: {
    monthlyLeads: 45,
    avgClientValue: 2500,
    replyHours: 18,
  },
  estimatorPresets: [
    { key: "manual", label: "Manual & Spreadsheets", leakageFactor: 0.42, monthlyToolWaste: 280 },
    { key: "saas", label: "Disconnected SaaS Stack", leakageFactor: 0.34, monthlyToolWaste: 640 },
    { key: "agency", label: "Generic Agency Site", leakageFactor: 0.38, monthlyToolWaste: 420 },
    { key: "legacy", label: "Legacy Office Tools", leakageFactor: 0.46, monthlyToolWaste: 510 },
  ],
}

export const DEFAULT_FAQS_CONTENT: FaqsContent = {
  services: [
    {
      q: "How does pricing work—and why show indicative ranges instead of fixed packages?",
      a: "Every business operates differently. Showing indicative ranges (£500–£1,500, £1,500–£5,000, and £5,000+) gives you honest clarity upfront, while our discovery call ensures you receive an exact, fixed phased quote tailored to what you actually need.",
    },
    {
      q: "Do we need to rip out all our existing software on day one?",
      a: "Never. We review your business across all 7 operational stages, pinpoint the single highest-value bottleneck closest to revenue, and build one focused solution first with zero downtime.",
    },
    {
      q: "Do we own the codebase, website, and data once built?",
      a: "100% yes. Unlike SaaS platforms or agencies that lock your website and database behind recurring licence fees, everything deploys cleanly onto your own cloud accounts.",
    },
    {
      q: "Will automated follow-ups make our firm sound robotic?",
      a: "No. Poorly configured tools trade quality for speed. Every message, portal, and triage flow is written in your exact brand voice with clear guardrails so every prospect feels personally looked after.",
    },
    {
      q: "How quickly can the first system go live?",
      a: "Focused websites and high-ROI automations typically ship in 1–2 weeks; flagship storefronts and 3D platforms in 2–5 weeks; full custom operating systems in clearly scheduled phases.",
    },
  ],
  about: [
    {
      q: "Who actually builds our system?",
      a: "One dedicated director leads your discovery, architecture, engineering, and deployment from start to finish. You never get handed off to junior account managers or outsourced freelancers.",
    },
    {
      q: "Why combine luxury web design with operational automation?",
      a: "A stunning website that leaves enquiries sitting in an inbox for 48 hours wastes money—and great automation behind an outdated website fails to earn trust. Combining both disciplines closes the entire customer journey.",
    },
    {
      q: "Which businesses do you work with?",
      a: "UK commercial firms where each client relationship carries meaningful value—including accountancy & tax practices, luxury retail & jewellery, construction & fit-out specialists, private clinics, and subscription platforms.",
    },
    {
      q: "How do engagements start?",
      a: "Every engagement starts with a focused discovery review. We identify the highest-leverage bottleneck first and scope a clear phased build with transparent deliverables.",
    },
  ],
}

export const DEFAULT_TESTIMONIALS_META: TestimonialsMeta = {
  show_on_homepage: false,
  section_eyebrow: "CLIENT REVIEWS",
  section_headline: "WHAT CLIENTS SAY.",
  sources: {},
  ratings: {},
  review_urls: {},
}
