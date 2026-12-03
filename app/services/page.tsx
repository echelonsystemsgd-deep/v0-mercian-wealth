import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ViewportHUD } from "@/components/hud/viewport-hud"
import { ServicesArchitecture } from "@/components/subpages/services-architecture"
import {
  getFaqsContent,
  getHomepageContent,
  getScopesAndEstimator,
} from "@/lib/cms"
import { SITE_COPY } from "@/lib/site-copy"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: SITE_COPY.metadata.services.title,
  description: SITE_COPY.metadata.services.description,
  alternates: {
    canonical: "https://mercianwealth.com/services",
  },
  openGraph: {
    title: SITE_COPY.metadata.services.title,
    description: SITE_COPY.metadata.services.description,
    url: "https://mercianwealth.com/services",
    siteName: "Mercian Wealth",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth | Bespoke Architecture, Storefronts & Automation Systems",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_COPY.metadata.services.title,
    description: SITE_COPY.metadata.services.description,
    images: ["/og-image.jpg"],
    creator: "@mercianwealth",
  },
}

export default async function ServicesPage() {
  const [scopesConfig, faqs, cms] = await Promise.all([
    getScopesAndEstimator(),
    getFaqsContent(),
    getHomepageContent(),
  ])

  const serviceSchema = {
    "@context": "https://schema.org",
    "@type": "Service",
    "@id": "https://mercianwealth.com/services#service",
    name: "Bespoke Digital Architecture & Operational Automation",
    provider: {
      "@id": "https://mercianwealth.com/#organization",
    },
    serviceType: "Digital Storefront, Lead Management & Operational Systems",
    areaServed: {
      "@type": "Country",
      name: "United Kingdom",
    },
    description:
      "Bespoke high-converting websites, 45-second enquiry triage, automated quote follow-up engines, client portals, and executive KPI dashboards.",
  }

  return (
    <main className="min-h-screen bg-[#030206] text-white overflow-x-clip font-sans selection:bg-[#d4af37] selection:text-black relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceSchema) }}
      />
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 65% 45% at 75% 15%, rgba(124, 58, 237, 0.11) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 15% 75%, rgba(212, 175, 55, 0.05) 0%, transparent 65%)",
        }}
        aria-hidden="true"
      />
      <ViewportHUD totalSections={10} />
      <Navbar />
      <ServicesArchitecture scopesConfig={scopesConfig} faqs={faqs.services} />
      <Footer content={cms.footer} />
    </main>
  )
}
