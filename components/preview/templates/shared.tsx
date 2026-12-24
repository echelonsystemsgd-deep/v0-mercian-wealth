'use client'

import { ArrowRight, Phone } from 'lucide-react'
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

/**
 * Subtle private walkthrough bar at the top of every preview so the prospect
 * immediately understands this is a tailored 1-page fix prepared for them,
 * with a direct link to book a 10-minute walkthrough with Gurtej.
 */
export function PreviewWalkthroughBar({ data }: { data: AaaPreviewData }) {
  return (
    <div className="sticky top-0 z-50 border-b border-[#C9A227]/30 bg-[#0A0A0E]/95 text-[#F3EFE6] backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2.5 px-4 py-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-[#C9A227]" />
          <span className="text-[#D6D1C7]">
            <strong className="text-[#F3EFE6]">Sample preview</strong> for{' '}
            <span className="text-[#E0B84C]">{data.businessName}</span>
            <span className="hidden sm:inline"> · Fixes: {data.primaryPainPointLabel}</span>
          </span>
        </div>
        <a
          href={data.calendlyUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[34px] items-center gap-1.5 bg-[#C9A227] px-3.5 py-1 font-semibold text-[#070709] transition hover:bg-[#DFB943]"
        >
          Book 10-min walkthrough
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  )
}

/**
 * Transparent audit-fix disclosure footer shown at the bottom of every preview
 * (keeps required facts and sample labelling visible per taste-copywriting).
 */
export function PreviewFixDisclosure({
  data,
  theme = 'dark',
}: {
  data: AaaPreviewData
  theme?: 'dark' | 'light'
}) {
  const isLight = theme === 'light'
  return (
    <section
      className={
        isLight
          ? 'border-t border-black/10 bg-[#F0ECE3] text-[#111318]'
          : 'border-t border-white/10 bg-[#0C0C10] text-[#F3EFE6]'
      }
    >
      <div className="mx-auto max-w-6xl px-5 py-12">
        <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#9A7420]">
          Private Sample · Mercian Wealth
        </p>
        <h3 className="mt-2 font-serif text-2xl">
          What this sample fixes for {data.businessName}
        </h3>
        <div className="mt-5 grid gap-6 text-sm md:grid-cols-2">
          <div className="border-l-2 border-rose-500/70 pl-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-rose-500">
              Observed issue ({data.primaryPainPointLabel})
            </p>
            <p className={isLight ? 'mt-1.5 text-zinc-700' : 'mt-1.5 text-zinc-300'}>
              {data.proofEvidence}
            </p>
          </div>
          <div className="border-l-2 border-[#C9A227] pl-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#B68D2C]">
              Fixed in this preview
            </p>
            <p className={isLight ? 'mt-1.5 text-zinc-700' : 'mt-1.5 text-zinc-300'}>
              {data.previewFixSummary}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <a
            href={data.calendlyUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 bg-[#C9A227] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#070709] transition hover:bg-[#DFB943]"
          >
            Book 10-min walkthrough
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <span className={isLight ? 'text-xs text-zinc-600' : 'text-xs text-zinc-400'}>
            Sample demonstration only. No live submissions are stored.
          </span>
        </div>
      </div>
    </section>
  )
}

/**
 * Sticky mobile action bar ensuring 1-tap Call + Primary Action on 390px screens.
 */
export function MobileStickyActionBar({
  phone,
  actionLabel,
  actionHref = '#primary-action',
  accentClass = 'bg-[#C9A227] text-[#070709]',
}: {
  phone: string | null
  actionLabel: string
  actionHref?: string
  accentClass?: string
}) {
  const telHref = phone ? `tel:${phone.replace(/[^+\d]/g, '')}` : null
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-[#0A0A0E]/95 p-3 backdrop-blur-md md:hidden">
      <div className="mx-auto flex max-w-md gap-2.5">
        {telHref && (
          <a
            href={telHref}
            className="flex min-h-[46px] flex-1 items-center justify-center gap-1.5 border border-white/20 text-xs font-semibold text-[#F3EFE6]"
          >
            <Phone className="h-4 w-4 text-[#C9A227]" />
            Call office
          </a>
        )}
        <a
          href={actionHref}
          className={`flex min-h-[46px] flex-1 items-center justify-center gap-1.5 text-xs font-bold ${accentClass}`}
        >
          {actionLabel}
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>
    </div>
  )
}
