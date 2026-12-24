'use client'

import { useState } from 'react'
import { ArrowRight, Calendar, CheckCircle2, Phone, ShieldCheck, Star } from 'lucide-react'
import type { WebsiteType } from '@/lib/auditor/matrix-6x19'

export interface AaaPreviewData {
  slug: string
  businessName: string
  websiteType: WebsiteType
  websiteTypeLabel: string
  niche: string
  location: string
  phone: string | null
  website: string | null
  ratingText: string | null
  primaryPainPointLabel: string
  proofEvidence: string
  previewFixSummary: string
  calendlyUrl: string
}

const WEALTH_PILLARS: Record<WebsiteType, Array<{ title: string; desc: string }>> = {
  enquiry_quote: [
    { title: 'Statutory & Management Accounts', desc: 'Proactive year-round compliance, Companies House filings, and clear board-level reporting.' },
    { title: 'Tax Planning & HMRC Efficiency', desc: 'Structured corporation tax, dividend strategy, and director remuneration planning.' },
    { title: 'Dedicated Partner Access', desc: 'Direct line to a senior adviser with transparent fixed monthly fees and zero surprise bills.' },
  ],
  authority: [
    { title: 'Private Client Wealth Strategy', desc: 'Bespoke long-term capital preservation and tax-efficient portfolio structuring.' },
    { title: 'Estate, Trust & Succession Planning', desc: 'Intergenerational wealth protection tailored for UK founders and families.' },
    { title: 'Discreet Principal-Led Advice', desc: 'Independent, conflict-free counsel backed by institutional governance.' },
  ],
  lead_capture: [
    { title: 'Whole-of-Market Access', desc: 'Direct access to specialist UK lenders, private banks, and bespoke rate structures.' },
    { title: 'Fast Eligibility Assessment', desc: 'Clear borrowing figures and indicative terms prepared within 24 hours.' },
    { title: 'End-to-End Case Management', desc: 'Dedicated adviser handling underwriting, solicitors, and completion.' },
  ],
  booking: [
    { title: 'Private Consultation Slots', desc: 'Reserve a dedicated 30-minute in-person or video consultation directly from mobile.' },
    { title: 'Transparent Fee Structure', desc: 'Clear upfront guidance before you commit to any engagement.' },
    { title: 'Immediate Confirmation', desc: 'Instant calendar invite, directions, and pre-meeting checklist.' },
  ],
  ecom: [
    { title: 'Curated Luxury Collection', desc: 'High-resolution mobile inspection with clear GBP pricing and provenance.' },
    { title: 'Insured UK Delivery & Showroom', desc: 'Discreet insured courier dispatch or private showroom viewing.' },
    { title: 'Concierge Valuation & Care', desc: 'Direct specialist guidance on bespoke pieces and certification.' },
  ],
  checkout: [
    { title: 'Fixed Monthly Retainer', desc: 'Predictable monthly billing with full compliance and advisory included.' },
    { title: '48-Hour Digital Onboarding', desc: 'Seamless switch from your current provider with zero disruption.' },
    { title: 'Cancel or Upgrade Anytime', desc: 'Flexible commercial terms aligned with your growth stage.' },
  ],
}

