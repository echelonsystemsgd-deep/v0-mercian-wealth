"use client"

import { useState } from "react"
import Link from "next/link"
import { motion, AnimatePresence } from "framer-motion"
import { ArrowRight, ChevronDown } from "lucide-react"
import type { FaqItem, HomepageContent } from "@/lib/cms-defaults"

const COMMITMENTS = [
  {
    number: "01",
    label: "TIME",
    title: "Fast Delivery Without Cutting Corners",
    desc: "We build with tight, senior engineering workflows so bespoke websites, enquiry systems, and client portals ship in weeks—without bloated agency delays.",
  },
  {
    number: "02",
    label: "QUALITY",
    title: "Bespoke Craft Over Generic Templates",
    desc: "Every layout, typography scale, automated message, and dashboard is designed specifically around your brand. Never robotic, never off-the-shelf.",
  },
  {
    number: "03",
    label: "COST",
    title: "Built to Outperform Extra Payroll & SaaS Rent",
    desc: "Instead of stacking 10 monthly subscriptions or adding manual admin payroll, you invest in unified software you own that runs around the clock.",
  },
  {
    number: "04",
    label: "OWNERSHIP",
    title: "100% Direct Ownership & UK Hosting",
    desc: "You retain full ownership of your domain, repository, and client data under UK GDPR standards. Zero vendor lock-in.",
  },
]

const METHOD_STAGES = [
  {
    phase: "PHASE 01",
    title: "Listen",
    desc: "Auditing your live business across all 7 stages—pinpointing where enquiries leak and which bottleneck sits closest to immediate revenue.",
  },
  {
    phase: "PHASE 02",
    title: "Plan",
    desc: "Architecting the visual identity, conversion flow, automated follow-up logic, and exact cloud integration schema before writing production code.",
  },
  {
    phase: "PHASE 03",
    title: "Build",
    desc: "Engineering sub-second interfaces, interactive estimators, instant dispatch workflows, and executive dashboards verified across desktop and mobile.",
  },
  {
    phase: "PHASE 04",
    title: "After Launch",
    desc: "Deploying directly onto your own infrastructure with executive handover, live KPI telemetry, and ongoing iterative expansion.",
  },
]

const FAQS = [
  {
    q: "Who actually builds our system?",
    a: "One dedicated director leads your discovery, architecture, engineering, and deployment from start to finish. You never get handed off to junior account managers or outsourced freelancers.",
  },
  {
    q: "Why combine luxury web design with operational automation?",
    a: "A stunning website that leaves enquiries sitting in an inbox for 48 hours wastes money—and great automation behind an outdated website fails to earn trust. Combining both disciplines closes the entire Hourglass.",
  },
  {
    q: "Which businesses do you work with?",
    a: "UK commercial firms where each client relationship carries meaningful value—including accountancy & tax practices, construction & fit-out specialists, private clinics, and high-ticket local service leaders.",
  },
  {
    q: "How do engagements start?",
    a: "Every engagement starts with a focused 7-stage diagnostic review. We identify the highest-leverage leak first and scope one surgical build with clear outcomes.",
  },
]

interface AboutPhilosophyProps {
  methodPhases?: HomepageContent["method"]["phases"]
  faqs?: FaqItem[]
}

