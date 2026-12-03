import type { Metadata } from "next"
import { Navbar } from "@/components/navbar"
import { Footer } from "@/components/footer"
import { ViewportHUD } from "@/components/hud/viewport-hud"
import { ContactDispatch } from "@/components/subpages/contact-dispatch"
import { getHomepageContent } from "@/lib/cms"
import { SITE_COPY } from "@/lib/site-copy"

export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: SITE_COPY.metadata.contact.title,
  description: SITE_COPY.metadata.contact.description,
  alternates: {
    canonical: "https://mercianwealth.com/contact",
  },
  openGraph: {
    title: SITE_COPY.metadata.contact.title,
    description: SITE_COPY.metadata.contact.description,
    url: "https://mercianwealth.com/contact",
    siteName: "Mercian Wealth",
    images: [{ url: "/og-image.jpg", width: 1200, height: 630 }],
    locale: "en_GB",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_COPY.metadata.contact.title,
    description: SITE_COPY.metadata.contact.description,
    images: ["/og-image.jpg"],
    creator: "@mercianwealth",
  },
}

export default async function ContactPage() {
  const cms = await getHomepageContent()

  const contactSchema = {
    "@context": "https://schema.org",
    "@type": "ContactPage",
    name: "Contact Mercian Wealth",
    description: "Direct correspondence with Mercian Wealth UK engineering.",
    url: "https://mercianwealth.com/contact",
    mainEntity: {
      "@type": "ProfessionalService",
      "@id": "https://mercianwealth.com/#organization",
      name: "Mercian Wealth",
      url: "https://mercianwealth.com",
      telephone: cms.footer.phone,
      email: cms.footer.email,
      image: "https://mercianwealth.com/NewLogo.png",
    },
  }

  return (
    <main className="min-h-screen bg-[#030206] text-white overflow-x-clip font-sans selection:bg-[#d4af37] selection:text-black relative">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(contactSchema) }}
      />
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 60% 45% at 25% 20%, rgba(124, 58, 237, 0.11) 0%, transparent 65%), radial-gradient(ellipse 45% 40% at 80% 75%, rgba(212, 175, 55, 0.05) 0%, transparent 65%)",
        }}
        aria-hidden="true"
      />
      <ViewportHUD totalSections={1} />
      <Navbar />
      <ContactDispatch contactInfo={cms.footer} />
      <Footer content={cms.footer} />
    </main>
  )
}
