import { Navbar } from "@/components/navbar"
import { SilhouetteHero } from "@/components/silhouette/silhouette-hero"
import { MeasureContrastSection } from "@/components/silhouette/measure-contrast-section"
import { ExplodedCanvasStage } from "@/components/silhouette/exploded-canvas-stage"
import { CompleteCutSection } from "@/components/silhouette/complete-cut-section"
import { MethodFittingsSection } from "@/components/silhouette/method-fittings-section"
import { ClosingCommissionSection } from "@/components/silhouette/closing-commission-section"
import { WorkTeaserSection, VerifiedReviewsBand } from "@/components/editorial-homepage"
import { Footer } from "@/components/footer"
import { ViewportHUD } from "@/components/hud/viewport-hud"
import { SmoothScroll } from "@/components/smooth-scroll"
import {
  getHomepageContent,
  getPortfolioProjects,
  getPublishedTestimonials,
} from "@/lib/cms"
import type { Metadata } from "next"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Bespoke Software, Websites & Automation — Mercian Wealth",
  description:
    "We engineer bespoke websites, instant enquiry automation, and custom internal software around UK businesses—turning enquiries into booked revenue.",
  alternates: {
    canonical: "https://mercianwealth.com",
  },
  openGraph: {
    title: "Bespoke Software, Websites & Automation — Mercian Wealth",
    description:
      "We engineer bespoke websites, instant enquiry automation, and custom internal software around UK businesses—turning enquiries into booked revenue.",
    url: "https://mercianwealth.com",
    siteName: "Mercian Wealth",
    images: [
      {
        url: "/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Mercian Wealth | Bespoke Software, High-Converting Websites & Automation",
      },
    ],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Bespoke Software, Websites & Automation — Mercian Wealth",
    description:
      "We engineer bespoke websites, instant enquiry automation, and custom internal software around UK businesses—turning enquiries into booked revenue.",
    images: ["/og-image.jpg"],
    creator: "@mercianwealth",
  },
}

export default async function Home() {
  const [cms, featuredProjects, reviews] = await Promise.all([
    getHomepageContent(),
    getPortfolioProjects({ featuredOnly: true }),
    getPublishedTestimonials(),
  ])

  return (
    <main className="min-h-screen bg-[#04060A] text-[#F4F1EA] overflow-x-clip font-sans selection:bg-[#D4AF37] selection:text-[#04060A] relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": "https://mercianwealth.com/#webpage",
            url: "https://mercianwealth.com",
            name: "Mercian Wealth | Bespoke Website Design, Automation & Business OS",
            description:
              "Bespoke digital experiences, 45-second enquiry automation, and private business software engineered around UK firms.",
          }),
        }}
      />

      {/* Lenis Smooth Scroll Engine (Desktop) */}
      <SmoothScroll />

      {/* Interactive Right-Edge Vertical Chapter Rail (Zero-WebGL Editorial HUD) */}
      <ViewportHUD totalSections={7} />

      {/* Persistent Minimalist Single-Row Navigation */}
      <Navbar />

      {/* 7-Frame "The Complete Silhouette" Editorial Cinema Architecture */}
      <div className="relative z-10">
        {/* 01 / 07 · The House */}
        <SilhouetteHero content={cms.hero} />

        {/* 02 / 07 · The Measure */}
        <MeasureContrastSection content={cms.approach} />

        {/* 03 / 07 · Built on Full Architecture (Pinned Exploded 4-Layer Stage) */}
        <ExplodedCanvasStage />

        {/* 04 / 07 · The Complete Cut (4 Operational Divisions) */}
        <CompleteCutSection />

        {/* 05 / 07 · Selected Work (Interactive 3D Arc Stage + Precision Ruler Dial) */}
        <WorkTeaserSection content={cms.workTeaser} projects={featuredProjects} />

        {/* 06 / 07 · Three Fittings */}
        <MethodFittingsSection content={cms.method} />

        {/* Optional Verified Client Reviews (Strictly Hidden When 0 Published or Disabled) */}
        <VerifiedReviewsBand
          meta={reviews.meta}
          items={reviews.items}
          googleProfileUrl={cms.footer.googleProfileUrl}
        />

        {/* 07 / 07 · Private Commission */}
        <ClosingCommissionSection content={cms.closingCta} />
      </div>

      {/* Luxury Obsidian Footer */}
      <Footer content={cms.footer} />
    </main>
  )
}
