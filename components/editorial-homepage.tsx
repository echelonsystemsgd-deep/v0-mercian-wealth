"use client"

import { useState, useRef } from "react"
import Link from "next/link"
import Image from "next/image"
import { motion, useScroll, useMotionValueEvent } from "framer-motion"
import { ArrowRight, ExternalLink, Star } from "lucide-react"
import { ProjectShowcaseModal } from "@/components/ui/project-showcase-modal"
import { ArcPortfolioStage } from "@/components/cinema/arc-portfolio-stage"
import { DepthSceneStage } from "@/components/cinema/depth-scene-stage"
import {
  DEFAULT_HOMEPAGE_CONTENT,
  DEFAULT_REAL_PORTFOLIO_PROJECTS,
  type HomepageContent,
  type PortfolioProject,
  type TestimonialItem,
  type TestimonialsMeta,
} from "@/lib/cms-defaults"

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 02 · APPROACH (Stage 0 MW Crest glides right, zero-box editorial left)
 * ─────────────────────────────────────────────────────────────────────────── */
export function ApproachSection({
  content = DEFAULT_HOMEPAGE_CONTENT.approach,
}: {
  content?: HomepageContent["approach"]
}) {
  return (
    <section
      id="approach"
      data-hud-section
      data-stage="crest"
      data-pos="right"
      data-cam="glide"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage mode="scene" className="relative z-10 w-full lg:max-w-[min(48vw,620px)] text-left pointer-events-auto">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase block mb-4"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.06] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {content.headlineStart}{" "}
          <span className="gold-title-glow">{content.headlineAccent}</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="font-sans text-sm sm:text-[15px] md:text-base text-[#eeede8]/80 leading-[1.7] max-w-[44ch] mb-4"
        >
          {content.paragraph1}
        </motion.p>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, delay: 0.14 }}
          className="font-sans text-sm sm:text-[15px] md:text-base text-[#a3a29d] leading-[1.7] max-w-[44ch]"
        >
          {content.paragraph2}
        </motion.p>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 03 · 01 — WEBSITES & EXPERIENCES (Stage 1 3D Wireframe Browser)
 * ─────────────────────────────────────────────────────────────────────────── */
