'use client'

import { useState } from 'react'
import { ArrowRight, Check, CheckCircle2, Lock, ShieldCheck } from 'lucide-react'
import {
  MobileStickyActionBar,
  PreviewFixDisclosure,
  PreviewWalkthroughBar,
  type AaaPreviewData,
} from './shared'

const PLANS = [
  {
    id: 'core',
    name: 'Core Compliance',
    monthly: 195,
    features: ['Annual accounts & corporation tax', 'Companies House filings', 'Dedicated email support'],
  },
  {
    id: 'growth',
    name: 'Executive Retainer',
    monthly: 395,
    popular: true,
    features: ['Everything in Core', 'Quarterly VAT, payroll & management reports', 'Direct partner review calls'],
  },
  {
    id: 'group',
    name: 'Group & Advisory',
    monthly: 750,
    features: ['Multi-entity structuring', 'Monthly board pack & cashflow forecast', 'Priority partner WhatsApp'],
  },
]

/**
 * TEMPLATE 06 — CHECKOUT (Crisp Fintech Slate + Cobalt + Emerald Trust)
 * Built for Fixed-Fee Retainers, Subscriptions, Memberships & Digital Onboarding.
 */
export function CheckoutTemplate({ data }: { data: AaaPreviewData }) {
  const [selectedId, setSelectedId] = useState('growth')
  const [email, setEmail] = useState('')
  const [company, setCompany] = useState('')
  const [done, setDone] = useState(false)

  const plan = PLANS.find((p) => p.id === selectedId) || PLANS[1]

  return (
    <div className="min-h-screen bg-[#0B0E14] text-[#F8FAFC] antialiased pb-20 md:pb-0">
      <PreviewWalkthroughBar data={data} />

      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
          <div>
            <p className="font-semibold tracking-tight text-white">{data.businessName}</p>
            <p className="text-xs text-slate-400">Fixed-Fee Digital Onboarding · {data.location}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
            <Lock className="h-3.5 w-3.5" />
            256-bit Encrypted Checkout
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12">
        <div className="max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-blue-400">
            Transparent Pricing · Cancel Anytime
          </p>
          <h1 className="mt-2 font-serif text-4xl leading-tight text-white sm:text-5xl">
            Choose your fixed monthly plan and onboard in 2 minutes.
          </h1>
        </div>

        <div id="primary-action" className="mt-10 grid gap-8 lg:grid-cols-12">
          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {PLANS.map((p) => {
              const active = p.id === selectedId
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedId(p.id)}
                  className={`flex flex-col justify-between border p-5 text-left transition ${
                    active
                      ? 'border-blue-500 bg-blue-500/10'
                      : 'border-white/10 bg-[#111622] hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-white">{p.name}</span>
                      {p.popular && (
                        <span className="bg-blue-600 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-3 font-mono text-2xl font-bold text-white">
                      £{p.monthly}
                      <span className="text-xs font-normal text-slate-400">/mo + VAT</span>
                    </p>
                    <ul className="mt-4 space-y-2 text-xs text-slate-300">
                      {p.features.map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </button>
              )
            })}
          </div>

          <div className="border border-white/15 bg-[#111622] p-6 lg:col-span-5">
            <p className="text-xs font-mono uppercase tracking-wider text-slate-400">
              Order Summary
            </p>
            <div className="mt-3 flex items-baseline justify-between border-b border-white/10 pb-4">
              <span className="text-sm font-semibold text-white">{plan.name}</span>
              <span className="font-mono text-lg font-bold text-white">£{plan.monthly}/mo</span>
            </div>

            {done ? (
              <div className="mt-5 border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-100">
                <div className="flex items-center gap-2 font-bold text-emerald-300">
                  <CheckCircle2 className="h-4 w-4" />
                  Sample checkout complete
                </div>
                <p className="mt-1.5">
                  On your live site, Stripe/Direct Debit activates instantly and triggers your
                  client onboarding portal automatically.
                </p>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault()
                  setDone(true)
                }}
                className="mt-5 space-y-3.5"
              >
                <input
                  required
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Company name"
                  className="w-full border border-white/15 bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Director email address"
                  className="w-full border border-white/15 bg-[#0B0E14] px-3.5 py-2.5 text-sm text-white focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 bg-blue-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-blue-500"
                >
                  Start {plan.name} (£{plan.monthly}/mo)
                  <ArrowRight className="h-4 w-4" />
                </button>
                <p className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                  30-day notice · No long-term lock-in · Sample preview only
                </p>
              </form>
            )}
          </div>
        </div>
      </main>

      <PreviewFixDisclosure data={data} theme="dark" />
      <MobileStickyActionBar
        phone={data.phone}
        actionLabel={`Start £${plan.monthly}/mo`}
        accentClass="bg-blue-600 text-white"
      />
    </div>
  )
}
