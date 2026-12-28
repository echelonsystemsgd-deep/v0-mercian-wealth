import { Navbar } from "@/components/navbar"
import { Hero } from "@/components/hero"
import {
  ApproachSection,
  StorefrontsSection,
  AutomationSection,
  TriageSection,
  WorkTeaserSection,
  VerifiedReviewsBand,
  ClosingCTASection,
} from "@/components/editorial-homepage"
import { OfferMechanism } from "@/components/offer-mechanism"
import { Footer } from "@/components/footer"
import { ViewportHUD } from "@/components/hud/viewport-hud"
import { WealthParticleCore } from "@/components/three/wealth-particle-core"
import { ObsidianApertureIntro } from "@/components/cinema/obsidian-aperture-intro"
import { SmoothScroll } from "@/components/smooth-scroll"
import {
  getHomepageContent,
  getPortfolioProjects,
  getPublishedTestimonials,
} from "@/lib/cms"
import type { Metadata } from "next"

export const revalidate = 3600

export const metadata: Metadata = {
  title: "Bespoke Software, Websites & Automation | Mercian Wealth",
  description:
    "We engineer bespoke websites, instant enquiry automation, and custom internal software around UK businesses, turning enquiries into booked revenue.",
  alternates: {
    canonical: "https://mercianwealth.com",
  },
  openGraph: {
    title: "Bespoke Software, Websites & Automation | Mercian Wealth",
    description:
      "We engineer bespoke websites, instant enquiry automation, and custom internal software around UK businesses, turning enquiries into booked revenue.",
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
    title: "Bespoke Software, Websites & Automation | Mercian Wealth",
    description:
      "We engineer bespoke websites, instant enquiry automation, and custom internal software around UK businesses, turning enquiries into booked revenue.",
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
    <main className="min-h-screen bg-[#030206] text-white overflow-x-clip font-sans selection:bg-[#b794f6] selection:text-black relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": "https://mercianwealth.com/#webpage",
            url: "https://mercianwealth.com",
            name: "Mercian Wealth | Bespoke Website Design & Development",
            description:
              "Bespoke digital experiences designed around your business, strengthening your online presence and turning visitors into meaningful enquiries.",
          }),
        }}
      />

      {/* Chapter 00 · 1.35s Obsidian Aperture Reveal (First visit per session only) */}
      <ObsidianApertureIntro />

      {/* Lenis Smooth Scroll Engine (Desktop) */}
      <SmoothScroll />

      {/* Persistent Full-Viewport 3D WebGL Canvas (Silk-Nebula + 6-Stage Morphing Particle Sculptures) */}
      <WealthParticleCore />

      {/* Global Viewport HUD & Interactive 2027 Vertical Chapter Rail */}
      <ViewportHUD totalSections={8} />

      {/* Persistent Minimalist Single-Row Navigation */}
      <Navbar />

      {/* 8 Unified Choreographed WebGL Morph Sections Hydrated Live from CMS */}
      <div className="relative z-10">
        {/* SEC 01 · Hero (Stage 0 MW Crest · apertura) */}
        <Hero content={cms.hero} />

        {/* SEC 02 · Approach (Stage 0 MW Crest glides right · glide) */}
        <ApproachSection content={cms.approach} />

        {/* SEC 03 · 01 — Websites and Experiences (Stage 1 3D Storefront Window · riva) */}
        <StorefrontsSection content={cms.websites} />

        {/* SEC 04 · 02 — Automation (Stage 2 Interlocking Counter-Rotating Gears · valle) */}
        <AutomationSection content={cms.automation} />

        {/* SEC 05 · 03 — Intelligence & AI (Stage 3 Trio of 4-Pointed AI Stars · cielo) */}
        <TriageSection content={cms.intelligence} />

        {/* SEC 06 · 04 — Selected Work (Stage 4 Double Ring + 3D Arc Portfolio Stage + Ruler Dial · galleria) */}
        <WorkTeaserSection content={cms.workTeaser} projects={featuredProjects} />

        {/* SEC 07 · 05 — Method (Stage 5 Architectural Grid · alto) */}
        <OfferMechanism content={cms.method} />

        {/* Optional Verified Client Reviews (Strictly Hidden When 0 Published or Disabled) */}
        <VerifiedReviewsBand
          meta={reviews.meta}
          items={reviews.items}
          googleProfileUrl={cms.footer.googleProfileUrl}
        />

        {/* SEC 08 · 06 — Let's Talk (Stage 0 Centered MW Crest Beacon · chiusura) */}
        <ClosingCTASection content={cms.closingCta} />
      </div>

      {/* Sophisticated Luxury Footer */}
      <Footer content={cms.footer} />
    </main>
  )
}
