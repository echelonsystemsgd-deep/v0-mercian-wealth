"use client"

import { motion } from "framer-motion"
import Link from "next/link"
import Image from "next/image"
import { ArrowRight, Phone } from "lucide-react"

// SECTION 02: THE APPROACH — Pure Floating Mid-Left Editorial Copy (MW Crest Glides Right)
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
        <div className="relative z-10 w-full lg:max-w-[min(50vw,640px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              APPROACH
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[58px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]"
          >
            <span className="gold-title-glow">FIRST</span> THE DIAGNOSIS,
            <br />
            THEN THE CODE.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-6 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
          >
            Before writing a single line of code, we diagnose your business across all 7 operational stages—isolating the exact leak costing you Time, Quality, and Cost, and engineering custom software to plug it permanently.
          </motion.p>

          <Link
            href="/services#calculator"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[#d4af37] hover:text-white transition-colors"
          >
            <span>Run the 7-Stage Leak Calculator</span>
            <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </section>
  )
}

// SECTION 03: 01 — WEBSITES & LEAD CAPTURE (3D Browser Wireframe on Right)
export function StorefrontsSection() {
  const tags = ["BESPOKE PLATFORMS", "CONVERSION ARCHITECTURE", "QUOTE CALCULATORS", "SEAMLESS INTAKE"]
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
        <div className="relative z-10 w-full lg:max-w-[min(50vw,640px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              01 — WEBSITES AND EXPERIENCES
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[58px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]"
          >
            TURN VISITORS
            <br />
            <span className="gold-title-glow">INTO ENQUIRIES.</span>
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-7 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
          >
            Sub-second bespoke storefronts, interactive scope estimators, and frictionless booking flows engineered to command instant authority and convert high-value prospects.
          </motion.p>

          {/* Cerbo-Style Translucent Pill Tags (2x2 Grid on Mobile, Flex Row on Desktop) */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.24 }}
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

// SECTION 04: 02 — AUTOMATION & QUOTE SYSTEMS (Interlocking Counter-Rotating Gears on Right)
export function AutomationSection() {
  const tags = ["45S SPEED-TO-LEAD", "QUOTE FOLLOW-UP", "CALENDAR SYNC", "CRM WEBHOOKS"]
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
        <div className="relative z-10 w-full lg:max-w-[min(50vw,640px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              02 — AUTOMATION
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[58px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]"
          >
            REPETITIVE WORK.
            <br />
            <span className="gold-title-glow">DONE BY</span> THE SYSTEM.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-7 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
          >
            Instant lead acknowledgements, automated quote chasing, live client status updates, and double-booking prevention—eliminating manual admin friction across your entire operation.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.24 }}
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

// SECTION 05: 03 — INTELLIGENCE & CUSTOM SOFTWARE (Trio of AI Diamond Stars + Upward Cielo Camera)
export function TriageSection() {
  const tags = ["PRIVATE DATA TRIAGE", "OWNER DASHBOARDS", "CLIENT PORTALS", "100% OWNED CODE"]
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
        <div className="relative z-10 w-full lg:max-w-[min(50vw,640px)] min-w-0 text-left pointer-events-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="mb-4"
          >
            <span className="cerbo-diamond font-mono text-[11px] font-medium tracking-[0.14em] text-[#eeede8]/80 uppercase">
              03 — INTELLIGENCE &amp; SOFTWARE
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.08 }}
            className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[58px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]"
          >
            SOFTWARE <span className="gold-title-glow">THAT KNOWS</span>
            <br />
            YOUR BUSINESS.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.65, delay: 0.16 }}
            className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[36ch] leading-[1.6] font-normal mb-7 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]"
          >
            Autonomous triage assistants, sovereign client portals, and real-time executive KPI dashboards trained strictly on your private rules. Final sign-off always stays with you.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.24 }}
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

// SECTION 06: 04 — SELECTED WORK (3 Perspective-Tilted Cards Over Centered Double Orbital Ring)
export function WorkTeaserSection() {
  const projects = [
    {
      title: "VANCE & PARTNERS",
      cat: "ACCOUNTANCY & TAX OS",
      desc: "Sub-second practice platform with 45-second corporate mandate triage and automated onboarding.",
      image: "/mercian-storefront-executive.jpg",
      tiltClass: "teaser-tilt-left",
    },
    {
      title: "THORNTON BUILDING",
      cat: "COMMERCIAL FIT-OUT",
      desc: "3-tap bespoke scope estimator with site-survey deposit locks and automated quote follow-up.",
      image: "/vanguard-construction-preview-real.jpg",
      tiltClass: "teaser-tilt-center",
    },
    {
      title: "AURELIA CLINIC",
      cat: "AESTHETICS & HEALTH",
      desc: "24/7 booking architecture with automated WhatsApp routing, prep reminders, and review engine.",
      image: "/aurelia-supplement-preview-real.jpg",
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
          <h2 className="font-serif text-2xl sm:text-4xl md:text-5xl lg:text-[56px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.04] mb-4 drop-shadow-[0_4px_20px_rgba(0,0,0,0.9)]">
            <span className="gold-title-glow">SYSTEMS</span> THAT REALLY WORK.
          </h2>
          <p className="font-sans text-xs sm:text-[15px] md:text-[17px] text-[#eeede8]/80 max-w-[40ch] leading-[1.6]">
            Bespoke storefronts, portals, and operational software actively deployed in UK enterprises.
          </p>
        </div>

        {/* 3-Column 3D Perspective Showcase Cards (Cerbo Inward Tilt) */}
        <div className="teaser-perspective relative z-10 grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 pointer-events-auto mb-10">
          {projects.map((proj) => (
            <Link
              key={proj.title}
              href="/portfolio"
              className={`${proj.tiltClass} group block bg-[#0a0614]/82 border border-[#d4af37]/35 hover:border-[#d4af37]/80 rounded-[4px] overflow-hidden shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-md bracket-card`}
            >
              <div className="relative aspect-[16/10] w-full bg-[#030206] overflow-hidden">
                <Image
                  src={proj.image}
                  alt={proj.title}
                  fill
                  className="object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0a0614] via-transparent to-transparent" />
              </div>
              <div className="p-5 sm:p-6 text-left">
                <span className="text-[10px] font-mono font-semibold tracking-[0.14em] text-[#d4af37] uppercase block mb-2">
                  {proj.cat}
                </span>
                <h3 className="font-serif text-base sm:text-lg font-bold text-white uppercase group-hover:text-[#d4af37] transition-colors mb-2">
                  {proj.title}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {proj.desc}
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

// SECTION 08: 06 — LET'S TALK (Centered Monumental Closing CTA Over MW Crest)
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

        <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl lg:text-[98px] font-semibold uppercase tracking-[0.01em] leading-[1.0] mb-5 select-none gold-title-glow">
          LET&apos;S TALK.
        </h2>

        <p className="font-sans text-xs sm:text-[15px] md:text-base text-[#eeede8]/80 max-w-[34ch] leading-[1.6] font-normal mb-8 drop-shadow-[0_2px_10px_rgba(0,0,0,0.95)]">
          Have a software build or operational leak in mind? Let&apos;s map out what owned infrastructure could unlock for your firm.
        </p>

        <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 mb-6 w-full sm:w-auto">
          <Link
            href="/book"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-mono font-bold text-[11px] uppercase tracking-[0.12em] transition-all chamfered shadow-xl shadow-[#d4af37]/25"
          >
            <span>Start a Conversation ◆</span>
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