export function StorefrontsSection({
  content = DEFAULT_HOMEPAGE_CONTENT.websites,
}: {
  content?: HomepageContent["websites"]
}) {
  return (
    <section
      id="websites"
      data-hud-section
      data-stage="browser"
      data-pos="right"
      data-cam="riva"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage mode="scene" className="relative z-10 w-full lg:max-w-[min(48vw,620px)] text-left pointer-events-auto">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase block mb-4"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.06] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {content.headlineStart}{" "}
          <span className="gold-title-glow">{content.headlineAccent}</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="font-sans text-sm sm:text-[15px] md:text-base text-[#eeede8]/80 leading-[1.7] max-w-[44ch] mb-7"
        >
          {content.body}
        </motion.p>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
          {content.tags.map((tag) => (
            <span
              key={tag}
              className="px-3.5 py-2 bg-[#0a0614]/65 backdrop-blur-md border border-white/10 font-mono text-[10px] tracking-[0.14em] text-[#eeede8]/85 uppercase text-center sm:text-left"
            >
              {tag}
            </span>
          ))}
        </div>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 04 · 02 — AUTOMATION (Stage 2 Interlocking Counter-Rotating Gears)
 * ─────────────────────────────────────────────────────────────────────────── */
export function AutomationSection({
  content = DEFAULT_HOMEPAGE_CONTENT.automation,
}: {
  content?: HomepageContent["automation"]
}) {
  return (
    <section
      id="automation"
      data-hud-section
      data-stage="gears"
      data-pos="right"
      data-cam="valle"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage mode="scene" className="relative z-10 w-full lg:max-w-[min(48vw,620px)] text-left pointer-events-auto">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase block mb-4"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.06] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {content.headlineStart}{" "}
          <span className="gold-title-glow">{content.headlineAccent}</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="font-sans text-sm sm:text-[15px] md:text-base text-[#eeede8]/80 leading-[1.7] max-w-[44ch] mb-7"
        >
          {content.body}
        </motion.p>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
          {content.tags.map((tag) => (
            <span
              key={tag}
              className="px-3.5 py-2 bg-[#0a0614]/65 backdrop-blur-md border border-white/10 font-mono text-[10px] tracking-[0.14em] text-[#eeede8]/85 uppercase text-center sm:text-left"
            >
              {tag}
            </span>
          ))}
        </div>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 05 · 03 — INTELLIGENCE & AI (Stage 3 Trio of 4-Pointed AI Stars)
 * ─────────────────────────────────────────────────────────────────────────── */
export function TriageSection({
  content = DEFAULT_HOMEPAGE_CONTENT.intelligence,
}: {
  content?: HomepageContent["intelligence"]
}) {
  return (
    <section
      id="intelligence"
      data-hud-section
      data-stage="stars"
      data-pos="right"
      data-cam="cielo"
      className="relative sm:min-h-[100svh] flex items-center py-20 sm:py-28 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none"
    >
      <DepthSceneStage mode="scene" className="relative z-10 w-full lg:max-w-[min(48vw,620px)] text-left pointer-events-auto">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase block mb-4"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, ease: REVEAL_EASE }}
          className="font-serif text-3xl sm:text-5xl lg:text-[54px] font-semibold uppercase tracking-[0.01em] text-[#eeede8] leading-[1.06] mb-6 drop-shadow-[0_4px_20px_rgba(0,0,0,0.85)]"
        >
          {content.headlineStart}{" "}
          <span className="gold-title-glow">{content.headlineAccent}</span>
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.65, delay: 0.08 }}
          className="font-sans text-sm sm:text-[15px] md:text-base text-[#eeede8]/80 leading-[1.7] max-w-[44ch] mb-7"
        >
          {content.body}
        </motion.p>
        <div className="grid grid-cols-2 sm:flex sm:flex-wrap gap-2.5">
          {content.tags.map((tag) => (
            <span
              key={tag}
              className="px-3.5 py-2 bg-[#0a0614]/65 backdrop-blur-md border border-[#b794f6]/25 font-mono text-[10px] tracking-[0.14em] text-[#eeede8]/85 uppercase text-center sm:text-left"
            >
              {tag}
            </span>
          ))}
        </div>
      </DepthSceneStage>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 06 · 04 — REAL 4-BUILD SHOWCASE + INTERACTIVE MODAL (Stage 4 Double Ring)
 * ─────────────────────────────────────────────────────────────────────────── */
export function WorkTeaserSection({
  content = DEFAULT_HOMEPAGE_CONTENT.workTeaser,
  projects = DEFAULT_REAL_PORTFOLIO_PROJECTS,
}: {
  content?: HomepageContent["workTeaser"]
  projects?: PortfolioProject[]
}) {
  const [selectedProject, setSelectedProject] = useState<PortfolioProject | null>(null)
  const [scrollSlideIdx, setScrollSlideIdx] = useState<number>(0)
  const trackRef = useRef<HTMLElement>(null)
  const displayProjects = projects.length > 0 ? projects.slice(0, 6) : DEFAULT_REAL_PORTFOLIO_PROJECTS

  // Pinned Scroll-Driven 3D Moving Slides on Desktop (lg+):
  // Scrolling through the 240vh track glides the 3D Arc Stage across all real builds automatically!
  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start start", "end end"],
  })

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (typeof window !== "undefined" && window.innerWidth < 1024) return
    const maxIdx = Math.max(0, displayProjects.length - 1)
    const nextIdx = Math.min(maxIdx, Math.max(0, Math.floor(latest * displayProjects.length)))
    if (nextIdx !== scrollSlideIdx) {
      setScrollSlideIdx(nextIdx)
    }
  })

  return (
    <>
      <section
        ref={trackRef}
        id="work"
        data-hud-section
        data-hud-label="Selected Work"
        data-stage="ring"
        data-pos="gallery"
        data-cam="galleria"
        className="relative lg:h-[240vh] pointer-events-none"
      >
        <div className="lg:sticky lg:top-0 lg:min-h-[100svh] flex flex-col justify-center py-20 sm:py-24 lg:py-16 px-4 sm:px-[clamp(24px,4.5vw,88px)] overflow-x-clip">
          <div className="relative z-10 w-full max-w-7xl mx-auto pointer-events-auto">
            <div className="max-w-2xl mx-auto text-center mb-8 sm:mb-10">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.45 }}
                className="inline-flex items-center gap-3 mb-4"
              >
                <span className="h-[1px] w-7 bg-[#D4AF37]/70" aria-hidden="true" />
                <span className="font-mono text-[10px] font-medium tracking-[0.26em] text-[#D4AF37] uppercase">
                  {content.eyebrow}
                </span>
                <span className="h-[1px] w-7 bg-[#D4AF37]/70" aria-hidden="true" />
              </motion.div>
              <motion.h2
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.35 }}
                transition={{ duration: 0.75, ease: REVEAL_EASE }}
                className="font-serif font-normal text-[clamp(2.25rem,4.4vw,4rem)] tracking-[-0.015em] text-[#F4F1EA] leading-[1.06] mb-3"
              >
                Real systems{" "}
                <span className="italic text-[#D4AF37]">we&apos;ve built.</span>
              </motion.h2>
              <p className="font-sans text-sm sm:text-[15px] text-[#F4F1EA]/65 max-w-[48ch] mx-auto leading-[1.72]">
                {content.body}
              </p>
            </div>

            {/* Pinned Scroll-Driven 3D Perspective Arc Portfolio Stage + Bottom Precision Ruler Dial */}
            <div className="mb-8">
              <ArcPortfolioStage
                projects={displayProjects}
                scrollIndex={scrollSlideIdx}
                onInspect={(project) => setSelectedProject(project)}
              />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-6">
              <Link
                href="/portfolio"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 min-h-[48px] bg-white/[0.03] hover:bg-[#D4AF37] text-[#F4F1EA] hover:text-[#04060A] border border-[#D4AF37]/45 font-mono text-[11px] uppercase tracking-[0.22em] transition-colors"
              >
                <span>{content.ctaText}</span>
              </Link>
              <Link
                href="/services#scopes"
                className="inline-flex items-center gap-2 px-3 py-2 min-h-[44px] font-mono text-[11px] uppercase tracking-[0.2em] text-[#F4F1EA]/65 hover:text-[#D4AF37] transition-colors"
              >
                <span>View Full Capabilities &amp; Scopes</span>
                <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <ProjectShowcaseModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * OPTIONAL VERIFIED CLIENT REVIEWS BAND (Strictly hidden if 0 published or OFF)
 * ─────────────────────────────────────────────────────────────────────────── */
export function VerifiedReviewsBand({
  meta,
  items,
  googleProfileUrl,
}: {
  meta: TestimonialsMeta
  items: TestimonialItem[]
  googleProfileUrl?: string
}) {
  if (!meta.show_on_homepage || items.length === 0) return null

  return (
    <section className="relative py-16 sm:py-24 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-auto border-t border-white/[0.06]">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase block mb-3">
              {meta.section_eyebrow}
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold uppercase text-white">
              {meta.section_headline}
            </h2>
          </div>
          {googleProfileUrl && (
            <a
              href={googleProfileUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-[#d4af37] hover:text-white transition-colors"
            >
              <span>Verified Google Business Profile</span>
              <ExternalLink size={12} />
            </a>
          )}
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.slice(0, 6).map((item) => (
            <div
              key={item.id}
              className="p-6 bg-[#080512]/80 backdrop-blur-md border border-white/10 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1 text-[#d4af37]">
                    {Array.from({ length: item.rating || 5 }).map((_, i) => (
                      <Star key={i} size={12} className="fill-[#d4af37]" />
                    ))}
                  </div>
                  <span className="font-mono text-[9px] uppercase tracking-widest text-zinc-400">
                    {item.source || "Direct Client"}
                  </span>
                </div>
                <p className="font-sans text-xs sm:text-sm text-zinc-200 leading-relaxed">
                  &ldquo;{item.testimonial}&rdquo;
                </p>
              </div>

              <div className="pt-4 border-t border-white/[0.07] flex items-center justify-between gap-2">
                <div>
                  <p className="font-mono text-xs font-semibold text-white">{item.client_name}</p>
                  {item.company && (
                    <p className="font-mono text-[10px] text-zinc-400">{item.company}</p>
                  )}
                </div>
                {item.review_url && (
                  <a
                    href={item.review_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-zinc-400 hover:text-[#d4af37]"
                    aria-label="Read verified review"
                  >
                    <ExternalLink size={13} />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

/* ───────────────────────────────────────────────────────────────────────────
 * SEC 08 · 06 — LET'S TALK (Stage 0 MW Crest centered above mirror floor)
 * ─────────────────────────────────────────────────────────────────────────── */
export function ClosingCTASection({
  content = DEFAULT_HOMEPAGE_CONTENT.closingCta,
}: {
  content?: HomepageContent["closingCta"]
}) {
  return (
    <section
      id="contact-cta"
      data-hud-section
      data-hud-label="Start"
      data-stage="crest"
      data-pos="center"
      data-cam="chiusura"
      className="relative sm:min-h-[92svh] flex items-center justify-center py-24 sm:py-32 px-5 sm:px-[clamp(24px,4.2vw,88px)] pointer-events-none overflow-hidden"
    >
      {/* Bespoke Rim-Lit City of London Twilight Obsidian Backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none" aria-hidden="true">
        <Image
          src="/images/cinema/london-obsidian.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-right-bottom opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#030206] via-[#030206]/45 to-[#030206]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(3,2,6,0.28)_0%,rgba(3,2,6,0.86)_75%)]" />
      </div>

      <DepthSceneStage mode="finale" className="relative z-10 max-w-2xl mx-auto text-center pointer-events-auto">
        <motion.span
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.45 }}
          className="mw-diamond font-mono text-[11px] font-medium tracking-[0.16em] text-[#eeede8]/75 uppercase inline-flex items-center mb-5"
        >
          {content.eyebrow}
        </motion.span>
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.35 }}
          transition={{ duration: 0.7, ease: REVEAL_EASE }}
          className="font-serif text-4xl sm:text-6xl lg:text-[72px] font-semibold uppercase tracking-[0.02em] text-[#eeede8] leading-[1.02] mb-6 drop-shadow-[0_6px_30px_rgba(0,0,0,0.92)]"
        >
          <span className="gold-title-glow">{content.headline}</span>
        </motion.h2>
        <p className="font-sans text-sm sm:text-base text-[#eeede8]/80 max-w-[44ch] mx-auto leading-[1.65] mb-9">
          {content.body}
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4">
          <Link
            href={content.primaryCtaHref || "/book"}
            className="inline-flex items-center justify-center gap-2.5 px-8 py-4 bg-[#d4af37] hover:bg-[#e5c158] text-[#050408] font-mono font-bold text-xs uppercase tracking-[0.14em] transition-all chamfered shadow-xl shadow-[#d4af37]/25"
          >
            <span>{content.primaryCtaText}</span>
          </Link>
          <Link
            href={content.secondaryCtaHref || "/contact"}
            className="inline-flex items-center justify-center gap-2 px-7 py-4 bg-[#0a0614]/60 hover:bg-[#130a24]/90 text-[#eeede8] border border-white/15 font-mono text-xs uppercase tracking-[0.14em] transition-all backdrop-blur-md chamfered"
          >
            <span>{content.secondaryCtaText}</span>
            <ArrowRight size={13} className="text-[#d4af37]" />
          </Link>
        </div>
      </DepthSceneStage>
    </section>
  )
}
