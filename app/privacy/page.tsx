import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ViewportHUD } from "@/components/hud/viewport-hud"

export const metadata: Metadata = {
  title: "Privacy Notice · Mercian Wealth",
  description:
    "How Mercian Wealth handles, processes, and safeguards enterprise and personal data under UK GDPR standards.",
  alternates: {
    canonical: "https://mercianwealth.com/privacy",
  },
  openGraph: {
    title: "Privacy Notice · Mercian Wealth",
    description:
      "How Mercian Wealth handles, processes, and safeguards enterprise and personal data under UK GDPR standards.",
    url: "https://mercianwealth.com/privacy",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
  },
}

const SECTIONS = [
  {
    num: "01",
    title: "Data Controller & UK GDPR Scope",
    body: "Mercian Wealth (United Kingdom) acts as data controller for enquiries, diagnostic audits, and portal authentication records submitted directly through mercianwealth.com. We process personal and business data strictly under UK GDPR and the Data Protection Act 2018.",
  },
  {
    num: "02",
    title: "Information We Collect",
    body: "We only collect details you intentionally provide: your name, work email, telephone number, business name, website URL, and project scope submitted via our booking, dispatch, or portal flows. We never purchase third-party data lists for profiling visitors.",
  },
  {
    num: "03",
    title: "Zero Ad-Tracker Policy & Local Processing",
    body: "We do not deploy invasive cross-site advertising pixels or sell visitor behaviour. Interactive 3D WebGL visuals run locally inside your browser without transmitting graphics telemetry. Essential cookies and local storage are used strictly for authenticated portal sessions.",
  },
  {
    num: "04",
    title: "Security Architecture & Row-Level Isolation",
    body: "Client records, quotes, and operational portal data are encrypted in transit (TLS 1.3) and at rest (AES-256) on isolated PostgreSQL databases protected by strict Row-Level Security (RLS). Client business data is never used to train public AI models.",
  },
  {
    num: "05",
    title: "Your Rights & Direct Requests",
    body: "You may request access, correction, export, or permanent erasure of your personal records at any time by emailing info@mercianwealth.com. All verified requests are completed within statutory UK GDPR timeframes.",
  },
]

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#030206] text-white overflow-x-clip font-sans selection:bg-[#d4af37] selection:text-black relative">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 50% 10%, rgba(124, 58, 237, 0.10) 0%, transparent 65%)",
        }}
        aria-hidden="true"
      />
      <ViewportHUD totalSections={1} />
      <Navbar />

      <section
        data-hud-section
        className="relative z-10 pt-28 sm:pt-36 pb-20 sm:pb-28 px-5 sm:px-12 lg:px-20 max-w-4xl mx-auto"
      >
        <div className="mb-12 pb-8 border-b border-white/10">
          <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#d4af37] uppercase block mb-4">
            + LEGAL DISCLOSURE &amp; SOVEREIGN PRIVACY
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl font-bold uppercase text-white tracking-tight mb-4">
            PRIVACY <span className="text-[#d4af37]">NOTICE.</span>
          </h1>
          <p className="font-mono text-xs text-zinc-400">
            Last updated: December 2026 · Jurisdiction: England &amp; Wales (UK GDPR)
          </p>
        </div>

        <div className="space-y-6">
          {SECTIONS.map((sec) => (
            <div
              key={sec.num}
              className="p-6 sm:p-7 bg-[#0a0614]/90 border border-white/10 space-y-2.5"
            >
              <span className="font-mono text-xs font-bold text-[#d4af37] tracking-widest">
                {sec.num}
              </span>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-white uppercase">
                {sec.title}
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                {sec.body}
              </p>
            </div>
          ))}
        </div>
      </section>

      <Footer />
    </main>
  )
}
