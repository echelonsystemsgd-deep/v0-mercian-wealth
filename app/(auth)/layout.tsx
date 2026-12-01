import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeft, ShieldCheck } from "lucide-react"
import { BrandLogo } from "@/components/brand-logo"
import { StarfieldCanvas } from "@/components/three/starfield-canvas"

export const metadata: Metadata = {
  title: "Secure Portal Access · Mercian Wealth",
}

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-[100dvh] bg-[#030206] text-white flex flex-col justify-between p-4 sm:p-6 relative overflow-y-auto selection:bg-[#d4af37] selection:text-black">
      {/* Lightweight Three.js Gold & Amethyst Starfield Canvas (No Heavy Morphs, No HUD) */}
      <StarfieldCanvas />

      {/* Subtle Midnight Purple Radial Glow */}
      <div
        className="fixed inset-0 pointer-events-none z-0"
        style={{
          background:
            "radial-gradient(ellipse 55% 45% at 50% 42%, rgba(124, 58, 237, 0.14) 0%, rgba(212, 175, 55, 0.04) 45%, transparent 75%)",
        }}
        aria-hidden="true"
      />

      {/* Top Minimal Sovereign Header */}
      <header className="relative z-10 w-full max-w-6xl mx-auto flex items-center justify-between py-2">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="relative h-8 w-8 rounded overflow-hidden border border-[#d4af37]/50 bg-[#0a0614] shrink-0">
            <BrandLogo variant="logo" alt="Mercian Wealth" fill className="object-cover" priority />
          </div>
          <span className="font-mono text-xs font-bold tracking-widest uppercase">
            <span className="text-white">MERCIAN</span>{" "}
            <span className="text-[#d4af37]">WEALTH</span>
          </span>
        </Link>

        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-zinc-400 hover:text-[#d4af37] transition-colors"
        >
          <ArrowLeft size={13} />
          <span>Back to Website</span>
        </Link>
      </header>

      {/* Center Auth Container */}
      <div className="relative z-10 w-full max-w-md mx-auto my-8 space-y-6">
        <div className="text-center space-y-1.5">
          <p className="text-[10px] font-mono font-bold uppercase tracking-[0.28em] text-[#d4af37]">
            SOVEREIGN PORTAL GATEWAY
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white uppercase tracking-wide">
            Client &amp; Director <span className="text-[#d4af37]">Access</span>
          </h1>
        </div>

        <div className="bracket-card">{children}</div>

        <div className="flex items-center justify-center gap-2 font-mono text-[10px] text-zinc-400 uppercase tracking-wider">
          <ShieldCheck size={13} className="text-[#d4af37]" />
          <span>TLS 1.3 Encrypted · UK GDPR Sovereign Enclave</span>
        </div>
      </div>

      {/* Minimal Single-Line Encryption Footer */}
      <footer className="relative z-10 w-full max-w-6xl mx-auto text-center py-2 font-mono text-[10px] text-zinc-500">
        &copy; {new Date().getFullYear()} Mercian Wealth · Protected Infrastructure · United Kingdom
      </footer>
    </main>
  )
}
