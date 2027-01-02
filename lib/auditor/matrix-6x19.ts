import type { LiveAuditEvidence } from '@/lib/auditor/live-site-auditor'
import type { EmailSequence1Week } from '@/lib/outreach-sequences'

export type WebsiteType =
  | 'booking'
  | 'enquiry_quote'
  | 'authority'
  | 'ecom'
  | 'lead_capture'
  | 'checkout'

export type PainPointCategory = 'MISSING' | 'BROKEN' | 'OUTDATED' | 'UNDERPERFORMING'

export interface WebsiteTypeMeta {
  id: WebsiteType
  label: string
  problemsThatCount: number
  primaryGoal: string
  wealthExamples: string
}

export const WEBSITE_TYPE_META: Record<WebsiteType, WebsiteTypeMeta> = {
  booking: {
    id: 'booking',
    label: 'Booking',
    problemsThatCount: 18,
    primaryGoal: 'Book a consultation, appointment, or showroom visit',
    wealthExamples: 'Private client offices, bespoke jewellers, consultation-led advisory practices',
  },
  enquiry_quote: {
    id: 'enquiry_quote',
    label: 'Enquiry & Quote',
    problemsThatCount: 16,
    primaryGoal: 'Request a fee quote, callback, or onboarding enquiry',
    wealthExamples: 'Chartered accountants, tax practices, bookkeeping & payroll firms, commercial property',
  },
  authority: {
    id: 'authority',
    label: 'Authority',
    problemsThatCount: 16,
    primaryGoal: 'Build immediate trust and convert high-net-worth consultations',
    wealthExamples: 'Wealth managers, IFAs, private solicitors, M&A advisors, family offices',
  },
  ecom: {
    id: 'ecom',
    label: 'E-Com',
    problemsThatCount: 19,
    primaryGoal: 'Browse catalogue, see transparent pricing, and purchase online',
    wealthExamples: 'Bullion dealers, luxury watch & jewellery storefronts, investment collectibles',
  },
  lead_capture: {
    id: 'lead_capture',
    label: 'Lead Capture',
    problemsThatCount: 17,
    primaryGoal: 'Capture qualified prospect details via fast assessment or callback form',
    wealthExamples: 'Mortgage brokers, pension/equity release advisors, R&D tax credit specialists, insurance brokers',
  },
  checkout: {
    id: 'checkout',
    label: 'Checkout',
    problemsThatCount: 19,
    primaryGoal: 'Direct frictionless sign-up, retainer, or paid subscription checkout',
    wealthExamples: 'Fixed-fee accounting subscriptions, investor memberships, financial software & courses',
  },
}

export interface PainPointDefinition {
  id: number
  category: PainPointCategory
  name: string
  layer: 'A_CODE' | 'B_VISION'
  priorityRank: number
  applicableTypes: WebsiteType[]
}

const ALL_TYPES: WebsiteType[] = [
  'booking',
  'enquiry_quote',
  'authority',
  'ecom',
  'lead_capture',
  'checkout',
]

