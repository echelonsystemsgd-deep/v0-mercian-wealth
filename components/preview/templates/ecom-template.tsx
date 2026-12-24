'use client'

import { useState } from 'react'
import { ArrowRight, CheckCircle2, Phone, ShieldCheck, ShoppingBag } from 'lucide-react'
import {
  MobileStickyActionBar,
  PreviewFixDisclosure,
  PreviewWalkthroughBar,
  type AaaPreviewData,
} from './shared'

const SAMPLE_PIECES = [
  { id: '1', name: '22ct Heritage Sovereign Band', price: '£1,450', detail: 'Hallmarked UK · Insured delivery' },
  { id: '2', name: '1oz Fine Gold Investment Bar', price: '£2,190', detail: 'VAT-exempt UK bullion · Certified' },
  { id: '3', name: 'Bespoke Diamond Solitaire', price: '£3,850', detail: 'GIA certified · Private viewing' },
]

/**
 * TEMPLATE 05 — E-COM (Gallery Minimalist Alabaster + Charcoal + Gold)
 * Fixes #2 No capture, #4 No pricing, and #16 Clunky flow for luxury retail/jewellers/bullion.
 */
export function EcomTemplate({ data }: { data: AaaPreviewData }) {
  const [bagCount, setBagCount] = useState(0)
  const [selectedPiece, setSelectedPiece] = useState<string | null>(null)
  const [vipEmail, setVipEmail] = useState('')
  const [vipSaved, setVipSaved] = useState(false)

  return (
    <div className="min-h-screen bg-white text-[#0E0E11] antialiased pb-20 md:pb-0">
      <PreviewWalkthroughBar data={data} />

      <header className="border-b border-black/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="font-serif text-xl tracking-wide">{data.businessName}</p>
            <p className="text-[11px] uppercase tracking-[0.2em] text-zinc-500">{data.location}</p>
          </div>
          <a
            href="#primary-action"
            className="inline-flex items-center gap-2 border border-black/15 px-4 py-2 text-xs font-semibold"
          >
            <ShoppingBag className="h-4 w-4 text-[#B68D40]" />
            Bag ({bagCount})
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="border-b border-black/10 py-12 md:py-16">
          <p className="text-xs font-mono uppercase tracking-[0.22em] text-[#B68D40]">
            Curated Collection · Transparent GBP Pricing
          </p>
          <h1 className="mt-3 max-w-3xl font-serif text-4xl leading-[1.08] sm:text-5xl">
            Inspect every piece clearly on mobile, with upfront pricing and insured UK dispatch.
          </h1>

          <div id="primary-action" className="mt-10 grid gap-6 md:grid-cols-3">
            {SAMPLE_PIECES.map((piece) => (
              <div key={piece.id} className="flex flex-col justify-between border border-black/10 bg-[#FAF9F6] p-6">
                <div>
                  <div className="flex h-36 items-center justify-center border border-black/5 bg-[#0E0E11] text-center">
                    <span className="font-serif text-sm tracking-widest text-[#E0B84C]">
                      {data.businessName}
                    </span>
                  </div>
                  <div className="mt-4 flex items-baseline justify-between gap-2">
                    <h2 className="font-serif text-lg">{piece.name}</h2>
                    <span className="font-mono text-sm font-bold text-[#0E0E11]">{piece.price}</span>
                  </div>
                  <p className="mt-1 text-xs text-zinc-600">{piece.detail}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setBagCount((c) => c + 1)
                    setSelectedPiece(piece.name)
                  }}
                  className="mt-5 flex min-h-[44px] w-full items-center justify-center gap-2 bg-[#0E0E11] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#B68D40] hover:text-[#0E0E11]"
                >
                  Add to bag
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          {selectedPiece && (
            <div className="mt-6 flex items-center justify-between border border-[#B68D40]/40 bg-[#FAF9F6] px-5 py-3 text-xs">
              <span>
                Added <strong>{selectedPiece}</strong> to sample bag ({bagCount} item{bagCount > 1 ? 's' : ''}).
              </span>
              <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-700">
                <ShieldCheck className="h-4 w-4" />
                1-tap Apple Pay / Card ready
              </span>
            </div>
          )}
        </section>

        {/* Lead & Price-Alert Capture (Fixes #2 No capture) */}
        <section className="py-12">
          <div className="grid items-center gap-6 border border-black/10 bg-[#0E0E11] p-7 text-white md:grid-cols-12">
            <div className="md:col-span-7">
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#E0B84C]">
                Private Catalogue & Rate Alerts
              </p>
              <h2 className="mt-1.5 font-serif text-2xl">
                Receive new arrivals & private showroom invitations
              </h2>
            </div>
            <div className="md:col-span-5">
              {vipSaved ? (
                <div className="flex items-center gap-2 text-xs text-[#E0B84C]">
                  <CheckCircle2 className="h-4 w-4" />
                  Sample email capture confirmed.
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault()
                    setVipSaved(true)
                  }}
                  className="flex gap-2"
                >
                  <input
                    type="email"
                    required
                    value={vipEmail}
                    onChange={(e) => setVipEmail(e.target.value)}
                    placeholder="you@email.co.uk"
                    className="w-full border border-white/20 bg-white/10 px-3.5 py-2.5 text-xs text-white placeholder:text-white/50 focus:border-[#E0B84C] focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 bg-[#E0B84C] px-4 py-2.5 text-xs font-bold text-[#0E0E11]"
                  >
                    Join list
                  </button>
                </form>
              )}
            </div>
          </div>
        </section>
      </main>

      <PreviewFixDisclosure data={data} theme="light" />
      <MobileStickyActionBar
        phone={data.phone}
        actionLabel={`View collection (${bagCount})`}
        accentClass="bg-[#B68D40] text-[#0E0E11]"
      />
    </div>
  )
}
