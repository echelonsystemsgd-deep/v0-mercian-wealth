'use client'

import { useState } from 'react'
import { ArrowRight, Calendar, CheckCircle2, Clock, Phone, Star } from 'lucide-react'
import {
  MobileStickyActionBar,
  PreviewFixDisclosure,
  PreviewWalkthroughBar,
  type AaaPreviewData,
} from './shared'

/**
 * TEMPLATE 04 — BOOKING (Warm Architectural Limestone + Slate + Deep Teal)
 * Fixes #4 No pricing + #16 Clunky flow with upfront guide fees & 2-tap slot booking.
 */
export function BookingTemplate({ data }: { data: AaaPreviewData }) {
  const [slot, setSlot] = useState('Tomorrow · 10:00')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [booked, setBooked] = useState(false)
  const telHref = data.phone ? `tel:${data.phone.replace(/[^+\d]/g, '')}` : null

  return (
    <div className="min-h-screen bg-[#F5F1EB] text-[#18181B] antialiased pb-20 md:pb-0">
      <PreviewWalkthroughBar data={data} />

      <header className="border-b border-black/10 bg-[#F5F1EB]">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="font-serif text-xl font-semibold text-[#18181B]">{data.businessName}</p>
            <p className="text-[11px] uppercase tracking-[0.18em] text-zinc-500">
              {data.niche} · {data.location}
            </p>
          </div>
          <a
            href="#primary-action"
            className="bg-[#0F766E] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#115E59]"
          >
            Book appointment
          </a>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="grid gap-10 border-b border-black/10 py-12 md:grid-cols-12 md:py-16">
          <div className="md:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#0F766E]">
              Direct Online Booking · {data.location}
            </p>
            <h1 className="mt-3 font-serif text-4xl leading-[1.1] text-[#18181B] sm:text-5xl">
              Reserve your private appointment in two taps.
            </h1>
            <p className="mt-5 text-base leading-relaxed text-zinc-600">
              See available times and guide fees upfront before you book with {data.businessName}.
              Instant confirmation sent straight to your phone.
            </p>

            {/* Transparent Guide Pricing (Fixes #4 No pricing) */}
            <div className="mt-7 border border-black/10 bg-white p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Guide Consultation Fees
              </p>
              <div className="mt-3 divide-y divide-black/10 text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <span>Initial 30-min consultation</span>
                  <span className="font-semibold text-[#0F766E]">Complimentary</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span>Full private review & written plan</span>
                  <span className="font-semibold">From £250</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span>Ongoing client support</span>
                  <span className="font-semibold">Fixed quote agreed upfront</span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center gap-4 text-xs text-zinc-600">
              <span className="inline-flex items-center gap-1.5 font-medium text-[#18181B]">
                <Star className="h-4 w-4 fill-[#0F766E] text-[#0F766E]" />
                {data.ratingText || 'Top-rated local practice'}
              </span>
              {telHref && (
                <a href={telHref} className="inline-flex items-center gap-1 font-semibold text-[#0F766E]">
                  <Phone className="h-3.5 w-3.5" />
                  {data.phone}
                </a>
              )}
            </div>
          </div>

          <div
            id="primary-action"
            className="border border-black/15 bg-white p-6 shadow-sm md:col-span-6 md:p-8"
          >
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0F766E]">
              <Calendar className="h-4 w-4" />
              Next Available Slots
            </div>
            <h2 className="mt-2 font-serif text-2xl">Pick a time that suits you</h2>

            {booked ? (
              <div className="mt-6 border border-[#0F766E]/30 bg-teal-50 p-5 text-xs text-teal-950">
                <div className="flex items-center gap-2 text-sm font-bold text-[#0F766E]">
                  <CheckCircle2 className="h-5 w-5" />
                  Sample slot held: {slot}
                </div>
                <p className="mt-2">
                  On your live site, this confirms instantly via calendar invite and SMS reminder
                  so no-shows drop to near zero.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setBooked(true)
                }}
                className="mt-5 space-y-4"
              >
                <div className="grid grid-cols-2 gap-2.5">
                  {['Tomorrow · 10:00', 'Tomorrow · 14:30', 'Thu · 11:00', 'Fri · 09:30'].map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setSlot(s)}
                      className={`flex min-h-[46px] items-center gap-2 border px-3 py-2 text-left text-xs font-semibold transition ${
                        slot === s
                          ? 'border-[#0F766E] bg-[#0F766E] text-white'
                          : 'border-black/15 bg-[#F5F1EB] text-[#18181B] hover:border-[#0F766E]'
                      }`}
                    >
                      <Clock className="h-3.5 w-3.5 shrink-0" />
                      {s}
                    </button>
                  ))}
                </div>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full border border-black/20 bg-[#F5F1EB] px-3.5 py-2.5 text-sm focus:border-[#0F766E] focus:outline-none"
                />
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Mobile number for SMS confirmation"
                  className="w-full border border-black/20 bg-[#F5F1EB] px-3.5 py-2.5 text-sm focus:border-[#0F766E] focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-[#0F766E] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#115E59]"
                >
                  Confirm {slot}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </form>
            )}
          </div>
        </section>
      </main>

      <PreviewFixDisclosure data={data} theme="light" />
      <MobileStickyActionBar
        phone={data.phone}
        actionLabel="Book slot"
        accentClass="bg-[#0F766E] text-white"
      />
    </div>
  )
}