export const PAIN_POINTS_19: PainPointDefinition[] = [
  // MISSING (1-4)
  { id: 1, category: 'MISSING', name: 'No way to act', layer: 'A_CODE', priorityRank: 6, applicableTypes: ALL_TYPES },
  { id: 2, category: 'MISSING', name: 'No capture', layer: 'B_VISION', priorityRank: 9, applicableTypes: ['ecom', 'lead_capture', 'checkout'] },
  { id: 3, category: 'MISSING', name: 'No proof', layer: 'B_VISION', priorityRank: 8, applicableTypes: ALL_TYPES },
  { id: 4, category: 'MISSING', name: 'No pricing', layer: 'B_VISION', priorityRank: 7, applicableTypes: ['booking', 'ecom', 'checkout'] },

  // BROKEN (5-9) — Highest Priority
  { id: 5, category: 'BROKEN', name: 'Dead links', layer: 'A_CODE', priorityRank: 4, applicableTypes: ALL_TYPES },
  { id: 6, category: 'BROKEN', name: 'No SSL', layer: 'A_CODE', priorityRank: 1, applicableTypes: ALL_TYPES },
  { id: 7, category: 'BROKEN', name: 'Broken forms', layer: 'A_CODE', priorityRank: 3, applicableTypes: ALL_TYPES },
  { id: 8, category: 'BROKEN', name: 'Broken images', layer: 'A_CODE', priorityRank: 5, applicableTypes: ALL_TYPES },
  { id: 9, category: 'BROKEN', name: 'Domain issues', layer: 'A_CODE', priorityRank: 2, applicableTypes: ALL_TYPES },

  // OUTDATED (10-13)
  { id: 10, category: 'OUTDATED', name: 'Stale content', layer: 'A_CODE', priorityRank: 11, applicableTypes: ALL_TYPES },
  { id: 11, category: 'OUTDATED', name: 'Not mobile-friendly', layer: 'A_CODE', priorityRank: 10, applicableTypes: ALL_TYPES },
  { id: 12, category: 'OUTDATED', name: 'Old tech', layer: 'A_CODE', priorityRank: 13, applicableTypes: ALL_TYPES },
  { id: 13, category: 'OUTDATED', name: 'Dated design', layer: 'B_VISION', priorityRank: 12, applicableTypes: ALL_TYPES },

  // UNDERPERFORMING (14-19)
  { id: 14, category: 'UNDERPERFORMING', name: 'Weak headline', layer: 'A_CODE', priorityRank: 18, applicableTypes: ALL_TYPES },
  { id: 15, category: 'UNDERPERFORMING', name: 'Hidden or competing CTA', layer: 'A_CODE', priorityRank: 15, applicableTypes: ALL_TYPES },
  { id: 16, category: 'UNDERPERFORMING', name: 'Clunky flow', layer: 'B_VISION', priorityRank: 16, applicableTypes: ['booking', 'ecom', 'checkout'] },
  { id: 17, category: 'UNDERPERFORMING', name: 'Thin proof', layer: 'B_VISION', priorityRank: 19, applicableTypes: ALL_TYPES },
  { id: 18, category: 'UNDERPERFORMING', name: 'Long forms', layer: 'A_CODE', priorityRank: 14, applicableTypes: ALL_TYPES },
  { id: 19, category: 'UNDERPERFORMING', name: 'Slow speed', layer: 'A_CODE', priorityRank: 17, applicableTypes: ALL_TYPES },
]

export interface DetectedPainPoint {
  id: number
  category: PainPointCategory
  name: string
  layer: 'A_CODE' | 'B_VISION'
  priorityRank: number
  pageUrl: string
  pageLabel: string
  evidence: string
  emailFrictionLine: string
  previewFixSummary: string
}

export interface Matrix6x19Evaluation {
  websiteType: WebsiteType
  websiteTypeLabel: string
  problemsThatCount: number
  painPointsDetected: DetectedPainPoint[]
  primaryPainPoint: DetectedPainPoint | null
  proofPageUrl: string | null
  proofEvidence: string | null
}

/**
 * Deterministic Website-Type Classifier (tailored for the UK Wealth Market first,
 * while cleanly supporting all 6 conversion mechanisms).
 */