export function AaaPreviewClient({ data }: { data: AaaPreviewData }) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [goal, setGoal] = useState('')
  const [selectedSlot, setSelectedSlot] = useState('Tomorrow · 10:00 AM')
  const [selectedTier, setSelectedTier] = useState('Executive Retainer · £450/mo')
  const [submitted, setSubmitted] = useState(false)

  const pillars = WEALTH_PILLARS[data.websiteType] || WEALTH_PILLARS.enquiry_quote
  const telHref = data.phone ? `tel:${data.phone.replace(/[^+\d]/g, '')}` : null

  const ctaLabel =
    data.websiteType === 'booking'
      ? 'Confirm Private Consultation'
      : data.websiteType === 'lead_capture'
      ? 'Get My Free Eligibility Assessment'
      : data.websiteType === 'checkout'
      ? 'Start Fast Onboarding'
      : data.websiteType === 'ecom'
      ? 'Request Private Viewing / Quote'
      : 'Request 15-Min Callback'

  function handleDemoSubmit(e: React.FormEvent) {
    e.preventDefault()
    setSubmitted(true)
  }

  return (
    <div className="min-h-screen bg-[#070709] text-[#F3EFE6] antialiased selection:bg-[#C9A227]/30 pb-24 md:pb-12">
      {/* Private Mercian Wealth Walkthrough Bar */}
      <div className="sticky top-0 z-40 border-b border-[#C9A227]/25 bg-[#0A0A0E]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#D6D1C7]">
            <span className="inline-block h-2 w-2 rounded-full bg-[#C9A227]" />
            <span>
              <strong className="text-[#F3EFE6]">Private Mobile-Fix Preview</strong> for{' '}
              <span className="text-[#E0B84C]">{data.businessName}</span>
              <span className="hidden sm:inline"> · Fixing: {data.primaryPainPointLabel}</span>
            </span>
          </div>
          <a
            href={data.calendlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-[#C9A227] px-3.5 py-1.5 font-medium text-[#070709] transition hover:bg-[#DFB943]"
          >
            Want this live? Book 10-min walkthrough
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Executive Navigation */}
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-5">
          <div>
            <p className="font-serif text-lg tracking-wide text-[#F3EFE6] sm:text-xl">
              {data.businessName}
            </p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#A8A295]">
              {data.niche} · {data.location}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {telHref && (
              <a
                href={telHref}
                className="hidden items-center gap-2 border border-white/15 px-4 py-2 text-xs font-medium text-[#F3EFE6] transition hover:border-[#C9A227]/60 sm:inline-flex"
              >
                <Phone className="h-3.5 w-3.5 text-[#C9A227]" />
                {data.phone}
              </a>
            )}
            <a
              href="#quick-action"
              className="bg-[#F3EFE6] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-[#070709] transition hover:bg-[#C9A227]"
            >
              Enquire Now
            </a>
          </div>
        </div>
      </header>

      {/* Above-the-Fold Mobile-First Hero */}
      <main className="mx-auto max-w-5xl px-5">
        <section className="grid gap-10 border-b border-white/10 py-12 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <div className="mb-5 inline-flex items-center gap-2 border border-[#C9A227]/35 bg-[#C9A227]/10 px-3 py-1 text-[11px] uppercase tracking-[0.18em] text-[#E0B84C]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {data.location} · {data.websiteTypeLabel} Experience
            </div>

            <h1 className="font-serif text-3xl leading-[1.12] tracking-tight text-[#F7F4EC] sm:text-5xl">
              Trusted {data.niche} in {data.location}, built for clear decisions.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#B8B2A6]">
              Direct partner-led guidance, transparent fees, and a frictionless next step from your
              phone — designed so prospective clients can call, enquire, or book with{' '}
              {data.businessName} in under 30 seconds.
            </p>

            {/* Primary Mobile-Ready CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#quick-action"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#C9A227] px-6 py-3 text-sm font-semibold text-[#070709] transition hover:bg-[#DFB943]"
              >
                {ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </a>
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/20 px-6 py-3 text-sm font-medium text-[#F3EFE6] transition hover:border-[#C9A227]"
                >
                  <Phone className="h-4 w-4 text-[#C9A227]" />
                  Call {data.phone}
                </a>
              )}
            </div>

            {/* Verified Trust Strip */}
            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-white/10 pt-6 text-xs text-[#A8A295]">
              <div className="flex items-center gap-1.5 text-[#F3EFE6]">
                <Star className="h-4 w-4 fill-[#C9A227] text-[#C9A227]" />
                <span>{data.ratingText || 'Highly Rated on Google Maps'}</span>
              </div>
              <div>Sub-second mobile load</div>
              <div>Direct UK adviser response</div>
            </div>
          </div>

          {/* Interactive 30-Second Conversion Module (Tailored by Website Type) */}
          <div
            id="quick-action"
            className="border border-white/15 bg-[#101014] p-6 md:col-span-5 md:p-7"
          >
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#C9A227]">
              Immediate Fix · 30-Second Action
            </p>
            <h2 className="mt-2 font-serif text-2xl text-[#F7F4EC]">{ctaLabel}</h2>
            <p className="mt-1 text-xs text-[#A8A295]">
              No long 10-field forms or PDF downloads. Three simple details and a specialist replies
              promptly.
            </p>

            {submitted ? (
              <div className="mt-6 border border-[#C9A227]/40 bg-[#C9A227]/10 p-5">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#E0B84C]">
                  <CheckCircle2 className="h-5 w-5" />
                  Preview Enquiry Captured
                </div>
                <p className="mt-2 text-xs leading-relaxed text-[#D6D1C7]">
                  In the live build for {data.businessName}, this instantly routes to your inbox,
                  WhatsApp, and calendar in under 45 seconds.
                </p>
                <a
                  href={data.calendlyUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#E0B84C] underline underline-offset-4"
                >
                  Book a 10-min walkthrough with Gurtej to launch this
                  <ArrowRight className="h-3.5 w-3.5" />
                </a>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} className="mt-5 space-y-3.5">
                {data.websiteType === 'booking' && (
                  <div>
                    <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                      Preferred Slot
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {['Tomorrow · 10:00 AM', 'Tomorrow · 2:30 PM', 'Thu · 11:00 AM', 'Fri · 9:30 AM'].map(
                        (slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setSelectedSlot(slot)}
                            className={`border px-2.5 py-2 text-left text-xs transition ${
                              selectedSlot === slot
                                ? 'border-[#C9A227] bg-[#C9A227]/15 text-[#F3EFE6]'
                                : 'border-white/15 text-[#A8A295] hover:border-white/30'
                            }`}
                          >
                            <Calendar className="mb-1 h-3 w-3 text-[#C9A227]" />
                            {slot}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                )}

                {data.websiteType === 'checkout' && (
                  <div>
                    <label className="mb-1.5 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                      Select Fixed Plan
                    </label>
                    <select
                      value={selectedTier}
                      onChange={(e) => setSelectedTier(e.target.value)}
                      className="w-full border border-white/15 bg-[#070709] px-3 py-2.5 text-sm text-[#F3EFE6] focus:border-[#C9A227] focus:outline-none"
                    >
                      <option>Starter Compliance · £220/mo</option>
                      <option>Executive Retainer · £450/mo</option>
                      <option>Private Group Advisory · £850/mo</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. James Patel"
                    className="w-full border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-white/30 focus:border-[#C9A227] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                    Phone or Email
                  </label>
                  <input
                    type="text"
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="07... or name@company.co.uk"
                    className="w-full border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-white/30 focus:border-[#C9A227] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                    How can we help?
                  </label>
                  <input
                    type="text"
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    placeholder="e.g. Company accounts, tax planning, or new enquiry"
                    className="w-full border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F3EFE6] placeholder:text-white/30 focus:border-[#C9A227] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="mt-2 flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#C9A227] px-5 py-3 text-sm font-semibold text-[#070709] transition hover:bg-[#DFB943]"
                >
                  {ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </section>

        {/* Core Services Section */}
        <section className="border-b border-white/10 py-14">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A227]">
            Core Client Services
          </p>
          <h2 className="mt-2 font-serif text-2xl text-[#F7F4EC] sm:text-3xl">
            Clear structure. Zero ambiguity.
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {pillars.map((pillar, idx) => (
              <div key={pillar.title} className="border-t border-white/15 pt-5">
                <p className="text-xs font-mono text-[#C9A227]">0{idx + 1}</p>
                <h3 className="mt-2 font-serif text-lg text-[#F7F4EC]">{pillar.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#A8A295]">{pillar.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* What This Preview Fixed (Transparent Mercian Wealth Note) */}
        <section className="py-14">
          <div className="border border-[#C9A227]/30 bg-[#101014] p-6 sm:p-8">
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#C9A227]">
              Prepared by Mercian Wealth · Verified Audit Fix
            </p>
            <h3 className="mt-2 font-serif text-2xl text-[#F7F4EC]">
              What this 1-page preview fixes for {data.businessName}
            </h3>
            <div className="mt-5 grid gap-5 text-sm md:grid-cols-2">
              <div className="border-l-2 border-red-400/60 pl-4">
                <p className="text-xs uppercase tracking-wider text-red-300">
                  Observed Friction ({data.primaryPainPointLabel})
                </p>
                <p className="mt-1.5 text-[#D6D1C7]">{data.proofEvidence}</p>
              </div>
              <div className="border-l-2 border-[#C9A227] pl-4">
                <p className="text-xs uppercase tracking-wider text-[#E0B84C]">
                  Immediate AAA Upgrade Shown Above
                </p>
                <p className="mt-1.5 text-[#D6D1C7]">{data.previewFixSummary}</p>
              </div>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <a
                href={data.calendlyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 bg-[#C9A227] px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#070709] transition hover:bg-[#DFB943]"
              >
                Book 10-Min Walkthrough With Gurtej
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <span className="text-xs text-[#A8A295]">
                No obligation · Delivered live on your domain in 7–14 days
              </span>
            </div>
          </div>
        </section>
      </main>

      {/* Sticky Mobile Tap-to-Call + Enquire Bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#0A0A0E]/95 p-3 backdrop-blur-md md:hidden">
        <div className="mx-auto flex max-w-md gap-2.5">
          {telHref && (
            <a
              href={telHref}
              className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 border border-white/20 text-xs font-semibold text-[#F3EFE6]"
            >
              <Phone className="h-4 w-4 text-[#C9A227]" />
              Call Now
            </a>
          )}
          <a
            href="#quick-action"
            className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 bg-[#C9A227] text-xs font-semibold text-[#070709]"
          >
            Enquire Now
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  )
}