export function AboutPhilosophy({ methodPhases, faqs }: AboutPhilosophyProps = {}) {
  const [openFaq, setOpenFaq] = useState<number | null>(0)
  const phases = methodPhases && methodPhases.length > 0 ? methodPhases : METHOD_STAGES
  const faqList = faqs && faqs.length > 0 ? faqs : FAQS

  return (
    <div className="relative z-10">
      {/* SEC 01: HERO */}
      <section
        data-hud-section
        className="relative pt-28 sm:pt-36 pb-16 sm:pb-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto"
      >
        <div className="max-w-3xl">
          <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#d4af37] uppercase block mb-4">
            + 04 — HOW WE WORK
          </span>
          <h1 className="font-serif text-3xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight text-white leading-[1.06] mb-6">
            ONE DIRECTOR, <span className="text-[#d4af37]">ZERO HAND-OFFS.</span>
          </h1>
          <p className="font-sans text-sm sm:text-base text-zinc-300 max-w-2xl leading-relaxed">
            Mercian Wealth bridges the gap between design studios that ignore operations and automation contractors who build clunky tools. Based in Berkshire, working with UK businesses that want clear craft and dependable software.
          </p>
        </div>
      </section>

      {/* SEC 02: TWO DISCIPLINES */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
            + TWO DISCIPLINES
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
            DESIGN AUTHORITY MEETS <span className="text-[#d4af37]">SYSTEMS ENGINEERING.</span>
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-6 sm:p-8 bg-[#0a0614]/90 border border-white/10 bracket-card space-y-4">
            <span className="font-mono text-[10px] tracking-widest text-[#d4af37] uppercase block">
              DISCIPLINE 01 · FRONT-END AUTHORITY
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-white uppercase">
              Experiences That Command Immediate Trust
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Before a prospective client ever speaks to you, they judge your competence in three seconds on their phone. We build sub-second bespoke websites, interactive calculators, and conversion architecture that position you as the undisputed leader in your market.
            </p>
          </div>

          <div className="p-6 sm:p-8 bg-[#0a0614]/90 border border-[#b794f6]/25 bracket-card space-y-4">
            <span className="font-mono text-[10px] tracking-widest text-[#b794f6] uppercase block">
              DISCIPLINE 02 · BACKEND INFRASTRUCTURE
            </span>
            <h3 className="font-serif text-xl sm:text-2xl font-bold text-white uppercase">
              Autonomous Engines That Never Drop a Lead
            </h3>
            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Behind the storefront, we wire instant enquiry triage, automated quote chasing, client progress portals, and live owner intelligence—closing both the Hourglass and the Untouched Half so growth never breaks your team.
            </p>
          </div>
        </div>
      </section>

      {/* SEC 03: OUR COMMITMENTS */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
            + OUR COMMITMENTS
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
            ENGINEERED AROUND <span className="text-[#d4af37]">TIME, QUALITY &amp; COST.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 gap-5 sm:gap-6">
          {COMMITMENTS.map((c) => (
            <div
              key={c.number}
              className="p-6 sm:p-7 bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/45 transition-all space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-2xl font-bold text-[#d4af37]">{c.number}</span>
                <span className="px-2.5 py-1 bg-[#030206] border border-white/10 font-mono text-[9px] text-[#b794f6] tracking-widest uppercase">
                  [ {c.label} ]
                </span>
              </div>
              <h3 className="font-serif text-lg sm:text-xl font-bold text-white uppercase">
                {c.title}
              </h3>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">{c.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SEC 04: THE METHOD */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
            + THE METHOD
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
            ONE MOVE <span className="text-[#d4af37]">AT A TIME.</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
          {phases.map((m) => (
            <div key={m.phase} className="p-5 sm:p-6 bg-[#0a0614]/90 border border-white/10 space-y-3">
              <span className="font-mono text-[10px] font-bold text-[#d4af37] tracking-widest uppercase block">
                {m.phase}
              </span>
              <h3 className="font-serif text-lg font-bold text-white uppercase">{m.title}</h3>
              <p className="text-xs text-zinc-400 leading-relaxed">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* SEC 05: FAQ */}
      <section
        data-hud-section
        className="relative py-16 sm:py-24 px-5 sm:px-12 lg:px-20 max-w-5xl mx-auto border-t border-white/[0.06]"
      >
        <div className="mb-10">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block mb-2">
            + THE QUESTIONS EVERYONE ASKS
          </span>
          <h2 className="font-serif text-2xl sm:text-4xl font-bold uppercase text-white">
            NO AGENCY <span className="text-[#d4af37]">FOG.</span>
          </h2>
        </div>

        <div className="space-y-3">
          {faqList.map((item, idx) => {
            const isOpen = openFaq === idx
            return (
              <div key={item.q} className="bg-[#0a0614]/90 border border-white/10">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 p-5 text-left cursor-pointer"
                >
                  <span className="font-serif text-sm sm:text-base font-bold text-white uppercase tracking-wide">
                    {item.q}
                  </span>
                  <ChevronDown
                    size={16}
                    className={`text-[#d4af37] shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22 }}
                      className="overflow-hidden"
                    >
                      <p className="px-5 pb-5 text-xs sm:text-sm text-zinc-300 leading-relaxed border-t border-white/5 pt-4">
                        {item.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )
          })}
        </div>
      </section>

      {/* SEC 06: CLOSING CTA */}
      <section
        data-hud-section
        className="relative py-20 sm:py-28 px-5 sm:px-12 lg:px-20 text-center border-t border-white/[0.06]"
      >
        <div className="max-w-2xl mx-auto space-y-6">
          <span className="font-mono text-xs font-semibold tracking-widest text-[#d4af37] uppercase block">
            + DIRECT ACCESS
          </span>
          <h2 className="font-serif text-3xl sm:text-5xl font-bold uppercase text-white">
            <span className="text-[#d4af37]">LET&apos;S TALK.</span>
          </h2>
          <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
            Speak directly with the director who will architect and ship your system.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <Link
              href="/book"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-black font-mono font-bold text-xs uppercase tracking-wider chamfered"
            >
              <span>Start a Conversation</span>
              <ArrowRight size={14} />
            </Link>
            <Link
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 bg-[#0a0614] hover:bg-[#130a24] text-zinc-200 border border-white/15 font-mono text-xs uppercase tracking-wider"
            >
              <span>Send an Enquiry</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
