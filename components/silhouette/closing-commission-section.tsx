"use client"

import Image from "next/image"
import Link from "next/link"
import { motion } from "framer-motion"
import { ArrowUpRight } from "lucide-react"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"

const REVEAL_EASE = [0.16, 1, 0.3, 1] as const

export function ClosingCommissionSection({
  content = DEFAULT_HOMEPAGE_CONTENT.closingCta,
}: {
  content?: HomepageContent["closingCta"]
}) {
  return (
    <section
      id="contact"
      data-hud-section
      data-hud-label="Commission"
      className="relative bg-[#04060A] border-t border-white/[0.06] min-h-[82svh] flex items-center justify-center py-28 sm:py-36 px-5 sm:px-[clamp(24px,4.5vw,88px)] overflow-hidden"
    >
      {/* Full-bleed twilight City of London architectural backdrop */}
      <div className="absolute inset-0 pointer-events-none select-none">
        <Image
          src="/images/cinema/london-obsidian.webp"
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-center opacity-35"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-b from-[#04060A] via-[#04060A]/65 to-[#04060A]"
        />
        {/* Overhead champagne gold spotlight cone */}
        <div
          aria-hidden="true"
          className="absolute left-1/2 top-0 -translate-x-1/2 w-[760px] h-[520px]"
          style={{
            background:
              "radial-gradient(ellipse at 50% 0%, rgba(212,175,55,0.16) 0%, rgba(212,175,55,0.04) 45%, transparent 72%)",
          }}
        />
      </div>

      <div className="relative z-10 max-w-3xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-3 mb-6"
        >
          <span className="h-[1px] w-7 bg-[#D4AF37]/70" aria-hidden="true" />
          <span className="font-mono text-[10px] tracking-[0.28em] uppercase text-[#D4AF37]">
            07 &middot; Private Commission
          </span>
          <span className="h-[1px] w-7 bg-[#D4AF37]/70" aria-hidden="true" />
        </motion.div>

        <motion.h2
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.8, ease: REVEAL_EASE }}
          className="font-serif font-normal text-[clamp(2.6rem,5.4vw,4.9rem)] leading-[1.04] tracking-[-0.015em] text-[#F4F1EA] mb-6"
        >
          Commission your{" "}
          <span className="italic text-[#D4AF37]">complete system.</span>
        </motion.h2>

        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="font-sans text-[15px] sm:text-[16px] leading-[1.8] text-[#F4F1EA]/70 max-w-[46ch] mx-auto mb-11"
        >
          {(
            content.body ||
            "Tell us where enquiries are leaking or what needs replacing. We will audit your current setup and walk you through a working prototype on a brief private call."
          ).replace(/—/g, ", ")}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.7, delay: 0.14 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href={content.primaryCtaHref || "/book"}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-8 py-3.5 bg-[#D4AF37] text-[#04060A] font-mono text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-[#e5c55a] transition-colors"
          >
            <span>{content.primaryCtaText || "Book a Private Consultation"}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>

          <Link
            href={content.secondaryCtaHref || "/qualify"}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-8 py-3.5 border border-white/20 bg-white/[0.03] backdrop-blur-sm text-[#F4F1EA] font-mono text-[11px] uppercase tracking-[0.22em] hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-colors"
          >
            <span>{content.secondaryCtaText || "Request a Free Prototype"}</span>
          </Link>
        </motion.div>

        <p className="mt-10 font-mono text-[10px] uppercase tracking-[0.24em] text-[#F4F1EA]/40">
          London &amp; Midlands &middot; Direct Founder Engineering &middot; Full Ownership
        </p>
      </div>
    </section>
  )
}
