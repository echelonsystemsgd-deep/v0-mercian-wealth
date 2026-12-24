import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { WEBSITE_TYPE_META, type WebsiteType } from '@/lib/auditor/matrix-6x19'
import { AaaPreviewClient, type AaaPreviewData } from '@/components/preview/aaa-preview-client'

export const dynamic = 'force-dynamic'

function extractRatingFromNotes(notes?: string | null): string | null {
  const match = String(notes || '').match(/(\d(?:\.\d)?★\s*\(\d+\s*reviews?\))/i)
  return match ? match[1] : null
}

function getBuiltInDemoPreview(slug: string, calendlyUrl: string): AaaPreviewData | null {
  const demos: Record<string, Omit<AaaPreviewData, 'slug' | 'calendlyUrl'>> = {
    'wealth-showcase': {
      businessName: 'Meridian Chartered Accountants',
      websiteType: 'enquiry_quote',
      websiteTypeLabel: WEBSITE_TYPE_META.enquiry_quote.label,
      niche: 'Chartered Accountants & Tax Advisors',
      location: 'London, UK',
      phone: '+44 20 7946 0192',
      website: 'https://example.co.uk',
      ratingText: '4.9★ (94 Google reviews)',
      primaryPainPointLabel: 'Long forms',
      proofEvidence: 'Contact page requires a 9-field form with no tap-to-call or instant consultation CTA on mobile.',
      previewFixSummary: 'Savile Row editorial layout with a 3-field 30-second quote form and sticky mobile tap-to-call.',
    },
    'demo-enquiry-quote': {
      businessName: 'Meridian Chartered Accountants',
      websiteType: 'enquiry_quote',
      websiteTypeLabel: WEBSITE_TYPE_META.enquiry_quote.label,
      niche: 'Chartered Accountants & Tax Advisors',
      location: 'London, UK',
      phone: '+44 20 7946 0192',
      website: 'https://example.co.uk',
      ratingText: '4.9★ (94 Google reviews)',
      primaryPainPointLabel: 'Long forms',
      proofEvidence: 'Contact page requires a 9-field form with no tap-to-call alternative.',
      previewFixSummary: '3-field fixed-quote form paired with sticky mobile tap-to-call.',
    },
    'demo-authority': {
      businessName: 'Alder & Finch Private Wealth',
      websiteType: 'authority',
      websiteTypeLabel: WEBSITE_TYPE_META.authority.label,
      niche: 'Independent Wealth Management',
      location: 'Mayfair, London',
      phone: '+44 20 7946 0410',
      website: 'https://example.co.uk',
      ratingText: '5.0★ (42 Google reviews)',
      primaryPainPointLabel: 'Stale content',
      proofEvidence: 'Homepage footer still shows © 2021 and lacks a clear above-the-fold consultation route.',
      previewFixSummary: 'Private-bank obsidian editorial layout with partner credentials and confidential introduction form.',
    },
    'demo-lead-capture': {
      businessName: 'Thames Commercial & Mortgage Advisory',
      websiteType: 'lead_capture',
      websiteTypeLabel: WEBSITE_TYPE_META.lead_capture.label,
      niche: 'Whole-of-Market Mortgage Brokers',
      location: 'Birmingham, UK',
      phone: '+44 121 496 0280',
      website: 'https://example.co.uk',
      ratingText: '4.9★ (118 Google reviews)',
      primaryPainPointLabel: 'No capture',
      proofEvidence: 'Homepage lists services with no interactive eligibility check or fast callback capture.',
      previewFixSummary: '3-step 60-second mobile eligibility qualifier with zero credit-check friction.',
    },
    'demo-booking': {
      businessName: 'Kensington Private Client Office',
      websiteType: 'booking',
      websiteTypeLabel: WEBSITE_TYPE_META.booking.label,
      niche: 'Private Tax & Advisory Appointments',
      location: 'Kensington, London',
      phone: '+44 20 7946 0821',
      website: 'https://example.co.uk',
      ratingText: '4.9★ (76 Google reviews)',
      primaryPainPointLabel: 'No pricing',
      proofEvidence: 'No upfront guide consultation fees or live time slots visible on mobile.',
      previewFixSummary: 'Transparent guide consultation fees paired with a 2-tap live slot picker.',
    },
    'demo-ecom': {
      businessName: 'Hatton Sovereign Jewellers & Bullion',
      websiteType: 'ecom',
      websiteTypeLabel: WEBSITE_TYPE_META.ecom.label,
      niche: 'Fine Jewellery & UK Gold Bullion',
      location: 'Hatton Garden, London',
      phone: '+44 20 7946 0955',
      website: 'https://example.co.uk',
      ratingText: '5.0★ (164 Google reviews)',
      primaryPainPointLabel: 'Clunky flow',
      proofEvidence: 'Mobile shoppers had to tap through 5 pages with hidden GBP pricing and no email capture.',
      previewFixSummary: 'Gallery minimalist catalogue with upfront GBP pricing, 1-tap bag, and VIP rate-alert capture.',
    },
    'demo-checkout': {
      businessName: 'LedgerPro Fixed-Fee Accounting',
      websiteType: 'checkout',
      websiteTypeLabel: WEBSITE_TYPE_META.checkout.label,
      niche: 'Fixed-Fee SME Accounting Subscriptions',
      location: 'Manchester, UK',
      phone: '+44 161 496 0311',
      website: 'https://example.co.uk',
      ratingText: '4.8★ (89 Google reviews)',
      primaryPainPointLabel: 'Clunky flow',
      proofEvidence: 'Prospects had to book a manual call just to see monthly retainer fees or start onboarding.',
      previewFixSummary: 'Transparent 3-tier fixed monthly retainer selector with 1-screen digital onboarding.',
    },
  }

  const found = demos[slug]
  return found ? { ...found, slug, calendlyUrl } : null
}

