import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ViewportHUD } from "@/components/hud/viewport-hud"
import { WorkShowcase } from "@/components/subpages/work-showcase"
import { getHomepageContent, getPortfolioProjects } from "@/lib/cms"
import { SITE_COPY } from "@/lib/site-copy"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: SITE_COPY.metadata.portfolio.title,
  description: SITE_COPY.metadata.portfolio.description,
  alternates: {
    canonical: "https://mercianwealth.com/portfolio",
  },
  openGraph: {
    title: SITE_COPY.metadata.portfolio.title,
    description: SITE_COPY.metadata.portfolio.description,
    url: "https://mercianwealth.com/portfolio",
    siteName: "Mercian Wealth",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth | Live Prototypes & Client Deployments",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_COPY.metadata.portfolio.title,
    description: SITE_COPY.metadata.portfolio.description,
    images: ["/og-image.jpg"],
    creator: "@mercianwealth",
  },
}

export default async function PortfolioPage() {
  const [projects, cms] = await Promise.all([
    getPortfolioProjects(),
    getHomepageContent(),
  ])

  const portfolioSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Mercian Wealth Work & Production Systems",
    description:
      "Live UK storefronts, 3D commerce studios, subscription platforms, and bespoke business software engineered by Mercian Wealth.",
    url: "https://mercianwealth.com/portfolio",
    provider: {
      "@id": "https://mercianwealth.com/#organization",
    },
  }

  return (
    <main className="min-h-screen bg-[#030206] text-white overflow-x-clip font-sans selection:bg-[#d4af37] selection:text-black relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(portfolioSchema) }}
      />
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 25% 18%, rgba(124, 58, 237, 0.11) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 80% 75%, rgba(212, 175, 55, 0.05) 0%, transparent 65%)",
        }}
        aria-hidden="true"
      />
      <ViewportHUD totalSections={4} />
      <Navbar />
      <WorkShowcase projects={projects} />
      <Footer content={cms.footer} />
    </main>
  )
}
