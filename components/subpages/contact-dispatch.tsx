"use client"

import { useState } from "react"
import { Mail, Phone, Clock, MapPin, ArrowRight, CheckCircle2, Loader2, Copy, Check, Star, ExternalLink } from "lucide-react"
import { DEFAULT_HOMEPAGE_CONTENT, type HomepageContent } from "@/lib/cms-defaults"

const SECTORS = [
  "Accountancy & Tax Practice",
  "Construction & Commercial Fit-Out",
  "Private Clinic & Aesthetics",
  "Property & Wealth Advisory",
  "High-Value Local Service Business",
  "Other UK Enterprise",
]

const LEAK_STAGES = [
  "Stage 01 — Traffic & Qualified Inbound Demand",
  "Stage 02 — Lead Capture (Website / Estimator / Booking)",
  "Stage 03 — Lead Management (Speed-to-Reply & Triage)",
  "Stage 04 — Sales (Quote Follow-Up & Conversion)",
  "Stage 05 — Customer Experience (Updates & Google Reviews)",
  "Stage 06 — Operations (Bookings, Invoicing & Admin)",
  "Stage 07 — Intelligence (Owner KPI Dashboards)",
  "Full 7-Stage Business Diagnostic Audit",
]

export function ContactDispatch({
  contactInfo = DEFAULT_HOMEPAGE_CONTENT.footer,
}: {
  contactInfo?: HomepageContent["footer"]
}) {
  const [fullName, setFullName] = useState("")
  const [email, setEmail] = useState("")
  const [businessName, setBusinessName] = useState("")
  const [sector, setSector] = useState(SECTORS[0])
  const [primaryLeak, setPrimaryLeak] = useState(LEAK_STAGES[7])
  const [scope, setScope] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCopyEmail = () => {
    navigator.clipboard?.writeText(contactInfo.email)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (!fullName.trim() || !email.trim() || !scope.trim()) {
      setError("Please complete all required fields.")
      return
    }

    setIsSubmitting(true)
    try {
      const res = await fetch("/api/forms/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "contact_form",
          name: fullName.trim(),
          email: email.trim(),
          business_name: businessName.trim() || sector,
          phone: null,
          notes: `[Sector: ${sector}] [Primary Leak: ${primaryLeak}]\n\n${scope.trim()}`,
          referrer: typeof document !== "undefined" ? document.referrer : "none",
          user_agent: typeof navigator !== "undefined" ? navigator.userAgent : "none",
        }),
      })

      const result = await res.json()
      if (!res.ok) {
        throw new Error(result.error || "Could not send enquiry. Please email info@mercianwealth.com directly.")
      }
      setSubmitted(true)
    } catch (err: any) {
      setError(err.message || "Failed to send enquiry. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <section
      data-hud-section
      className="relative z-10 min-h-[84vh] flex items-center pt-28 sm:pt-32 pb-20 sm:pb-28 px-5 sm:px-12 lg:px-20 max-w-7xl mx-auto"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start w-full">
        {/* Left Column: Direct Contact */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-4">
            <span className="font-mono text-[11px] sm:text-xs font-semibold tracking-[0.22em] text-[#d4af37] uppercase block">
              + 05 — CONTACT
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl font-bold uppercase tracking-tight text-white leading-[1.06]">
              TELL US ABOUT <span className="text-[#d4af37]">YOUR BUSINESS.</span>
            </h1>
            <p className="font-sans text-xs sm:text-sm text-zinc-300 leading-relaxed max-w-md">
              Speak directly with the director who will design and build your system. Share where your website, enquiry speed, or daily admin are slowing you down and receive a clear response within one business day.
            </p>
          </div>

          <div className="space-y-3">
            {/* Direct Email */}
            <div className="p-4 sm:p-5 bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/40 transition-colors flex items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <Mail size={16} className="text-[#d4af37] shrink-0 mt-1" />
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block">
                    Direct Email
                  </span>
                  <a
                    href={`mailto:${contactInfo.email}`}
                    className="font-mono text-xs sm:text-sm text-white hover:text-[#d4af37] transition-colors"
                  >
                    {contactInfo.email}
                  </a>
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyEmail}
                className="min-w-[40px] min-h-[40px] flex items-center justify-center border border-white/10 hover:border-[#d4af37]/50 text-zinc-400 hover:text-[#d4af37] transition-colors cursor-pointer"
                aria-label="Copy email address"
              >
                {copied ? <Check size={14} className="text-[#d4af37]" /> : <Copy size={14} />}
              </button>
            </div>

            {/* Direct Line */}
            <div className="p-4 sm:p-5 bg-[#0a0614]/90 border border-white/10 hover:border-[#d4af37]/40 transition-colors flex items-start gap-3.5">
              <Phone size={16} className="text-[#d4af37] shrink-0 mt-1" />
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block">
                  Direct Telephone
                </span>
                <a
                  href={`tel:${contactInfo.phone.replace(/\s+/g, "")}`}
                  className="font-mono text-xs sm:text-sm text-white hover:text-[#d4af37] transition-colors"
                >
                  {contactInfo.phone}
                </a>
              </div>
            </div>

            {/* Turnaround */}
            <div className="p-4 sm:p-5 bg-[#0a0614]/90 border border-white/10 flex items-start gap-3.5">
              <Clock size={16} className="text-[#b794f6] shrink-0 mt-1" />
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block">
                  Guaranteed Turnaround
                </span>
                <p className="font-mono text-xs sm:text-sm text-zinc-200">
                  Within 1 business day
                </p>
              </div>
            </div>

            {/* Hub */}
            <div className="p-4 sm:p-5 bg-[#0a0614]/90 border border-white/10 flex items-start gap-3.5">
              <MapPin size={16} className="text-[#b794f6] shrink-0 mt-1" />
              <div>
                <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block">
                  Registered Practice Hub
                </span>
                <p className="font-mono text-xs sm:text-sm text-zinc-200">
                  {contactInfo.region}
                </p>
              </div>
            </div>

            {/* Verified Google Business Profile */}
            <a
              href={contactInfo.googleProfileUrl || "https://share.google/nrwvFRnDwIeWKR5mi"}
              target="_blank"
              rel="noopener noreferrer"
              className="p-4 sm:p-5 bg-[#0a0614]/90 border border-[#d4af37]/25 hover:border-[#d4af37]/60 transition-colors flex items-center justify-between gap-4 group"
            >
              <div className="flex items-start gap-3.5">
                <Star size={16} className="text-[#d4af37] shrink-0 mt-1" />
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block">
                    Google Business Profile
                  </span>
                  <p className="font-mono text-xs sm:text-sm text-white group-hover:text-[#d4af37] transition-colors">
                    Mercian Wealth Automation · Read or Leave a Review
                  </p>
                </div>
              </div>
              <ExternalLink size={14} className="text-zinc-400 group-hover:text-[#d4af37] shrink-0" />
            </a>
          </div>
        </div>

        {/* Right Column: Gold Corner-Bracketed Dispatch Card */}
        <div className="lg:col-span-7">
          <div className="p-6 sm:p-8 bg-[#0a0614]/95 border border-white/10 bracket-card shadow-2xl">
            {submitted ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-12 h-12 bg-[#d4af37]/15 border border-[#d4af37]/40 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="text-[#d4af37]" size={24} />
                </div>
                <h2 className="font-serif text-2xl font-bold text-white uppercase">
                  Enquiry Received
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 max-w-md mx-auto leading-relaxed">
                  Thank you, {fullName}. Your message is with our studio. Expect a personal reply within one UK business day.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false)
                    setFullName("")
                    setEmail("")
                    setBusinessName("")
                    setScope("")
                  }}
                  className="mt-4 px-5 py-2.5 border border-white/15 hover:border-[#d4af37] font-mono text-xs uppercase tracking-wider text-zinc-300 hover:text-white cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="pb-4 border-b border-white/[0.08]">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-[#d4af37] block mb-1">
                    PROJECT BRIEF
                  </span>
                  <h2 className="font-serif text-xl font-bold text-white uppercase">
                    Tell Us About Your Project
                  </h2>
                </div>

                {error && (
                  <div className="p-3.5 bg-red-950/50 border border-red-500/40 text-red-200 font-mono text-xs">
                    {error}
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-3 bg-[#030206] border border-white/15 focus:border-[#d4af37] text-white text-sm outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="name@company.co.uk"
                      className="w-full px-3.5 py-3 bg-[#030206] border border-white/15 focus:border-[#d4af37] text-white text-sm outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                      Company / Practice Name
                    </label>
                    <input
                      type="text"
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="Optional"
                      className="w-full px-3.5 py-3 bg-[#030206] border border-white/15 focus:border-[#d4af37] text-white text-sm outline-none transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                      Business Sector
                    </label>
                    <select
                      value={sector}
                      onChange={(e) => setSector(e.target.value)}
                      className="w-full px-3.5 py-3 bg-[#030206] border border-white/15 focus:border-[#d4af37] text-white text-sm outline-none transition-colors"
                    >
                      {SECTORS.map((s) => (
                        <option key={s} value={s} className="bg-[#0a0614]">
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                    Primary Operational Bottleneck (7 Stages)
                  </label>
                  <select
                    value={primaryLeak}
                    onChange={(e) => setPrimaryLeak(e.target.value)}
                    className="w-full px-3.5 py-3 bg-[#030206] border border-white/15 focus:border-[#d4af37] text-white text-sm outline-none transition-colors"
                  >
                    {LEAK_STAGES.map((l) => (
                      <option key={l} value={l} className="bg-[#0a0614]">
                        {l}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-mono text-[10px] uppercase tracking-widest text-zinc-400 mb-2">
                    Scope &amp; Primary Challenges *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={scope}
                    onChange={(e) => setScope(e.target.value)}
                    placeholder="Share your website URL, current bottleneck, and what outcome matters most..."
                    className="w-full px-3.5 py-3 bg-[#030206] border border-white/15 focus:border-[#d4af37] text-white text-sm outline-none transition-colors resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-4 bg-[#d4af37] hover:bg-[#e5c158] disabled:opacity-60 text-black font-mono font-bold text-xs uppercase tracking-wider transition-all chamfered cursor-pointer shadow-lg shadow-[#d4af37]/20"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 size={14} className="animate-spin" />
                      <span>Sending Enquiry...</span>
                    </>
                  ) : (
                    <>
                      <span>Send Enquiry</span>
                      <ArrowRight size={14} />
                    </>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