export function classifyWebsiteType(input: {
  businessName?: string | null
  niche?: string | null
  businessType?: string | null
  notes?: string | null
  finalUrl?: string | null
  hasEmbeddedBookingOrForm?: boolean
}): WebsiteType {
  const blob = [
    input.businessName,
    input.niche,
    input.businessType,
    input.notes,
    input.finalUrl,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

  // 1. E-Com (Jewellers, Bullion, Luxury Retail)
  if (/(jewel|bullion|gold\s*dealer|watch|boutique|store|shop|ecommerce|e-com|retail)/i.test(blob)) {
    return 'ecom'
  }

  // 2. Checkout (Subscriptions, Memberships, SaaS, Courses)
  if (/(subscription|membership|saas|software|platform|course|academy|checkout)/i.test(blob)) {
    return 'checkout'
  }

  // 3. Lead Capture (Mortgage Brokers, Equity Release, Insurance, R&D Tax Relief, Lending, Sourcing)
  if (/(mortgage|bridging|lending|loan|equity\s*release|insurance|protection|broker|r&d\s*tax|claim|sourcing|finance\s*broker)/i.test(blob)) {
    return 'lead_capture'
  }

  // 4. Authority (Wealth Management, IFAs, Financial Advisers, Private Clients, Solicitors, Family Office, M&A)
  if (/(wealth|private\s*client|financial\s*advis|financial\s*plann|investment|asset\s*manage|family\s*office|solicitor|law\s*firm|barrister|trust|probate|estate\s*plann|consultan|advisory)/i.test(blob)) {
    return 'authority'
  }

  // 5. Booking (Clinics, Showrooms, Appointment-first practices)
  if (/(clinic|dental|dentist|aesthet|salon|barber|physio|chiro|spa|restaurant|garage|showroom|appointment|booking)/i.test(blob)) {
    return 'booking'
  }

  // 6. Enquiry & Quote (Chartered Accountants, Bookkeeping, Tax, Payroll, Commercial Property, B2B)
  if (/(accountant|accounting|chartered|bookkeep|payroll|tax|audit|vat|mtd|surveyor|architect|estate\s*agent|letting|commercial\s*property|builder|roofer|contractor)/i.test(blob)) {
    return 'enquiry_quote'
  }

  return 'enquiry_quote'
}

function getFriendlyPageLabel(pageUrl: string, contactPageUrl: string | null): string {
  if (contactPageUrl && pageUrl === contactPageUrl) return 'Contact page'
  try {
    const pathname = new URL(pageUrl).pathname.toLowerCase()
    if (!pathname || pathname === '/') return 'homepage'
    if (pathname.includes('contact') || pathname.includes('enquir')) return 'Contact page'
    if (pathname.includes('about')) return 'About page'
    if (pathname.includes('book')) return 'Booking page'
    return `${pathname.replace(/^\/|\/$/g, '')} page`
  } catch {
    return 'homepage'
  }
}

function isPainPointApplicable(id: number, websiteType: WebsiteType): boolean {
  const def = PAIN_POINTS_19.find((p) => p.id === id)
  return Boolean(def && def.applicableTypes.includes(websiteType))
}

/**
 * Evaluates all Layer A deterministic checks from LiveAuditEvidence against the
 * 6x19 Matrix, strictly filtering out non-applicable pain points and ranking
 * BROKEN > MISSING > OUTDATED > UNDERPERFORMING.
 */
export function evaluate6x19PainPoints(
  websiteType: WebsiteType,
  evidence: LiveAuditEvidence
): Matrix6x19Evaluation {
  const detected: DetectedPainPoint[] = []
  const homeUrl = evidence.finalUrl || evidence.requestedUrl
  const contactUrl = evidence.contactPageUrl || homeUrl

  const pushIfApplicable = (
    id: number,
    pageUrl: string,
    evidenceText: string,
    emailFrictionLine: string,
    previewFixSummary: string
  ) => {
    if (!isPainPointApplicable(id, websiteType)) return
    const def = PAIN_POINTS_19.find((p) => p.id === id)
    if (!def) return
    detected.push({
      id: def.id,
      category: def.category,
      name: def.name,
      layer: def.layer,
      priorityRank: def.priorityRank,
      pageUrl,
      pageLabel: getFriendlyPageLabel(pageUrl, evidence.contactPageUrl),
      evidence: evidenceText,
      emailFrictionLine,
      previewFixSummary,
    })
  }

  // #6 No SSL (BROKEN) — strictly flag ONLY when real HTTPS fails (never on WAF-blocked HTTP redirect probes)
  if (!evidence.httpsSupported) {
    const detail = `HTTPS failed on ${homeUrl}; visitors see a browser security warning.`
    pushIfApplicable(
      6,
      homeUrl,
      detail,
      'the browser shows a "Not Secure" warning when opening the site on mobile',
      'Full HTTPS enforcement, clean SSL padlock, and modern mobile trust header'
    )
  }

  // #9 Domain issues (BROKEN)
  if (evidence.unreachableReason || (evidence.httpStatus !== null && evidence.httpStatus >= 500)) {
    pushIfApplicable(
      9,
      homeUrl,
      `Site returned ${evidence.httpStatus || 'connection error'} (${evidence.unreachableReason || 'server unavailable'}).`,
      'the website failed to load cleanly when tapping through from Google Maps',
      'Fast, always-online cloud hosting with instant mobile load and zero downtime'
    )
  }

const DROPDOWN_PARENT_NAV_LABELS = new Set([
  'home',
  'about',
  'about us',
  'services',
  'our services',
  'contact',
  'contact us',
  'locations',
  'resources',
  'more',
  'menu',
  'sectors',
  'team',
  'insights',
  'news',
  'blog',
])

  // #5 Dead links (BROKEN) — strictly exclude common dropdown-parent nav labels
  const realDeadNavLabels = evidence.deadNavLabels.filter(
    (lbl) => !DROPDOWN_PARENT_NAV_LABELS.has(String(lbl || '').trim().toLowerCase())
  )
  if (evidence.brokenTelLinks.length > 0 || evidence.deadEmailLinksCount > 0 || realDeadNavLabels.length > 0) {
    const parts: string[] = []
    if (evidence.brokenTelLinks.length > 0) parts.push(`broken tel: link (${evidence.brokenTelLinks[0]})`)
    if (evidence.deadEmailLinksCount > 0) parts.push(`${evidence.deadEmailLinksCount} broken mailto link(s)`)
    if (realDeadNavLabels.length > 0) parts.push(`dead menu link (${realDeadNavLabels[0]})`)
    pushIfApplicable(
      5,
      homeUrl,
      `Verified dead link(s) on ${homeUrl}: ${parts.join(', ')}.`,
      evidence.brokenTelLinks.length > 0
        ? 'tapping the phone link on mobile does not dial properly'
        : realDeadNavLabels.length > 0
        ? `tapping "${realDeadNavLabels[0]}" leads to a dead link`
        : 'the email link does not open a valid address when tapped on mobile',
      'Clean working tap-to-call, email, and navigation actions verified on iPhone and Android'
    )
  }

  // #7 Broken forms / PDF walls (BROKEN)
  if (evidence.hasPdfApplicationWall || evidence.blankWhatsAppLinks > 0) {
    pushIfApplicable(
      7,
      contactUrl,
      evidence.hasPdfApplicationWall
        ? `Contact/enquiry flow forces a downloadable PDF wall instead of a mobile web form on ${contactUrl}.`
        : `Blank/unconfigured WhatsApp link found on ${homeUrl}.`,
      evidence.hasPdfApplicationWall
        ? 'to get started on mobile you have to download a PDF instead of filling in a quick form'
        : 'the WhatsApp button opens a blank link instead of starting a chat',
      'Instant 30-second mobile enquiry form with working tap-to-call and WhatsApp routing'
    )
  }

  // #1 No way to act (MISSING) — never flag if WhatsApp, phone, or contact/quote action exists
  const hasAnyContactAction =
    evidence.hasHeroCta ||
    evidence.telLinksCount > 0 ||
    evidence.validWhatsAppLinks > 0 ||
    Boolean(evidence.discoveredWhatsAppUrl) ||
    evidence.hasEmbeddedBookingOrForm ||
    evidence.plainTextPhonesFound.length > 0

  if (!hasAnyContactAction && !/performing security verification|just a moment|cloudflare/i.test(String(evidence.h1Text || ''))) {
    pushIfApplicable(
      1,
      homeUrl,
      `No clickable phone link (tel:), WhatsApp, hero CTA, or booking/enquiry button found above the fold on ${homeUrl}.`,
      'there is no tap-to-call or clear enquiry button when the page loads on mobile, so someone has to hunt around to get in touch',
      'Clear above-the-fold tap-to-call button, instant consultation CTA, and mobile action bar'
    )
  }

  // #11 Not mobile-friendly (OUTDATED)
  if (!evidence.hasViewportMeta) {
    pushIfApplicable(
      11,
      homeUrl,
      `Missing responsive mobile viewport meta tag on ${homeUrl}.`,
      'the site is not formatted for mobile screens, so visitors have to pinch and zoom to read it',
      'Mobile-first responsive layout engineered cleanly for 390px iPhone and Android screens'
    )
  }

  // #10 Stale content (OUTDATED)
  const currentYear = new Date().getFullYear()
  if (evidence.copyrightYear !== null && evidence.copyrightYear <= currentYear - 2) {
    pushIfApplicable(
      10,
      homeUrl,
      `Footer copyright displays ${evidence.copyrightYear} on ${homeUrl}.`,
      `the bottom of the page still shows ${evidence.copyrightYear}, which can make visitors wonder if the practice is still active`,
      'Refreshed 2027 executive layout with current year, live credibility signals, and clear services'
    )
  }

  // #18 Long forms (UNDERPERFORMING)
  const maxInputs = Math.max(evidence.homepageFormInputs, evidence.contactFormInputs)
  if (maxInputs >= 6 && evidence.telLinksCount === 0) {
    const formPage = evidence.contactFormInputs >= evidence.homepageFormInputs ? contactUrl : homeUrl
    pushIfApplicable(
      18,
      formPage,
      `${maxInputs} visible form inputs found on ${formPage} with no tap-to-call alternative.`,
      `the main way to enquire is a ${maxInputs}-field form with no quick tap-to-call or booking button`,
      'Streamlined 3-field quick enquiry form paired with a one-tap call and consultation button'
    )
  }

  // #15 Hidden or competing CTA (UNDERPERFORMING)
  if (!evidence.hasHeroCta && (evidence.telLinksCount > 0 || evidence.hasEmbeddedBookingOrForm)) {
    pushIfApplicable(
      15,
      homeUrl,
      `No primary action CTA button detected in the opening hero section of ${homeUrl}.`,
      'there is no obvious next-step button at the top of the page when it opens on a phone',
      'Focused single primary CTA right above the mobile fold so prospects act in one tap'
    )
  }

  // #19 Slow speed (UNDERPERFORMING) — ONLY flag genuinely slow 3.5s+ server TTFB (never HTML size alone)
  if (evidence.ttfbMs >= 3500) {
    pushIfApplicable(
      19,
      homeUrl,
      `Measured ${evidence.ttfbMs}ms server TTFB on ${homeUrl}.`,
      'the page takes over three seconds to start loading before anything appears on screen',
      'Sub-second mobile page load engineered on Next.js edge architecture'
    )
  }

  // #14 Weak headline (UNDERPERFORMING) — ONLY flag explicit generic "Welcome to / Home" H1s.
  // Never flag missing <h1> because modern themes frequently style clear visible hero headlines as <h2>.
  const h1Lower = String(evidence.h1Text || '').trim().toLowerCase()
  if (evidence.hasH1 && /^welcome(\s+to)?\b|^home$|^index$/i.test(h1Lower)) {
    pushIfApplicable(
      14,
      homeUrl,
      `Generic opening headline "${evidence.h1Text}" on ${homeUrl}.`,
      `the opening headline just says "${evidence.h1Text}" instead of clearly showing who you help and how to get started`,
      'Sharp executive headline clearly stating your niche, UK location, and immediate next step'
    )
  }

  // #12 Old tech (OUTDATED — lowest priority fallback unless paired with visual issues)
  const legacyStack = evidence.techStack.filter((t) =>
    /(wpbakery|divi|avada|wix|godaddy|weebly|squarespace 7\.0|jquery 1\.|bootstrap 3)/i.test(t)
  )
  if (legacyStack.length > 0) {
    pushIfApplicable(
      12,
      homeUrl,
      `Legacy site stack detected (${legacyStack.join(', ')}) on ${homeUrl}.`,
      `the layout feels cramped and hard to tap through cleanly on newer phones`,
      'Modern bespoke Next.js architecture replacing legacy templates with zero bloat'
    )
  }

  // Sort strictly by priorityRank (BROKEN -> MISSING -> OUTDATED -> UNDERPERFORMING)
  detected.sort((a, b) => a.priorityRank - b.priorityRank)

  const primary = detected[0] || null
  const meta = WEBSITE_TYPE_META[websiteType]

  return {
    websiteType,
    websiteTypeLabel: meta.label,
    problemsThatCount: meta.problemsThatCount,
    painPointsDetected: detected,
    primaryPainPoint: primary,
    proofPageUrl: primary?.pageUrl || null,
    proofEvidence: primary?.evidence || null,
  }
}

function formatCleanPagePath(rawUrl?: string | null): string {
  if (!rawUrl) return ''
  return String(rawUrl)
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '')
}

