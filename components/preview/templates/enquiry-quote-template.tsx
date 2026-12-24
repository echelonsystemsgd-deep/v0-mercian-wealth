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
 * TEMPLATE 01 — ENQUIRY & QUOTE (Savile Row Editorial Ivory + Ink + Brass)
 * Built for UK Chartered Accountants, Tax Practices, Surveyors, Commercial Property.
 */
export function EnquiryQuoteTemplate({ data }: { data: AaaPreviewData }) {
  const [name, setName] = useState('')
  const [contact, setContact] = useState('')
  const [need, setNeed] = useState('Limited company accounts & tax')
  const [sent, setSent] = useState(false)
  const telHref = data.phone ? `tel:${data.phone.replace(/[^+\d]/g, '')}` : null

  return (
    <div className="min-h-screen bg-[#FAF8F4] text-[#111318] antialiased pb-20 md:pb-0">
      <PreviewWalkthroughBar data={data} />

      <header className="border-b border-black/10 bg-[#FAF8F4]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="font-serif text-xl font-semibold tracking-tight text-[#111318]">
              {data.businessName}
            </p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">
              {data.niche} · {data.location}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {telHref && (
              <a
                href={telHref}
                className="hidden items-center gap-2 border border-black/15 px-4 py-2 text-xs font-semibold text-[#111318] transition hover:border-[#9A7420] sm:inline-flex"
              >
                <Phone className="h-3.5 w-3.5 text-[#9A7420]" />
                {data.phone}
              </a>
            )}
            <a
              href="#primary-action"
              className="bg-[#111318] px-4 py-2 text-xs font-semibold text-[#FAF8F4] transition hover:bg-[#9A7420]"
            >
              Request quote
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="grid gap-10 border-b border-black/10 py-12 md:grid-cols-12 md:py-16">
          <div className="md:col-span-7">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#9A7420]">
              {data.location} · Fixed-Fee Advisory
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.1] tracking-tight text-[#111318] sm:text-5xl">
              Clear accounts, proactive tax planning, and a direct partner line.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-600">
              {data.businessName} helps UK business owners stay compliant with HMRC, reduce
              avoidable tax, and get straight answers without chasing a call centre.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row">
              <a
                href="#primary-action"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#111318] px-6 py-3 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#9A7420]"
              >
                Request fixed quote
                <ArrowRight className="h-4 w-4" />
              </a>
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-black/20 px-6 py-3 text-sm font-semibold text-[#111318] transition hover:border-[#9A7420]"
                >
                  <Phone className="h-4 w-4 text-[#9A7420]" />
                  Call {data.phone}
                </a>
              )}
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-black/10 pt-5 text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#111318]">
                <Star className="h-4 w-4 fill-[#9A7420] text-[#9A7420]" />
                {data.ratingText || 'Verified Google Maps practice'}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-[#9A7420]" />
                Same-business-day callback
              </span>
              <span>Written fixed quote before any work starts</span>
            </div>
          </div>

          <div
            id="primary-action"
            className="border border-black/15 bg-white p-6 shadow-sm md:col-span-5 md:p-7"
          >
            <p className="text-[11px] font-mono uppercase tracking-[0.18em] text-[#9A7420]">
              30-Second Enquiry
            </p>
            <h2 className="mt-1.5 font-serif text-2xl text-[#111318]">Get a fixed fee quote</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Three fields only. A senior adviser calls or emails you back within one working day.
            </p>

            {sent ? (
              <div className="mt-6 border border-emerald-600/30 bg-emerald-50 p-4 text-xs text-emerald-950">
                <div className="flex items-center gap-2 font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4" />
                  Sample quote request captured
                </div>
                <p className="mt-1.5 text-emerald-900">
                  On your live site, this notifies {data.businessName} immediately via email and
                  WhatsApp with the prospect&apos;s exact requirement.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setSent(true)
                }}
                className="mt-5 space-y-3.5"
              >
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">Your name</label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="James Patel"
                    className="w-full border border-black/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#111318] focus:border-[#9A7420] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Phone or email
                  </label>
                  <input
                    required
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    placeholder="07... or name@company.co.uk"
                    className="w-full border border-black/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#111318] focus:border-[#9A7420] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Service needed
                  </label>
                  <select
                    value={need}
                    onChange={(e) => setNeed(e.target.value)}
                    className="w-full border border-black/20 bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#111318] focus:border-[#9A7420] focus:outline-none"
                  >
                    <option>Limited company accounts & tax</option>
                    <option>Self-assessment & director tax</option>
                    <option>Bookkeeping, VAT & payroll</option>
                    <option>Switching from another accountant</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#111318] px-5 py-3 text-sm font-semibold text-[#FAF8F4] transition hover:bg-[#9A7420]"
                >
                  Request quote
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </section>

        <section className="grid gap-8 py-14 md:grid-cols-3">
          {[
            {
              n: '01',
              title: 'Statutory accounts & HMRC',
              text: 'Year-end accounts, corporation tax returns, and Companies House filings submitted cleanly ahead of deadlines.',
            },
            {
              n: '02',
              title: 'Tax & dividend planning',
              text: 'Practical salary, dividend, and pension reviews before tax year-end so there are no surprises in January.',
            },
            {
              n: '03',
              title: 'Seamless switch handled',
              text: 'We request professional clearance from your previous accountant and transfer records cleanly.',
            },
          ].map((item) => (
            <div key={item.n} className="border-t border-black/15 pt-5">
              <p className="font-mono text-xs text-[#9A7420]">{item.n}</p>
              <h3 className="mt-2 font-serif text-xl text-[#111318]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-600">{item.text}</p>
            </div>
          ))}
        </section>
      </main>

      <PreviewFixDisclosure data={data} theme="light" />
      <MobileStickyActionBar
        phone={data.phone}
        actionLabel="Request quote"
        accentClass="bg-[#C9A227] text-[#070709]"
      />
    </div>
  )
}
