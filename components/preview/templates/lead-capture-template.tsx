'use client'

import { useState } from 'react'
import { ArrowRight, CheckCircle2, Phone, ShieldCheck, Star } from 'lucide-react'
import {
  MobileStickyActionBar,
  PreviewFixDisclosure,
  PreviewWalkthroughBar,
  type AaaPreviewData,
} from './shared'

/**
 * TEMPLATE 03 — LEAD CAPTURE (British Racing Green + Cream + Brass)
 * Built for Mortgage Brokers, Equity Release, R&D Tax Credit, Finance Brokers.
 * Features an interactive 3-step qualifier right above the fold.
 */
export function LeadCaptureTemplate({ data }: { data: AaaPreviewData }) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)
  const [category, setCategory] = useState('')
  const [band, setBand] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const telHref = data.phone ? `tel:${data.phone.replace(/[^+\d]/g, '')}` : null

  return (
    <div className="min-h-screen bg-[#0B1F19] text-[#F7F5EE] antialiased pb-20 md:pb-0">
      <PreviewWalkthroughBar data={data} />

      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="font-serif text-xl text-[#F7F5EE]">{data.businessName}</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#A9C2B8]">
              {data.niche} · {data.location}
            </p>
          </div>
          {telHref && (
            <a
              href={telHref}
              className="inline-flex items-center gap-2 border border-[#C9A227]/40 px-4 py-2 text-xs font-semibold text-[#F7F5EE] transition hover:bg-[#C9A227] hover:text-[#0B1F19]"
            >
              <Phone className="h-3.5 w-3.5 text-[#C9A227]" />
              {data.phone}
            </a>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="grid gap-10 border-b border-white/10 py-12 md:grid-cols-12 md:py-16">
          <div className="md:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E0B84C]">
              Whole-of-Market UK Advisory
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.1] text-[#F7F5EE] sm:text-5xl">
              Check your options in 60 seconds, then speak to an adviser.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-[#C4D6CE]">
              {data.businessName} compares specialist UK lenders and structured terms on your
              behalf — without long paper forms or credit-score impact at enquiry stage.
            </p>
            <div className="mt-8 space-y-2.5 text-sm text-[#DCE8E3]">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="h-4 w-4 text-[#E0B84C]" />
                No credit check required for your initial assessment
              </div>
              <div className="flex items-center gap-2.5">
                <Star className="h-4 w-4 fill-[#E0B84C] text-[#E0B84C]" />
                {data.ratingText || 'Trusted local UK specialist'}
              </div>
            </div>
          </div>

          <div
            id="primary-action"
            className="border border-[#C9A227]/35 bg-[#F7F5EE] p-6 text-[#0B1F19] shadow-xl md:col-span-6 md:p-8"
          >
            <div className="flex items-center justify-between text-xs font-mono uppercase tracking-wider text-zinc-500">
              <span>Quick Eligibility Check</span>
              <span>{step <= 3 ? `Step ${step} of 3` : 'Complete'}</span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-black/10">
              <div
                className="h-full bg-[#0B1F19] transition-all duration-300"
                style={{ width: `${Math.min(100, (step / 3) * 100)}%` }}
              />
            </div>

            {step === 1 && (
              <div className="mt-6">
                <h2 className="font-serif text-2xl">What are you looking to arrange?</h2>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {[
                    'Residential mortgage / remortgage',
                    'Buy-to-let / portfolio finance',
                    'Commercial or bridging finance',
                    'Protection or specialist advice',
                  ].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setCategory(opt)
                        setStep(2)
                      }}
                      className="flex min-h-[54px] items-center justify-between border border-black/15 bg-white px-4 py-3 text-left text-xs font-semibold text-[#0B1F19] transition hover:border-[#0B1F19] hover:bg-[#0B1F19] hover:text-white"
                    >
                      <span>{opt}</span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="mt-6">
                <h2 className="font-serif text-2xl">Approximate target amount?</h2>
                <p className="mt-1 text-xs text-zinc-600">Selected: {category}</p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {['Under £250,000', '£250,000 – £500,000', '£500,000 – £1,000,000', '£1,000,000+'].map(
                    (opt) => (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          setBand(opt)
                          setStep(3)
                        }}
                        className="flex min-h-[50px] items-center justify-between border border-black/15 bg-white px-4 py-3 text-left text-xs font-semibold text-[#0B1F19] transition hover:border-[#0B1F19] hover:bg-[#0B1F19] hover:text-white"
                      >
                        <span>{opt}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0" />
                      </button>
                    )
                  )}
                </div>
              </div>
            )}

            {step === 3 && (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setStep(4)
                }}
                className="mt-6 space-y-3.5"
              >
                <h2 className="font-serif text-2xl">Where should we send your figures?</h2>
                <p className="text-xs text-zinc-600">
                  {category} · {band}
                </p>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full border border-black/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B1F19] focus:outline-none"
                />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="UK phone number or email"
                  className="w-full border border-black/20 bg-white px-3.5 py-2.5 text-sm focus:border-[#0B1F19] focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#0B1F19] px-5 py-3 text-sm font-bold text-[#F7F5EE] transition hover:bg-[#163B2F]"
                >
                  Get my assessment
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}

            {step === 4 && (
              <div className="mt-6 border border-emerald-700/30 bg-emerald-50 p-5 text-xs text-emerald-950">
                <div className="flex items-center gap-2 text-sm font-bold text-emerald-900">
                  <CheckCircle2 className="h-5 w-5" />
                  Sample assessment captured
                </div>
                <p className="mt-2">
                  Summary: <strong>{category}</strong> ({band}) for <strong>{name}</strong>. On your
                  live site, {data.businessName} receives this qualified lead instantly.
                </p>
              </div>
            )}
          </div>
        </section>
      </main>

      <PreviewFixDisclosure data={data} theme="dark" />
      <MobileStickyActionBar
        phone={data.phone}
        actionLabel="Check eligibility"
        accentClass="bg-[#C9A227] text-[#0B1F19]"
      />
    </div>
  )
}