async function resolvePreviewData(slug: string): Promise<AaaPreviewData | null> {
  const calendlyUrl =
    process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/mercianwealthgs/30min'

  const builtIn = getBuiltInDemoPreview(slug, calendlyUrl)
  if (builtIn) return builtIn

  if (!supabaseAdmin) return null

  const { data: lead } = await supabaseAdmin
    .from('leads')
    .select('*')
    .eq('preview_slug', slug)
    .limit(1)
    .maybeSingle()

  if (!lead) return null

  const meta = (lead.scraped_metadata || {}) as Record<string, any>
  const rawType = (lead.website_type || meta.website_type || 'enquiry_quote') as WebsiteType
  const websiteType: WebsiteType = WEBSITE_TYPE_META[rawType] ? rawType : 'enquiry_quote'
  const typeMeta = WEBSITE_TYPE_META[websiteType]

  const primaryPainPointLabel =
    lead.primary_pain_point_label ||
    meta.primary_pain_point_label ||
    meta.friction_title ||
    'Mobile Conversion Friction'

  const proofEvidence =
    lead.proof_evidence ||
    meta.proof_evidence ||
    meta.observable_problem ||
    'Mobile visitors tapping through from Google Maps lacked a clear, fast above-the-fold next step.'

  const detectedList = Array.isArray(lead.pain_points_detected)
    ? lead.pain_points_detected
    : Array.isArray(meta.pain_points_detected)
    ? meta.pain_points_detected
    : []
  const primaryObj = detectedList.find(
    (p: any) => p && Number(p.id) === Number(lead.primary_pain_point_id || meta.primary_pain_point_id)
  )

  return {
    slug,
    businessName: lead.business_name || lead.name || 'Private Client Practice',
    websiteType,
    websiteTypeLabel: typeMeta.label,
    niche: meta.niche || lead.local_business_niche || 'Wealth & Advisory',
    location: meta.location || meta.country || 'United Kingdom',
    phone: lead.phone || meta.discovered_uk_mobile || null,
    website: lead.website || null,
    ratingText: extractRatingFromNotes(lead.notes),
    primaryPainPointLabel,
    proofEvidence,
    previewFixSummary:
      primaryObj?.previewFixSummary ||
      meta.prototype_solution ||
      'Clean mobile-first executive layout with instant tap-to-call and a 30-second enquiry flow.',
    calendlyUrl,
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const data = await resolvePreviewData(slug)
  if (!data) {
    return { title: 'Preview Not Found | Mercian Wealth' }
  }
  return {
    title: `${data.businessName} — Sample Preview | Mercian Wealth`,
    description: `Private 1-page AAA website sample prepared for ${data.businessName} by Mercian Wealth.`,
    robots: { index: false, follow: false },
  }
}

export default async function DynamicLeadPreviewPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const data = await resolvePreviewData(slug)
  if (!data) notFound()

  return <AaaPreviewClient data={data} />
}
