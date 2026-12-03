import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ViewportHUD } from "@/components/hud/viewport-hud"
import { AboutPhilosophy } from "@/components/subpages/about-philosophy"
import { getFaqsContent, getHomepageContent } from "@/lib/cms"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "How We Work & Architecture · Mercian Wealth",
  description:
    "One director, zero hand-offs. Why bespoke conversion infrastructure and autonomous operations outperform fragmented agency stacks.",
  alternates: {
    canonical: "https://mercianwealth.com/about",
  },
  openGraph: {
    title: "How We Work & Architecture · Mercian Wealth",
    description:
      "One director, zero hand-offs. Bespoke digital storefronts and automated commercial infrastructure engineered in Berkshire, UK.",
    url: "https://mercianwealth.com/about",
    siteName: "Mercian Wealth",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    locale: "en_GB",
    type: "website",
  },
}

export default async function AboutPage() {
  const [cms, faqs] = await Promise.all([
    getHomepageContent(),
    getFaqsContent(),
  ])

  return (
    <main className="min-h-screen bg-[#030206] text-white overflow-x-clip font-sans selection:bg-[#d4af37] selection:text-black relative">
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 70% 20%, rgba(124, 58, 237, 0.11) 0%, transparent 65%), radial-gradient(ellipse 50% 40% at 20% 80%, rgba(212, 175, 55, 0.05) 0%, transparent 65%)",
        }}
        aria-hidden="true"
      />
      <ViewportHUD totalSections={6} />
      <Navbar />
      <AboutPhilosophy methodPhases={cms.method.phases} faqs={faqs.about} />
      <Footer content={cms.footer} />
    </main>
  )
}
