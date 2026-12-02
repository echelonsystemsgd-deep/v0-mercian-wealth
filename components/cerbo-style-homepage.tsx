"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import { ArrowRight, Phone } from "lucide-react"
import { WorkPreviewFrame, type PreviewVariant } from "@/components/ui/work-preview-frame"

// SECTION 02: APPROACH — Pure Floating Mid-Left Editorial Copy (Volumetric MW Crest Glides Right)
export function ApproachSection() {
  return (
    <section
      id="vision"
      data-hud-section
      data-stage="crest"
      data-pos="right"
      data-cam="glide"
      className="relative min-h-[72vh] lg:min-h-[145svh] px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex items-center py-16 lg:py-0">
        <div className="relative z-10 w-full lg:max-w-[min(48vw,620px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              APPROACH
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.06 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6"
          >
            <span className="gold-title-glow">FIRST</span> THE WHY,
            <br />
            THEN THE CODE.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-6"
          >
            Before writing a single line of code, we look at where your business loses time, misses enquiries, or outgrows rented tools—then build the exact software that removes the bottleneck.
          </motion.p>

          <Link
            href="/services#calculator"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4af37] hover:text-white transition-colors"
          >
            <span>Estimate Time &amp; Cost Saved</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  )
}

// SECTION 03: 01 — WEBSITES & EXPERIENCES (3D Browser Wireframe on Right)
export function StorefrontsSection() {
  const tags = ["CUSTOM WEBSITES", "BOOKING FLOWS", "QUOTE BUILDERS", "3D EXPERIENCES"]
  return (
    <section
      id="conversion"
      data-hud-section
      data-stage="browser"
      data-pos="right"
      data-cam="riva"
      className="relative min-h-[72vh] lg:min-h-[145svh] px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex items-center py-16 lg:py-0">
        <div className="relative z-10 w-full lg:max-w-[min(48vw,620px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              01 — WEBSITES AND EXPERIENCES
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.06 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6"
          >
            FROM VISITORS
            <br />
            <span className="gold-title-glow">TO ENQUIRIES.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-7"
          >
            Fast, custom-built websites, interactive quote calculators, and booking journeys designed to earn immediate trust and make reaching out effortless.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2"
          >
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-2 sm:py-[7px] bg-[#0a0614]/35 border border-[#eeede8]/15 hover:border-[#d4af37]/55 text-[#eeede8]/85 font-mono text-[9px] sm:text-[11px] tracking-[0.1em] uppercase backdrop-blur-[6px] transition-colors text-center flex items-center justify-center"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// SECTION 04: 02 — AUTOMATION (Interlocking Counter-Rotating Gears on Right)
export function AutomationSection() {
  const tags = ["INSTANT REPLIES", "QUOTE FOLLOW-UP", "CALENDAR SYNC", "CRM & INVOICING"]
  return (
    <section
      id="automation"
      data-hud-section
      data-stage="gears"
      data-pos="right"
      data-cam="valle"
      className="relative min-h-[72vh] lg:min-h-[145svh] px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex items-center py-16 lg:py-0">
        <div className="relative z-10 w-full lg:max-w-[min(48vw,620px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              02 — AUTOMATION
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.06 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6"
          >
            REPETITIVE WORK,
            <br />
            <span className="gold-title-glow">DONE BY</span> THE SYSTEM.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-7"
          >
            Instant lead acknowledgements, structured quote follow-ups, client status updates, and calendar syncing—so nothing slips through the cracks while your team works.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2"
          >
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-2 sm:py-[7px] bg-[#0a0614]/35 border border-[#eeede8]/15 hover:border-[#d4af37]/55 text-[#eeede8]/85 font-mono text-[9px] sm:text-[11px] tracking-[0.1em] uppercase backdrop-blur-[6px] transition-colors text-center flex items-center justify-center"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// SECTION 05: 03 — CUSTOM SOFTWARE & INTELLIGENCE (AI Diamond Stars + Upward Camera)
export function TriageSection() {
  const tags = ["CLIENT PORTALS", "LIVE DASHBOARDS", "AI ASSISTANTS", "OWNED CODEBASE"]
  return (
    <section
      id="systems"
      data-hud-section
      data-stage="stars"
      data-pos="right"
      data-cam="cielo"
      className="relative min-h-[72vh] lg:min-h-[145svh] px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <div className="lg:sticky lg:top-0 lg:h-screen flex items-center py-16 lg:py-0">
        <div className="relative z-10 w-full lg:max-w-[min(48vw,620px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              03 — CUSTOM SOFTWARE &amp; AI
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.06 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6"
          >
            SOFTWARE <span className="gold-title-glow">THAT KNOWS</span>
            <br />
            YOUR BUSINESS.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.65, delay: 0.14 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-7"
          >
            Dedicated client portals, private AI assistants trained on your internal rules, and clear owner dashboards—deployed onto your own infrastructure with full ownership.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.35 }}
            transition={{ duration: 0.6, delay: 0.22 }}
            className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2"
          >
            {tags.map((tag) => (
              <span
                key={tag}
                className="px-3.5 py-2 sm:py-[7px] bg-[#0a0614]/35 border border-[#eeede8]/15 hover:border-[#d4af37]/55 text-[#eeede8]/85 font-mono text-[9px] sm:text-[11px] tracking-[0.1em] uppercase backdrop-blur-[6px] transition-colors text-center flex items-center justify-center"
              >
                {tag}
              </span>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

// SECTION 06: 04 — SELECTED WORK (Honest, Matching Example Builds Over Facing Double Orbital Portal)
export function WorkTeaserSection() {
  const builds: Array<{
    title: string
    cat: string
    badge: string
    desc: string
    variant: PreviewVariant
    href: string
    tiltClass: string
  }> = [
    {
      title: "UK ACCOUNTANCY PRACTICE OS",
      cat: "CUSTOM SOFTWARE · EXAMPLE BUILD",
      badge: "01",
      desc: "Double-entry ledger platform with live tax relief simulator, client portal, and automated intake.",
      variant: "accountancy",
      href: "/portfolio",
      tiltClass: "teaser-tilt-left",
    },
    {
      title: "3D LUXURY JEWELLERY ATELIER",
      cat: "INTERACTIVE 3D · EXAMPLE BUILD",
      badge: "02",
      desc: "Scroll-scrubbed 3D showcase with real-time metallic material inspector and private viewing booking.",
      variant: "jewellery3d",
      href: "/preview/jewellery",
      tiltClass: "teaser-tilt-center",
    },
    {
      title: "MULTI-DEVICE SUBSCRIPTION PLATFORM",
      cat: "COMMERCE & UX · EXAMPLE BUILD",
      badge: "03",
      desc: "Interactive multi-room device controls, schedule widgets, and streamlined UK subscription checkout.",
      variant: "streaming",
      href: "/portfolio",
      tiltClass: "teaser-tilt-right",
    },
  ]

  return (
    <section
      id="work-teaser"
      data-hud-section
      data-stage="ring"
      data-pos="gallery"
      data-cam="galleria"
      className="relative min-h-[82vh] sm:min-h-[120svh] flex flex-col justify-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <div className="w-full max-w-[1360px] mx-auto">
        <div className="relative z-10 max-w-2xl text-left pointer-events-auto mb-10 sm:mb-12">
          <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase block mb-4">
            04 — SELECTED WORK
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-4">
            <span className="gold-title-glow">TOOLS</span> THAT REALLY WORK.
          </h2>
          <p className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[40ch] leading-[1.6]">
            Interactive storefronts, 3D showcases, and custom internal systems engineered cleanly from the ground up.
          </p>
        </div>

        {/* 3-Column 3D Perspective Showcase Cards with Bespoke Matching UI Previews */}
        <div className="teaser-perspective relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 pointer-events-auto mb-10">
          {builds.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className={`${item.tiltClass} group block bg-[#0a0614]/86 border border-[#d4af37]/30 hover:border-[#d4af37]/75 overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.68)] backdrop-blur-md bracket-card`}
            >
              <WorkPreviewFrame variant={item.variant} />
              <div className="p-5 sm:p-6 text-left">
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span className="text-[10px] font-mono font-semibold tracking-[0.14em] text-[#d4af37] uppercase">
                    {item.cat}
                  </span>
                  <span className="font-mono text-[10px] text-zinc-500">[{item.badge}]</span>
                </div>
                <h3 className="font-serif text-base sm:text-lg font-bold text-white uppercase group-hover:text-[#d4af37] transition-colors mb-2">
                  {item.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </Link>
          ))}
        </div>

        <div className="relative z-10 text-left pointer-events-auto">
          <Link
            href="/portfolio"
            className="inline-flex items-center gap-2.5 px-6 py-3 border border-[#d4af37]/55 hover:bg-[#d4af37] text-[#eeede8] hover:text-[#050408] font-mono text-[11px] font-semibold uppercase tracking-[0.12em] transition-all bg-[#0a0614]/55 backdrop-blur-md chamfered"
          >
            <span>See All Work ◆</span>
          </Link>
        </div>
      </div>
    </section>
  )
}

// SECTION 08: 06 — LET'S TALK (Centered Monumental Closing CTA Over Volumetric MW Crest)
export function ClosingCTASection() {
  return (
    <section
      id="cta"
      data-hud-section
      data-stage="crest"
      data-pos="center"
      data-cam="chiusura"
      className="relative min-h-[78vh] sm:min-h-[100svh] flex flex-col items-center justify-end pb-20 sm:pb-[15svh] pt-24 px-5 sm:px-[clamp(24px,4.2vw,88px)] text-center overflow-hidden pointer-events-none"
    >
      <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center pointer-events-auto">
        <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/80 uppercase mb-4">
          CONTACT
        </span>

        <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-[96px] font-semibold uppercase tracking-[0.01em] leading-[1.0] mb-5 select-none gold-title-glow">
          LET&apos;S TALK.
        </h2>

        <p className="font-sans text-xs sm:text-[15px] md:text-base text-[#eeede8]/80 max-w-[34ch] leading-[1.6] font-normal mb-8">
          Have a website, workflow, or custom software build in mind? Book a call and let&apos;s map out the cleanest way forward.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-6 w-full sm:w-auto">
          <Link
            href="/book"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-mono font-bold text-[11px] uppercase tracking-[0.12em] transition-all chamfered shadow-xl shadow-[#d4af37]/25"
          >
            <span>Book a Call ◆</span>
          </Link>

          <a
            href="tel:+447851055929"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#0a0614]/55 hover:bg-[#130a24]/85 text-[#eeede8] border border-[#d4af37]/40 font-mono text-[11px] uppercase tracking-[0.12em] transition-all backdrop-blur-md chamfered"
          >
            <Phone size={13} className="text-[#d4af37]" />
            <span>+44 7851 055929</span>
          </a>
        </div>

        <a
          href="mailto:info@mercianwealth.com"
          className="font-mono text-[11px] tracking-[0.14em] text-[#eeede8]/75 hover:text-[#d4af37] uppercase underline underline-offset-4 decoration-[#d4af37]/45 transition-colors"
        >
          info@mercianwealth.com
        </a>
      </div>
    </section>
  )
}
