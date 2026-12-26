"use client"

import Image from "next/image"
import Link from "next/link"
import { Mail } from "lucide-react"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"

interface FooterProps {
  content?: HomepageContent["footer"]
}

export function Footer({ content = DEFAULT_HOMEPAGE_CONTENT.footer }: FooterProps) {
  return (
    <footer
      id="site-footer"
      className="relative bg-[#030206] border-t border-white/[0.08] text-zinc-400 pt-12 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+4.5rem))] sm:pb-32 px-5 sm:px-12 lg:px-20 z-10"
    >
      <div className="max-w-7xl mx-auto flex flex-col space-y-8">
        {/* Top Row: Logo, Minimal Links, Direct Contact */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-6 border-b border-white/[0.06]">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="relative h-6 w-6 overflow-hidden shrink-0 border border-[#d4af37]/40 shadow-sm bg-[#0a0614]">
              <Image src="/NewLogo.png" alt="Mercian Wealth" fill className="object-cover" />
            </div>
            <span className="font-mono text-xs font-bold tracking-widest text-white uppercase">
              <span>MERCIAN</span> <span className="text-[#d4af37]">WEALTH</span>
            </span>
          </Link>

          <nav className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 font-mono text-[11px] uppercase tracking-wider">
            <Link href="/services" className="hover:text-white transition-colors">
              Software
            </Link>
            <Link href="/portfolio" className="hover:text-white transition-colors">
              Work
            </Link>
            <Link href="/about" className="hover:text-white transition-colors">
              About
            </Link>
            <Link href="/contact" className="hover:text-white transition-colors">
              Contact
            </Link>
            <Link href="/login" className="hover:text-[#d4af37] transition-colors">
              Login
            </Link>
          </nav>

          <div className="flex items-center gap-2 font-mono text-xs text-zinc-300">
            <Mail size={13} className="text-[#d4af37]" />
            <a
              href={`mailto:${content.email}`}
              className="hover:text-[#d4af37] transition-colors"
            >
              {content.email}
            </a>
          </div>
        </div>

        {/* Bottom Row: Legal & Verified Google Business Profile */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 font-mono text-[10px] text-zinc-500 text-center sm:text-left">
          <span>
            &copy; {Math.max(2027, new Date().getFullYear())} {content.copyright}
          </span>
          <div className="flex flex-wrap items-center justify-center gap-5 sm:gap-4">
            {content.googleProfileUrl && (
              <a
                href={content.googleProfileUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#d4af37] transition-colors py-1"
              >
                {content.googleProfileLabel || "Google Profile"}
              </a>
            )}
            <Link href="/privacy" className="hover:text-zinc-300 transition-colors py-1">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-zinc-300 transition-colors py-1">
              Terms
            </Link>
            <Link href="/login" rel="nofollow" className="hover:text-zinc-300 transition-colors py-1">
              Client Portal
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