function toPlainSentence(line: string): string {
  const cleaned = String(line || '')
    .trim()
    .replace(/\u2014|\u2013/g, ', ')
    .replace(/\bviewport\s+width\b/gi, 'phone screen')
    .replace(/\bhorizontal\s+scrolling\b/gi, 'dragging the screen sideways')
    .replace(/\b(outdated|ugly|terrible|bad\s+layout|poorly\s+designed|amateur)\b/gi, 'behind the times')
    .replace(/\s+/g, ' ')
  if (!cleaned) return 'The page is difficult to use cleanly on a phone.'
  const cap = cleaned.charAt(0).toUpperCase() + cleaned.slice(1)
  return /[.!?]$/.test(cap) ? cap : `${cap}.`
}

/**
 * Generates plain-English, exact-page, zero-jargon 4-touch same-thread email outreach
 * following the email_architecture.md doctrine:
 *  - Touch 1 (Day 1): Observable plain-English friction + exact page path + fix ready + <2 min + binary micro-yes
 *  - Touch 2 (+3d): Progress, not reminders (zero banned words like "just bumping" / "checking in")
 *  - Touch 3 (+2d): Scope compression + explicit stop-following-up boundary
 *  - Touch 4 (+2d): 15-word binary ask (administration, not persuasion)
 * Strictly zero em-dashes, zero technical jargon, sender name only ("Gurtej").
 */
