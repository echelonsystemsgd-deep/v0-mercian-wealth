'use client'

import { useState } from 'react'
import { ArrowRight, CheckCircle2, Lock, Phone, Star } from 'lucide-react'
import {
  MobileStickyActionBar,
  PreviewFixDisclosure,
  PreviewWalkthroughBar,
  type AaaPreviewData,
} from './shared'

/**
 * TEMPLATE 02 — AUTHORITY (Private Bank Obsidian + Champagne Gold)
 * Built for UK Wealth Managers, IFAs, Private Solicitors, Family Offices.
 */
export function AuthorityTemplate({ data }: { data: AaaPreviewData }) {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [matter, setMatter] = useState('')
  const [sent, setSent] = useState(false)
  const telHref = data.phone ? `tel:${data.phone.replace(/[^+\d]/g, '')}` : null

  return (
    <div className="min-h-screen bg-[#070709] text-[#F4EFE6] antialiased pb-20 md:pb-0">
      <PreviewWalkthroughBar data={data} />

      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="font-serif text-xl tracking-wide text-[#F4EFE6]">{data.businessName}</p>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#A8A295]">
              {data.niche} · {data.location}
            </p>
          </div>
          <div className="flex items-center gap-3">
            {telHref && (
              <a
                href={telHref}
                className="hidden items-center gap-2 border border-white/15 px-4 py-2 text-xs text-[#F4EFE6] transition hover:border-[#C9A227] sm:inline-flex"
              >
                <Phone className="h-3.5 w-3.5 text-[#C9A227]" />
                {data.phone}
              </a>
            )}
            <a
              href="#primary-action"
              className="bg-[#C9A227] px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#070709] transition hover:bg-[#DFB943]"
            >
              Arrange consultation
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="grid gap-12 border-b border-white/10 py-14 md:grid-cols-12 md:py-20">
          <div className="md:col-span-7">
            <p className="text-[11px] font-mono uppercase tracking-[0.24em] text-[#C9A227]">
              Private Client Advisory · {data.location}
            </p>
            <h1 className="mt-4 font-serif text-4xl leading-[1.08] tracking-tight text-[#F7F4EC] sm:text-5xl">
              Independent counsel for complex wealth, tax, and estate decisions.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#B8B2A6]">
              {data.businessName} advises UK principals, families, and business owners with
              discreet, senior-led guidance and clear long-term governance.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <a
                href="#primary-action"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 bg-[#C9A227] px-6 py-3 text-sm font-bold text-[#070709] transition hover:bg-[#DFB943]"
              >
                Request private call
                <ArrowRight className="h-4 w-4" />
              </a>
              {telHref && (
                <a
                  href={telHref}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 border border-white/20 px-6 py-3 text-sm text-[#F4EFE6] transition hover:border-[#C9A227]"
                >
                  <Phone className="h-4 w-4 text-[#C9A227]" />
                  {data.phone}
                </a>
              )}
            </div>

            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-white/10 pt-6 text-xs">
              <div>
                <p className="font-serif text-lg text-[#F7F4EC]">Principal-led</p>
                <p className="mt-0.5 text-[#A8A295]">Direct senior partner contact</p>
              </div>
              <div>
                <p className="font-serif text-lg text-[#F7F4EC]">
                  {data.ratingText ? data.ratingText.split(' ')[0] : 'UK Regulated'}
                </p>
                <p className="mt-0.5 text-[#A8A295]">
                  {data.ratingText || 'Independent client alignment'}
                </p>
              </div>
              <div>
                <p className="font-serif text-lg text-[#F7F4EC]">Confidential</p>
                <p className="mt-0.5 text-[#A8A295]">Private initial discussion</p>
              </div>
            </div>
          </div>

          <div
            id="primary-action"
            className="border border-[#C9A227]/30 bg-[#101015] p-6 md:col-span-5 md:p-8"
          >
            <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#C9A227]">
              <Lock className="h-3.5 w-3.5" />
              Confidential Introduction
            </div>
            <h2 className="mt-2 font-serif text-2xl text-[#F7F4EC]">
              Arrange a private consultation
            </h2>
            <p className="mt-1.5 text-xs text-[#A8A295]">
              Leave your details and a partner will respond discreetly within one business day.
            </p>

            {sent ? (
              <div className="mt-6 border border-[#C9A227]/40 bg-[#C9A227]/10 p-4 text-xs text-[#F4EFE6]">
                <div className="flex items-center gap-2 font-semibold text-[#E0B84C]">
                  <CheckCircle2 className="h-4 w-4" />
                  Sample consultation request logged
                </div>
                <p className="mt-1.5 text-[#D6D1C7]">
                  In production, this routes directly to your partner inbox with calendar options.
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
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                    Full name
                  </label>
                  <input
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Claire Thornton"
                    className="w-full border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A227] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                    Direct email or phone
                  </label>
                  <input
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="claire@company.co.uk"
                    className="w-full border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A227] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-[11px] uppercase tracking-wider text-[#A8A295]">
                    Brief note (optional)
                  </label>
                  <input
                    value={matter}
                    onChange={(e) => setMatter(e.target.value)}
                    placeholder="Portfolio review, estate planning, or business exit"
                    className="w-full border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-[#F4EFE6] focus:border-[#C9A227] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  className="flex min-h-[46px] w-full items-center justify-center gap-2 bg-[#C9A227] px-5 py-3 text-sm font-bold text-[#070709] transition hover:bg-[#DFB943]"
                >
                  Request private call
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </section>

        <section className="grid gap-8 py-14 md:grid-cols-3">
          {[
            {
              title: 'Wealth & Investment Stewardship',
              desc: 'Disciplined asset allocation focused on long-term capital preservation and tax efficiency.',
            },
            {
              title: 'Estate, Trust & Succession',
              desc: 'Structured intergenerational planning aligned with UK inheritance and trust rules.',
            },
            {
              title: 'Founder Exit & Liquidity',
              desc: 'Pre-sale structuring and post-exit treasury strategy for business owners.',
            },
          ].map((item, i) => (
            <div key={item.title} className="border-t border-white/15 pt-5">
              <p className="font-mono text-xs text-[#C9A227]">0{i + 1}</p>
              <h3 className="mt-2 font-serif text-xl text-[#F7F4EC]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#A8A295]">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <PreviewFixDisclosure data={data} theme="dark" />
      <MobileStickyActionBar
        phone={data.phone}
        actionLabel="Arrange call"
        accentClass="bg-[#C9A227] text-[#070709]"
      />
    </div>
  )
}
