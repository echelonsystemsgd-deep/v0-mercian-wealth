import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { supabaseAdmin } from '@/lib/supabase/admin'
import {
  WEBSITE_TYPE_META,
  type WebsiteType,
} from '@/lib/auditor/matrix-6x19'
import { AaaPreviewClient, type AaaPreviewData } from '@/components/preview/aaa-preview-client'

export const dynamic = 'force-dynamic'

function extractRatingFromNotes(notes?: string | null): string | null {
  const match = String(notes || '').match(/(\d(?:\.\d)?★\s*\(\d+\s*reviews?\))/i)
  return match ? match[1] : null
}

async function resolvePreviewData(slug: string): Promise<AaaPreviewData | null> {
  const calendlyUrl =
    process.env.NEXT_PUBLIC_CALENDLY_URL || 'https://calendly.com/mercianwealthgs/30min'

  // Built-in showcase fallback for instant testing
  if (slug === 'wealth-showcase') {
    return {
      slug,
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
      previewFixSummary: 'Streamlined 3-field 30-second enquiry form paired with sticky mobile tap-to-call and clear service pillars.',
      calendlyUrl,
    }
  }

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
    title: `${data.businessName} — Mobile-Fix Preview | Mercian Wealth`,
    description: `Private 1-page AAA website preview prepared for ${data.businessName} by Mercian Wealth.`,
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
