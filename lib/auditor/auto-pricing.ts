/**
 * Canonical Mercian Wealth Auto-Pricing & Preset Tier Classifier.
 * Maps every audited prospect deterministically into one of our 3 preset commercial tiers
 * (or Hold = £0) so Admin Dashboard Pipeline Value, Live View, and Quotes stay 100% consistent.
 */

export type PresetTierKey = 'Practice Core' | 'Practice Growth OS' | 'Institutional Practice Engine' | 'Hold'

export interface AutoPricingResult {
  tier: PresetTierKey
  shortLabel: string
  setupGbp: number
  mrrGbp: number
  rationale: string
}

export function classifyProspectAutoPricing(input: {
  businessName?: string | null
  companySize?: string | null
  niche?: string | null
  businessType?: string | null
  websiteType?: string | null
  grade?: string | null
  status?: string | null
  primaryPainPointId?: number | null
  isPaused?: boolean
  isDisqualified?: boolean
}): AutoPricingResult {
  const grade = String(input.grade || '').trim().toUpperCase()
  const status = String(input.status || '').trim().toLowerCase()
  if (
    grade === 'HOLD' ||
    input.isDisqualified ||
    status === 'lost' ||
    status === 'spam' ||
    status === 'stop'
  ) {
    return {
      tier: 'Hold',
      shortLabel: 'Hold',
      setupGbp: 0,
      mrrGbp: 0,
      rationale: 'Excluded from pipeline (Hold / Disqualified / Lost)',
    }
  }

  const combined = `${input.businessName || ''} ${input.niche || ''} ${input.businessType || ''}`.toLowerCase()
  const size = String(input.companySize || '').toLowerCase()
  const wType = String(input.websiteType || '').toLowerCase()
  const painId = Number(input.primaryPainPointId || 0)

  // Tier 3 · Institutional Practice Engine (£4,995 setup + £99/mo care)
  // Multi-partner, LLP, Group, Medium/Large firms, Property Developers, Wealth Management, or E-Com/Checkout
  const isInstitutional =
    size.includes('medium') ||
    size.includes('large') ||
    size.includes('enterprise') ||
    wType === 'ecom' ||
    wType === 'checkout' ||
    /\b(llp|partners|group|wealth management|private client|property developer|commercial finance|investment)\b/i.test(
      combined
    )

  if (isInstitutional && (grade === 'A' || grade === 'B')) {
    return {
      tier: 'Institutional Practice Engine',
      shortLabel: 'Institutional',
      setupGbp: 4995,
      mrrGbp: 99,
      rationale: 'Multi-partner / high-ticket wealth practice needing bespoke infrastructure & AI automation',
    }
  }

  // Tier 2 · Practice Growth OS (£1,495 setup + £49/mo care)
  // Grade A/B firms with conversion/intake/booking/mobile friction (60-sec triage + diary sync + speed-to-lead)
  const isGrowthFriction =
    [1, 3, 5, 7, 12, 15, 18].includes(painId) ||
    wType === 'booking' ||
    wType === 'lead_capture' ||
    wType === 'enquiry_quote'

  if ((grade === 'A' || grade === 'B') && isGrowthFriction) {
    return {
      tier: 'Practice Growth OS',
      shortLabel: 'Growth OS',
      setupGbp: 1495,
      mrrGbp: 49,
      rationale: 'Active conversion/intake friction — 60-second triage, calendar sync & speed-to-lead routing',
    }
  }

  // Tier 1 · Practice Core (£595 setup + £29/mo care)
  // Foundational 48-hour mobile-first rebuild (SSL, stale content, outdated builder, or baseline C)
  return {
    tier: 'Practice Core',
    shortLabel: 'Core',
    setupGbp: 595,
    mrrGbp: 29,
    rationale: '48-hour mobile-first practice hub with direct call/email routing & 100% IP ownership',
  }
}