function possessive(name: string): string {
  const s = String(name || '').trim()
  if (!s) return "your firm's"
  return /s$/i.test(s) ? `${s}'` : `${s}'s`
}

export function buildV3PainPointEmailSequence(input: {
  businessName: string
  firstName: string
  primaryPainPoint: DetectedPainPoint
}): EmailSequence1Week {
  const { businessName, firstName, primaryPainPoint } = input
  const greetingName = firstName && firstName.toLowerCase() !== 'director' ? firstName : 'there'
  const bizPoss = possessive(businessName)
  const pageLabel = primaryPainPoint.pageLabel || 'homepage'
  const cleanPath = formatCleanPagePath(primaryPainPoint.pageUrl)
  const pageRef = cleanPath ? `${pageLabel} (${cleanPath})` : pageLabel
  const frictionSentence = toPlainSentence(primaryPainPoint.emailFrictionLine)
  const subject = `Quick note on ${bizPoss} ${pageLabel}`

  const day1Body = [
    `Hi ${greetingName},`,
    '',
    `I was looking at ${bizPoss} ${pageRef} on my phone earlier.`,
    '',
    frictionSentence,
    '',
    `When a potential client opens the page on their phone and runs into that, they often leave and try the next firm instead of getting in touch.`,
    '',
    `I have actually put together a fix for that exact issue on ${bizPoss} ${pageLabel}. It takes under two minutes to look at, with no obligation.`,
    '',
    `Would you like me to send it over? A quick yes or no is completely fine.`,
    '',
    `Gurtej`,
  ].join('\n')

  const day3Body = [
    `Hi ${greetingName},`,
    '',
    `Quick follow-on to my note about ${bizPoss} ${pageRef}.`,
    '',
    `Most owners only spot this when they open the page on their own phone, because it looks fine on a desktop computer.`,
    '',
    `I still have the fix ready to share for ${businessName} and it takes under two minutes to view. Would you like me to send it over?`,
    '',
    `Gurtej`,
  ].join('\n')

  const day5Body = [
    `Hi ${greetingName},`,
    '',
    `Keeping this short. The fix I put together only covers that one issue on ${bizPoss} ${pageLabel} so visitors on their phone can read it cleanly and get in touch easily.`,
    '',
    `It takes under two minutes to look at, and I will stop following up after this if it is not a priority.`,
    '',
    `Would you like me to send it over?`,
    '',
    `Gurtej`,
  ].join('\n')

  const day7Body = [
    `Should I send over the fix for ${bizPoss} ${pageLabel}, or leave it for now?`,
    '',
    `Gurtej`,
  ].join('\n')

  return {
    day1_subject: subject,
    day1_body: day1Body,
    day3_subject: `Re: ${subject}`,
    day3_body: day3Body,
    day5_subject: `Re: ${subject}`,
    day5_body: day5Body,
    day7_subject: `Re: ${subject}`,
    day7_body: day7Body,
  }
}

export function generatePreviewSlug(businessName: string, leadId?: string | null): string {
  const base = String(businessName || 'client')
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48)
  const suffix = leadId ? `-${String(leadId).replace(/[^a-z0-9]/gi, '').slice(0, 6).toLowerCase()}` : ''
  return `${base || 'wealth-firm'}${suffix}`
}
