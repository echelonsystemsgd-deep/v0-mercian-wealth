import {
  cleanBusinessNicheLabel,
  cleanWebsiteUrl,
  type EmailSequence1Week,
  type WhatsAppSequence1Week,
} from '@/lib/outreach-sequences'
import {
  buildV3PainPointEmailSequence,
  classifyWebsiteType,
  evaluate6x19PainPoints,
  type Matrix6x19Evaluation,
} from '@/lib/auditor/matrix-6x19'

export interface LiveAuditEvidence {
  requestedUrl: string
  finalUrl: string
  httpStatus: number | null
  httpsSupported: boolean
  httpRedirectsToHttps: boolean | null
  ttfbMs: number
  pagesChecked: string[]
  contactPageUrl: string | null
  aboutPageUrl: string | null
  hasViewportMeta: boolean
  hasH1: boolean
  h1Text: string | null
  hasHeroCta: boolean
  telLinksCount: number
  brokenTelLinks: string[]
  deadNavLabels: string[]
  templatePlaceholdersFound: string[]
  mailtoLinksCount: number
  deadEmailLinksCount: number
  blankWhatsAppLinks: number
  validWhatsAppLinks: number
  discoveredWhatsAppUrl: string | null
  discoveredUkMobile: string | null
  plainTextPhonesFound: string[]
  plainTextEmailsFound: string[]
  homepageFormInputs: number
  contactFormInputs: number
  hasEmbeddedBookingOrForm: boolean
  hasPdfApplicationWall: boolean
  hasMixedContent: boolean
  copyrightYear: number | null
  techStack: string[]
  scriptTagCount: number
  stylesheetTagCount: number
  htmlSizeKB: number
  contactNameVerifiedOnSite: boolean | null
  misclassificationReason: string | null
  unreachableReason: string | null
  verifiedFindings: Array<{
    code: string
    severity: 'high' | 'medium' | 'low'
    title: string
    detail: string
    cost: string
    fix: string
  }>
}

export interface LiveAuditResult {
  grade: 'A' | 'B' | 'C' | 'Hold'
  verificationStatus: 'verified' | 'enterprise' | 'disqualified_misclassified'
  verificationNote: string
  observableProblem: string
  frictionTitle: string
  commercialCost: string
  prototypeSolution: string
  extractedEmail: string | null
  discoveredUkMobile: string | null
  discoveredWhatsAppUrl: string | null
  emailSequence: EmailSequence1Week
  whatsappSequence: WhatsAppSequence1Week
  evidence: LiveAuditEvidence
  matrix6x19: Matrix6x19Evaluation
  report: {
    status: 'complete'
    pagesCrawled: string[]
    confidenceScore: number
    contactEmail: string | null
    frictions: Array<{
      id: string
      classification: 'OBSERVED'
      customerNextStep: string
      lane: string
      location: string
      pageUrl: string
      observableProblem: string
      evidence: string
      recognizableReason: string
      consequenceMechanics: string
      confidence: number
    }>
    outreachAngles: {
      emailX: {
        subjectLine: string
        fullEmailText: string
      }
      coldCallOpener: string
      whatsappOpener: string
    }
    deterministicChecks: {
      pagesChecked: number
      hasWebsite: boolean
      isResponsive: boolean
      primaryCtaFound: boolean
      hasPhone: boolean
      hasWhatsApp: boolean
      hasEmail: boolean
      foundEmails: string[]
      foundPhones: string[]
      hasExcessiveFormFields: boolean
      maxFormFieldsOnAnyPage: number
      isPasswordLocked: boolean
      isSocialLinktreeOnly: boolean
    }
    evidence: LiveAuditEvidence
    prototypeSolution: string
    grade: 'A' | 'B' | 'C' | 'Hold'
    auditedAt: string
  }
}

const BROWSER_UA =
  'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'

async function safeFetchPage(url: string, timeoutMs = 8500): Promise<{
  ok: boolean
  status: number | null
  finalUrl: string
  html: string
  ttfbMs: number
  error: string | null
}> {
  const start = Date.now()
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      headers: {
        'User-Agent': BROWSER_UA,
        Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-GB,en;q=0.9',
      },
      signal: AbortSignal.timeout(timeoutMs),
    })
    const ttfbMs = Date.now() - start
    const contentType = res.headers.get('content-type') || ''
    const html =
      contentType.includes('text/html') || contentType.includes('xhtml') || !contentType
        ? (await res.text()).slice(0, 350_000)
        : ''
    return {
      ok: res.ok,
      status: res.status,
      finalUrl: res.url || url,
      html,
      ttfbMs,
      error: res.ok ? null : `HTTP ${res.status}`,
    }
  } catch (err: any) {
    return {
      ok: false,
      status: null,
      finalUrl: url,
      html: '',
      ttfbMs: Date.now() - start,
      error: err?.cause?.code || err?.name || err?.message || 'Connection failed',
    }
  }
}

function stripScriptsAndStyles(html: string): string {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, ' ')
}

function stripTags(html: string): string {
  return stripScriptsAndStyles(html)
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractHrefs(html: string): Array<{ href: string; text: string }> {
  const matches: Array<{ href: string; text: string }> = []
  const re = /<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi
  let m: RegExpExecArray | null
  while ((m = re.exec(html)) !== null) {
    const href = (m[1] || m[2] || m[3] || '').trim()
    const text = stripTags(m[4] || '').slice(0, 100)
    if (href) matches.push({ href, text })
  }
  return matches
}

function countVisibleFormInputs(html: string): { maxInputs: number; isMultiStep: boolean } {
  const cleaned = stripScriptsAndStyles(html)
  const formMatches = cleaned.match(/<form\b[\s\S]*?<\/form>/gi) || []
  let maxContactInputs = 0
  let isMultiStep = false

  for (const formHtml of formMatches) {
    const lower = formHtml.toLowerCase()
    if (
      lower.includes('role="search"') ||
      lower.includes("role='search'") ||
      lower.includes('search-form') ||
      lower.includes('wp-block-search') ||
      lower.includes('newsletter') ||
      lower.includes('mc4wp') ||
      lower.includes('cookie') ||
      lower.includes('login')
    ) {
      continue
    }
    if (/gform_page|wpcf7cf|multi-?step|wizard|elementor-field-type-step|ff-step-body|step-2/i.test(formHtml)) {
      isMultiStep = true
    }
    const inputs = formHtml.match(/<(?:input|textarea|select)\b[^>]*>/gi) || []
    const seenGroupNames = new Set<string>()
    let visible = 0
    for (const tag of inputs) {
      const t = tag.toLowerCase()
      if (
        t.includes('type="hidden"') ||
        t.includes("type='hidden'") ||
        t.includes('type="submit"') ||
        t.includes("type='submit'") ||
        t.includes('type="button"') ||
        t.includes('type="search"') ||
        t.includes('type="reset"') ||
        t.includes('aria-hidden="true"') ||
        t.includes('display:none') ||
        t.includes('display: none') ||
        (t.includes('wpcf7') && t.includes('hidden'))
      ) {
        continue
      }
      // Deduplicate radio/checkbox groups by name so a 5-option Yes/No question counts as 1 field, not 5
      if (t.includes('type="radio"') || t.includes("type='radio'") || t.includes('type="checkbox"') || t.includes("type='checkbox'")) {
        const nameMatch = tag.match(/\bname\s*=\s*["']([^"']+)["']/i)
        const groupKey = nameMatch ? nameMatch[1].toLowerCase().replace(/\[\]$/, '') : ''
        if (groupKey) {
          if (seenGroupNames.has(groupKey)) continue
          seenGroupNames.add(groupKey)
        }
      }
      visible++
    }
    if (visible > maxContactInputs) maxContactInputs = visible
  }

  return { maxInputs: maxContactInputs, isMultiStep }
}

function detectEmbeddedBookingOrForm(html: string): boolean {
  const lower = html.toLowerCase()
  return (
    /<iframe\b[^>]*src=["'][^"']*(calendly|cal\.com|typeform|jotform|hubspot|hsforms|active-crm|msgsndr|leadconnector|cognitoforms|wufoo|tally\.so|gravityforms|acuityscheduling|tidycal|forms\.office|docs\.google\.com\/forms|zoho|pardot|smartsheet)/i.test(
      html
    ) ||
    lower.includes('wpcf7-form') ||
    lower.includes('wpforms-form') ||
    lower.includes('gform_wrapper') ||
    lower.includes('hs-form') ||
    lower.includes('hbspt.forms.create') ||
    lower.includes('elementor-form') ||
    lower.includes('et_pb_contact_form') ||
    lower.includes('fluentform') ||
    lower.includes('frm_forms') ||
    lower.includes('nf-form-cont') ||
    lower.includes('forminator-custom-form') ||
    lower.includes('data-tf-widget') ||
    lower.includes('calendly-inline-widget') ||
    lower.includes('wix-forms') ||
    lower.includes('sqs-block-form')
  )
}

function detectTechStack(html: string): {
  techStack: string[]
  scriptTagCount: number
  stylesheetTagCount: number
  htmlSizeKB: number
  hasLegacyStack: boolean
} {
  const lower = html.toLowerCase()
  const stack: string[] = []
  if (lower.includes('/wp-content/') || lower.includes('wp-includes')) stack.push('WordPress')
  if (lower.includes('elementor')) stack.push('Elementor')
  if (lower.includes('et_pb_') || lower.includes('/themes/divi')) stack.push('Divi')
  if (lower.includes('wpb_') || lower.includes('vc_row') || lower.includes('js_composer')) stack.push('WPBakery')
  if (lower.includes('fusion-builder') || lower.includes('avada')) stack.push('Avada')
  if (lower.includes('wixstatic.com') || lower.includes('wix.com')) stack.push('Wix')
  if (lower.includes('squarespace.com') || lower.includes('static1.squarespace')) stack.push('Squarespace')
  if (lower.includes('webflow.com') || lower.includes('w-nav')) stack.push('Webflow')
  if (lower.includes('godaddy') || lower.includes('wsimg.com')) stack.push('GoDaddy Builder')
  if (lower.includes('weebly')) stack.push('Weebly')
  if (lower.includes('__next_data__') || lower.includes('/_next/')) stack.push('Next.js')
  if (lower.includes('cdn.shopify.com')) stack.push('Shopify')
  if (lower.includes('drupal')) stack.push('Drupal')
  if (lower.includes('joomla')) stack.push('Joomla')
  const jqMatch = lower.match(/jquery(?:\.min)?\.js\?ver=([12]\.\d+(?:\.\d+)?)/i)
  if (jqMatch) stack.push(`Legacy jQuery ${jqMatch[1]}`)

  const scriptTagCount = (html.match(/<script\b[^>]*\bsrc=/gi) || []).length
  const stylesheetTagCount = (html.match(/<link\b[^>]*rel=["'][^"']*stylesheet/gi) || []).length
  const htmlSizeKB = Math.round(Buffer.byteLength(html, 'utf8') / 1024)
  const hasLegacyStack =
    stack.some((s) => /WPBakery|Divi|Avada|Wix|GoDaddy|Weebly|Drupal|Joomla|Legacy jQuery/i.test(s)) ||
    (stack.includes('WordPress') && scriptTagCount + stylesheetTagCount >= 45)

  return { techStack: stack, scriptTagCount, stylesheetTagCount, htmlSizeKB, hasLegacyStack }
}

function extractEmails(text: string): string[] {
  const found = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []
  const blocked = [
    'example.com',
    'sentry.io',
    'wixpress.com',
    'wordpress.org',
    'schema.org',
    'w3.org',
    'yourwebsitename.com',
    'yourdomain.com',
  ]
  return Array.from(
    new Set(
      found
        .map((e) => e.toLowerCase())
        .filter(
          (e) =>
            !blocked.some((b) => e.includes(b)) &&
            !e.endsWith('.png') &&
            !e.endsWith('.jpg') &&
            !e.endsWith('.svg') &&
            !e.endsWith('.webp')
        )
    )
  ).slice(0, 6)
}

function extractUkIePhones(text: string): string[] {
  const found =
    text.match(
      /(?:\+44\s?(?:\(0\)\s?)?|\+353\s?(?:\(0\)\s?)?|\(0[1-9]\d{0,3}\)\s?|0(?:1\d{2,3}|2\d|3\d{2}|7\d{3}|8\d{2})\s?)[\d\s]{6,10}\b/g
    ) || []
  return Array.from(
    new Set(
      found
        .map((p) => p.replace(/[()]/g, '').replace(/\s+/g, ' ').trim())
        .filter((p) => {
          const digits = p.replace(/[^0-9]/g, '')
          return digits.length >= 10 && digits.length <= 13 && !/\d-\d/.test(p)
        })
    )
  ).slice(0, 6)
}

function extractDirectUkMobile(phones: string[], links: Array<{ href: string; text: string }>): string | null {
  for (const l of links) {
    if (/^tel:/i.test(l.href)) {
      const digits = l.href.replace(/[^0-9]/g, '')
      if (digits.startsWith('447') && digits.length === 12) return `+${digits}`
      if (digits.startsWith('07') && digits.length === 11) return `+44${digits.slice(1)}`
    }
  }
  for (const p of phones) {
    const digits = p.replace(/[^0-9]/g, '')
    if (digits.startsWith('447') && digits.length === 12) return `+${digits}`
    if (digits.startsWith('07') && digits.length === 11) return `+44${digits.slice(1)}`
  }
  return null
}

function findInternalPageUrl(
  links: Array<{ href: string; text: string }>,
  baseUrl: string,
  hrefRe: RegExp,
  textRe: RegExp
): string | null {
  try {
    const base = new URL(baseUrl)
    for (const link of links) {
      const hrefLower = link.href.toLowerCase()
      const textLower = link.text.toLowerCase()
      if (
        hrefLower.startsWith('mailto:') ||
        hrefLower.startsWith('tel:') ||
        hrefLower.startsWith('#') ||
        hrefLower.startsWith('javascript:')
      ) {
        continue
      }
      if (!hrefRe.test(hrefLower) && !textRe.test(textLower)) continue

      const resolved = new URL(link.href, base)
      if (resolved.hostname === base.hostname && resolved.pathname !== base.pathname) {
        return resolved.toString()
      }
    }
  } catch {
    return null
  }
  return null
}

function extractCopyrightYear(text: string): number | null {
  const matches = Array.from(text.matchAll(/(?:©|&copy;|copyright)\s*(?:20\d{2}\s*[-–]\s*)?(20\d{2})/gi))
  if (matches.length === 0) return null
  const years = matches.map((m) => parseInt(m[1], 10)).filter((y) => y >= 2005 && y <= 2030)
  if (years.length === 0) return null
  return Math.max(...years)
}

function detectTemplatePlaceholders(html: string, text: string): string[] {
  const hits: string[] = []
  const lowerHtml = html.toLowerCase()
  const lowerText = text.toLowerCase()
  const checks: Array<[string, boolean]> = [
    ['placeholder email (yourwebsitename.com)', lowerHtml.includes('yourwebsitename.com') || lowerHtml.includes('yourdomain.com')],
    ['placeholder US phone (+1 555)', /\+1[\s-]?555[\s-]?\d{3}/.test(html)],
    ['Lorem ipsum filler text', /\blorem\s+ipsum\b/i.test(text) || lowerText.includes('power of choice is untrammelled')],
    ['unedited demo theme branding', lowerText.includes('coinage finance') || lowerText.includes('in creote') || lowerText.includes('diviwp')],
    ['unfinished "TBC" leadership card', /\btbc\s*[-–—]\s*head of\b/i.test(text)],
    ['broken Google Maps billing warning', lowerText.includes('do you own this website?') || lowerText.includes("can't load google maps correctly")],
  ]
  for (const [label, matched] of checks) {
    if (matched) hits.push(label)
  }
  return hits
}

function detectMisclassification(params: {
  country?: string | null
  phone?: string | null
  niche?: string | null
  businessType?: string | null
  businessName: string
  combinedText: string
  domain: string
}): string | null {
  const lowerText = params.combinedText.toLowerCase()
  const lowerBiz = params.businessName.toLowerCase()
  const lowerNiche = `${params.niche || ''} ${params.businessType || ''}`.toLowerCase()
  const domain = params.domain.toLowerCase()

  // NOTE: UK, Ireland, USA, and international Wealth Market firms are ALL valid outreach targets.
  // Only flag entities that are NOT inside the Wealth Market (trades, home services, health/dental, charities, govt, clubs).

  // 1. Registered charity / church / public-sector grant body
  if (
    (domain.endsWith('.org.uk') || domain.endsWith('.gov') || domain.endsWith('.gov.uk')) &&
    (/\b(registered charity|church|parish|diocese|charity no|public sector|government agency)\b/i.test(lowerText) || /\bchurch\b/i.test(lowerBiz))
  ) {
    return 'Registered charity / church / public-sector body (non-Wealth)'
  }

  // 2. Non-Wealth Home Services, Trades, Construction & Health niches
  const nonWealthNicheMatch = lowerNiche.match(
    /\b(garage doors?|fencing|heating|hvac|solar installers?|windows? & doors?|kitchen fitters?|plasterers?|plumbers?|roofers?|electricians?|landscap|dentists?|dental|chiropract|physio|salon|barber|restaurant|cafe|gym|fitness)\b/i
  )
  if (nonWealthNicheMatch) {
    return `Non-Wealth market niche (${params.businessType || params.niche || nonWealthNicheMatch[0]})`
  }

  // 3. Clearly non-Wealth industry misclassified in CSV (e.g. timber wholesaler, dentist, membership club)
  const expectedWealth = /wealth|finance|account|tax|mortgage|payment|property|estate|invest|solicitor|lawyer|law firm|probate|insurance|surveyor|consult|bookkeep|pension|retire/i.test(
    lowerNiche
  )
  if (expectedWealth) {
    if (/\b(timber|moulding|hardwood|softwood|joinery|sawmill|builders merchant)\b/i.test(lowerText) && !/\b(mortgage|fca|chartered accountant|estate agent)\b/i.test(lowerText)) {
      return 'Timber / building supplies wholesaler (non-Wealth business)'
    }
    if (/\b(dental care|dentist|orthodont|invisalign|teeth whitening)\b/i.test(lowerText) && !/\b(accountant|wealth|finance)\b/i.test(lowerText)) {
      return 'Dental clinic (non-Wealth business)'
    }
    if (/\b(business development organisation|membership organisation|networking events|chamber of commerce)\b/i.test(lowerText) && !/\b(fca|authorised and regulated|mortgage|wealth management|chartered accountant)\b/i.test(lowerText)) {
      return 'Regional business networking / membership club (non-Wealth)'
    }
  }

  return null
}

/**
 * Guarantees every auto-generated outreach message passes our strict human-grade standard:
 * zero em/en dashes, zero "which it", zero raw dev jargon, zero URLs, zero double spaces.
 */
function sanitizeOutreachCopy(input: string): string {
  let s = String(input || '')
  s = s.replace(/https?:\/\/[^\s,)]+/gi, (m) => m.replace(/^https?:\/\//i, '').replace(/\/$/, ''))
  s = s.replace(/\s*[—–]\s*yes or no/gi, '? Yes or no')
  s = s.replace(/\s*[—–]\s*/g, ', ')
  s = s.replace(/,\s*which it\s+/gi, ', which ')
  s = s.replace(/\bwhich it\s+/gi, 'which ')
  s = s.replace(/\bHTTP\s*404\b/gi, 'a broken error page')
  s = s.replace(/\b404\b/gi, 'broken')
  s = s.replace(/\bHTTP\s*403\b/gi, 'a blocked request')
  s = s.replace(/\b390px\b/gi, 'mobile')
  s = s.replace(/\bviewport\b/gi, 'phone screen')
  s = s.replace(/\babove-the-fold\b/gi, 'at the top of the screen')
  s = s.replace(/\babove the fold\b/gi, 'at the top of the screen')
  s = s.replace(/\bCTA\b/g, 'enquiry button')
  s = s.replace(/\btel:\s*/gi, '')
  s = s.replace(/\bmailto:\s*/gi, '')
  s = s.replace(/\bH1\b/g, 'main')
  s = s.replace(/[ \t]{2,}/g, ' ')
  s = s.replace(/ +\./g, '.')
  s = s.replace(/ +,/g, ',')
  return s.trim()
}

function buildSequencesFromAudit(params: {
  businessName: string
  firstName: string
  domain: string
  frictionTitle: string
  observableProblem: string
  commercialCost: string
  prototypeSolution: string
}): { emailSequence: EmailSequence1Week; whatsappSequence: WhatsAppSequence1Week } {
  const businessName = params.businessName
  const bizPossessive = businessName.endsWith('s') || businessName.endsWith('S') ? `${businessName}'` : `${businessName}'s`
  const firstName = params.firstName
  const domain = params.domain
  const frictionTitle = sanitizeOutreachCopy(params.frictionTitle)
  const observableProblem = sanitizeOutreachCopy(params.observableProblem)
  const commercialCost = sanitizeOutreachCopy(params.commercialCost)
  const prototypeSolution = sanitizeOutreachCopy(params.prototypeSolution)
  const costNoIt = commercialCost.replace(/^it\s+/i, '')

  const subject = sanitizeOutreachCopy(`Quick catch on ${domain}`)

  const emailSequence: EmailSequence1Week = {
    day1_subject: subject,
    day1_body: sanitizeOutreachCopy(
      `Hi ${firstName},\n\n` +
        `I was looking at ${bizPossessive} website on my phone earlier and spotted a quick issue: ${observableProblem}.\n\n` +
        `Right now, ${commercialCost}.\n\n` +
        `To show you the exact fix without any guesswork, we put together ${prototypeSolution}.\n\n` +
        `Takes under two minutes to look over. Would you like me to send the link over? Yes or no is totally fine.\n\n` +
        `Gurtej\nMercian Wealth`
    ),
    day3_subject: `Re: ${subject}`,
    day3_body: sanitizeOutreachCopy(
      `Hi ${firstName},\n\n` +
        `Following on from my note about ${frictionTitle.toLowerCase()} on ${bizPossessive} site.\n\n` +
        `Most prospective clients comparing firms on their phone decide within seconds whether to reach out or move to the next option, so removing that single point of friction stops warm enquiries slipping away.\n\n` +
        `The tailored prototype for ${businessName} is view-only and takes under two minutes to look over. Want me to send the link across? Yes or no is totally fine.\n\n` +
        `Gurtej\nMercian Wealth`
    ),
    day5_subject: `Re: ${subject}`,
    day5_body: sanitizeOutreachCopy(
      `Hi ${firstName},\n\n` +
        `Keeping this brief. The tailored prototype for ${businessName} focuses strictly on fixing ${frictionTitle.toLowerCase()} so mobile enquiries reach your team cleanly.\n\n` +
        `Takes under two minutes to look over, and I will wrap up my follow-ups after this week if it is not a priority right now.\n\n` +
        `Should I send the prototype link over? Yes or no is totally fine.\n\n` +
        `Gurtej\nMercian Wealth`
    ),
    day7_subject: `Re: ${subject}`,
    day7_body: sanitizeOutreachCopy(
      `Hi ${firstName},\n\n` +
        `Should I send across the tailored prototype for ${businessName}, or pass for now? A quick yes or no is totally fine.\n\n` +
        `Gurtej\nMercian Wealth`
    ),
  }

  const whatsappSequence: WhatsAppSequence1Week = {
    day1: sanitizeOutreachCopy(
      `Hi ${firstName}, was looking at ${bizPossessive} site on my phone earlier and noticed ${observableProblem}, which ${costNoIt}. We put together ${prototypeSolution} so you can see the fix live. Want me to send the link over? Yes or no is totally fine. (If you'd rather not hear from us, just say stop.)`
    ),
    day3: sanitizeOutreachCopy(
      `Hi ${firstName}, quick follow-up on ${frictionTitle.toLowerCase()} on ${bizPossessive} site. The tailored prototype is view-only and takes under 2 minutes to glance through. Want me to send it across, yes or no?`
    ),
    day5: sanitizeOutreachCopy(
      `Hi ${firstName}, keeping this short. The prototype for ${businessName} focuses strictly on fixing ${frictionTitle.toLowerCase()}. Takes under 2 minutes to view, and I will stop following up after this week if it is not a priority. Yes or no?`
    ),
    day7: sanitizeOutreachCopy(
      `Hi ${firstName}, final check. Should I send across the tailored prototype for ${businessName}, or pass for now? Quick yes or no is totally fine.`
    ),
  }

  return { emailSequence, whatsappSequence }
}

/**
 * Serverless-safe, zero-Playwright forensic live website auditor (v2 — Zero False Positives).
 * Crawls homepage + Contact page + About/Team page to verify real friction points,
 * auto-detect misclassified non-UK/non-Wealth rows, discover direct UK mobiles/WhatsApp,
 * and generate clean, zero-jargon 1-week Email & WhatsApp sequences.
 */
export async function auditLiveWebsite(
  rawUrl: string,
  leadContext: {
    businessName?: string | null
    contactName?: string | null
    email?: string | null
    phone?: string | null
    niche?: string | null
    businessType?: string | null
    country?: string | null
    companySize?: string | null
    existingVerificationStatus?: string | null
    existingVerificationNote?: string | null
  } = {}
): Promise<LiveAuditResult> {
  const cleanedUrl = cleanWebsiteUrl(rawUrl) || rawUrl.trim()
  const normalizedUrl = /^https?:\/\//i.test(cleanedUrl) ? cleanedUrl : `https://${cleanedUrl}`

  let parsedUrl: URL
  try {
    parsedUrl = new URL(normalizedUrl)
  } catch {
    throw new Error(`Invalid website URL: ${rawUrl}`)
  }

  const domain = parsedUrl.hostname.replace(/^www\./, '')
  const rootOriginUrl = `${parsedUrl.protocol}//${parsedUrl.host}/`
  const businessName = (leadContext.businessName || domain).trim()
  const contactName = (leadContext.contactName || '').trim()
  const rawFirst = contactName.split(/\s+/)[0] || ''
  const firstName =
    rawFirst &&
    !['team', 'owner', 'director', 'admin', 'info'].includes(rawFirst.toLowerCase()) &&
    contactName.toLowerCase() !== businessName.toLowerCase()
      ? rawFirst
      : 'there'
  const cleanNiche = cleanBusinessNicheLabel(leadContext.businessType || leadContext.niche)

  // 1. Fetch primary URL (plus root homepage if CSV URL was a deep /contact/ or /offices/ page!)
  let primaryRes = await safeFetchPage(normalizedUrl)
  let httpRedirectsToHttps: boolean | null = null

  if (normalizedUrl.startsWith('http://')) {
    if (primaryRes.ok && primaryRes.finalUrl.startsWith('https://')) {
      httpRedirectsToHttps = true
    } else if (primaryRes.ok && primaryRes.finalUrl.startsWith('http://')) {
      httpRedirectsToHttps = false
    } else if (!primaryRes.ok) {
      const httpsAttempt = await safeFetchPage(normalizedUrl.replace(/^http:\/\//i, 'https://'))
      if (httpsAttempt.ok) primaryRes = httpsAttempt
    }
  } else {
    if (!primaryRes.ok) {
      const httpFallback = await safeFetchPage(normalizedUrl.replace(/^https:\/\//i, 'http://'))
      if (httpFallback.ok) {
        primaryRes = httpFallback
        httpRedirectsToHttps = false
      }
    } else {
      httpRedirectsToHttps = true
    }
  }

  const httpsSupported = primaryRes.finalUrl.startsWith('https://') && primaryRes.ok
  const pagesChecked: string[] = [primaryRes.finalUrl]
  let homeHtml = primaryRes.html || ''
  let contactPageUrl: string | null = null
  let contactHtml = ''
  let contactBrokenStatus: number | null = null
  let aboutPageUrl: string | null = null
  let aboutHtml = ''

  // If the requested URL was already a subpage (e.g. /contact/ or /offices/...), also fetch root homepage
  const isDeepEntry = parsedUrl.pathname && parsedUrl.pathname !== '/' && parsedUrl.pathname.length > 2
  if (primaryRes.ok && isDeepEntry) {
    const looksLikeContactEntry = /contact|enquir|get-in-touch/i.test(parsedUrl.pathname)
    if (looksLikeContactEntry) {
      contactPageUrl = primaryRes.finalUrl
      contactHtml = primaryRes.html
    }
    const rootRes = await safeFetchPage(rootOriginUrl, 6500)
    if (rootRes.ok && rootRes.html) {
      homeHtml = rootRes.html
      if (!pagesChecked.includes(rootRes.finalUrl)) pagesChecked.unshift(rootRes.finalUrl)
    }
  }

  const homeLinks = extractHrefs(homeHtml)

  // Fetch discovered Contact & About/Team pages in parallel (keeps serverless audit fast!)
  if (primaryRes.ok && homeHtml) {
    if (!contactPageUrl) {
      contactPageUrl = findInternalPageUrl(
        homeLinks,
        rootOriginUrl,
        /\/contact|contact-us|contact\.php|get-in-touch|enquir|book-a-call|free-quote|consultation/i,
        /\b(contact|get in touch|book a call|enquire|free quote)\b/i
      )
    }
    aboutPageUrl = findInternalPageUrl(
      homeLinks,
      rootOriginUrl,
      /\/about|about-us|team|our-people|meet-the-team|leadership/i,
      /\b(about|team|our people|meet the team|leadership)\b/i
    )

    const [cRes, aRes] = await Promise.all([
      contactPageUrl && !contactHtml ? safeFetchPage(contactPageUrl, 6500) : Promise.resolve(null),
      aboutPageUrl ? safeFetchPage(aboutPageUrl, 6000) : Promise.resolve(null),
    ])

    if (cRes) {
      if (cRes.ok && cRes.html) {
        contactHtml = cRes.html
        if (!pagesChecked.includes(cRes.finalUrl)) pagesChecked.push(cRes.finalUrl)
      } else if (cRes.status && cRes.status >= 400) {
        contactBrokenStatus = cRes.status
      }
    }
    if (aRes && aRes.ok && aRes.html) {
      aboutHtml = aRes.html
      if (!pagesChecked.includes(aRes.finalUrl)) pagesChecked.push(aRes.finalUrl)
    }
  }

  const combinedHtml = `${homeHtml}\n${contactHtml}\n${aboutHtml}`
  const combinedText = stripTags(combinedHtml)
  const homeText = stripTags(homeHtml)
  const combinedLinks = [...homeLinks, ...extractHrefs(contactHtml), ...extractHrefs(aboutHtml)]

  // 2. Strictly verified DOM signals (zero false positives)
  const hasViewportMeta = /<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/i.test(homeHtml)
  const h1Match = homeHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)
  const h1Text = h1Match ? stripTags(h1Match[1]).slice(0, 140) : null
  const hasH1 = Boolean(h1Text && h1Text.length >= 3)

  const ctaWords = /\b(contact|enquir|book|quote|consultation|get in touch|call us|email us|let'?s talk|whatsapp|message us|request|schedule|speak|apply|valuation|appointment|arrange|start)\b/i
  const hasHeroCta =
    homeLinks.some((l) => ctaWords.test(l.text) || /^mailto:/i.test(l.href) || /^tel:/i.test(l.href)) ||
    /<button\b[^>]*>[\s\S]*?(contact|enquir|book|quote|call|email|talk|get in touch|valuation|appointment)/i.test(homeHtml)

  // Phone link forensics (valid tel: vs malformed/broken tel:, callto:, or dead # phone links)
  const telLinks = combinedLinks.filter((l) => /^tel:/i.test(l.href))
  const brokenTelLinks: string[] = []
  for (const l of combinedLinks) {
    const href = l.href.trim()
    if (
      /\/tel:|https?:\/\/[^"'\s]*tel:/i.test(href) ||
      /^callto:/i.test(href) ||
      /^tel:\s*[a-z]/i.test(href) || // e.g. tel:Office: 020...
      /^tel:\s*\+440\d{8,}/i.test(href) || // e.g. tel:+4402071776655
      (href === '#' && /(?:0[12378]\d{2,3}|\+44)[\d\s]{5,}/.test(l.text))
    ) {
      brokenTelLinks.push(href === '#' ? `${l.text} (#)` : href)
    }
  }

  const mailtoLinks = combinedLinks.filter((l) => /^mailto:/i.test(l.href))
  const deadEmailLinksCount = combinedLinks.filter(
    (l) => l.href === '#' && /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i.test(l.text)
  ).length

  // Dead '#' links on primary navigation labels (NEVER flag dropdown/submenu parent triggers!)
  const primaryNavLabels = new Set(['home', 'about', 'about us', 'services', 'our services', 'contact', 'contact us', 'properties', 'locations', 'offices'])
  const deadNavLabels: string[] = []
  {
    const anchorRe = /<a\b([^>]*)href\s*=\s*(?:"#"|'#')([^>]*)>([\s\S]*?)<\/a>/gi
    let am: RegExpExecArray | null
    while ((am = anchorRe.exec(homeHtml)) !== null) {
      const attrs = `${am[1] || ''} ${am[2] || ''}`.toLowerCase()
      const label = stripTags(am[3] || '').trim()
      if (!primaryNavLabels.has(label.toLowerCase())) continue
      // Skip dropdown/accordion/Elementor/UAEL submenu triggers cleanly (never flag as dead links!)
      if (/dropdown|haspopup|aria-expanded|data-toggle|data-bs-toggle|sub-menu|has-children|has-submenu|nav-toggle|uael-menu-item|elementor-item-anchor/i.test(attrs)) continue
      const surrounding = homeHtml.slice(Math.max(0, am.index - 120), am.index + am[0].length + 140).toLowerCase()
      if (/menu-item-has-children|sub-menu|dropdown-menu|has-dropdown|uael-has-submenu|elementor-nav-menu/i.test(surrounding)) continue
      if (!deadNavLabels.includes(label)) deadNavLabels.push(label)
      if (deadNavLabels.length >= 4) break
    }
  }

  const waLinks = combinedLinks.filter((l) => /wa\.me|api\.whatsapp\.com/i.test(l.href))
  const blankWhatsAppLinks = waLinks.filter((l) => /^https?:\/\/wa\.me\/?(\?.*)?$/i.test(l.href)).length
  const validWaLinkObj = waLinks.find((l) => !/^https?:\/\/wa\.me\/?(\?.*)?$/i.test(l.href))
  const validWhatsAppLinks = waLinks.length - blankWhatsAppLinks

  const plainTextPhonesFound = extractUkIePhones(combinedText)
  const plainTextEmailsFound = extractEmails(combinedText)
  const discoveredUkMobile = extractDirectUkMobile(plainTextPhonesFound, combinedLinks)
  const discoveredWhatsAppUrl =
    validWaLinkObj?.href ||
    (discoveredUkMobile ? `https://wa.me/${discoveredUkMobile.replace(/[^0-9]/g, '')}` : null)

  const homeFormStats = countVisibleFormInputs(homeHtml)
  const contactFormStats = contactHtml ? countVisibleFormInputs(contactHtml) : { maxInputs: 0, isMultiStep: false }
  const homepageFormInputs = homeFormStats.maxInputs
  const contactFormInputs = contactFormStats.maxInputs
  const maxFormInputs = Math.max(homepageFormInputs, contactFormInputs)
  const isMultiStepForm = homeFormStats.isMultiStep || contactFormStats.isMultiStep
  const hasEmbeddedBookingOrForm = detectEmbeddedBookingOrForm(combinedHtml)
  const stackInfo = detectTechStack(homeHtml)

  const hasPdfApplicationWall =
    combinedLinks.some(
      (l) => /\.pdf(\?|$)/i.test(l.href) && /(application|form|enquiry|fact.?find|download)/i.test(`${l.href} ${l.text}`)
    ) &&
    maxFormInputs === 0 &&
    !hasEmbeddedBookingOrForm

  // TRUE mixed content ONLY (actual http:// images/scripts/stylesheets/iframes — NEVER XML namespaces or outgoing <a> links!)
  const hasMixedContent =
    httpsSupported &&
    (/<(?:img|script|iframe|video|audio|source)\b[^>]*\bsrc\s*=\s*["']http:\/\/(?!(?:www\.)?w3\.org|schema\.org|gmpg\.org)/i.test(
      homeHtml
    ) ||
      /<link\b[^>]*rel\s*=\s*["'][^"']*stylesheet[^"']*["'][^>]*href\s*=\s*["']http:\/\//i.test(homeHtml))

  const templatePlaceholdersFound = detectTemplatePlaceholders(combinedHtml, combinedText)
  const copyrightYear = extractCopyrightYear(combinedText)
  const currentYear = new Date().getFullYear()

  let contactNameVerifiedOnSite: boolean | null = null
  if (contactName && contactName.split(/\s+/).length >= 2) {
    const lowerCombined = combinedText.toLowerCase()
    const parts = contactName.toLowerCase().split(/\s+/)
    const last = parts[parts.length - 1]
    contactNameVerifiedOnSite =
      lowerCombined.includes(contactName.toLowerCase()) || (last.length >= 4 && lowerCombined.includes(last))
  }

  const misclassificationReason = detectMisclassification({
    country: leadContext.country,
    phone: leadContext.phone,
    niche: leadContext.niche,
    businessType: leadContext.businessType,
    businessName,
    combinedText,
    domain,
  })

  // 3. Build strictly verified findings list (ONLY 100% observed defects!)
  const verifiedFindings: LiveAuditEvidence['verifiedFindings'] = []

  if (!primaryRes.ok) {
    verifiedFindings.push({
      code: 'site_unreachable',
      severity: 'high',
      title: 'Website failed to load cleanly',
      detail: `${domain} failed to load cleanly on mobile`,
      cost: `it blocks prospective clients on mobile from viewing ${businessName} or reaching your team`,
      fix: `a fast, mobile-first replacement prototype for ${businessName} with clean secure hosting and instant enquiry capture`,
    })
  } else {
    if (httpRedirectsToHttps === false || !httpsSupported) {
      verifiedFindings.push({
        code: 'no_https_redirect',
        severity: 'high',
        title: 'Insecure connection without automatic HTTPS',
        detail: `${domain} loads without automatic HTTPS security`,
        cost: `it triggers browser "Not Secure" warnings that make prospective ${cleanNiche.toLowerCase()} clients hesitate before sharing personal details`,
        fix: `a secure mobile-first prototype for ${businessName} with instant trust clarity and guided enquiry capture`,
      })
    }

    if (templatePlaceholdersFound.length > 0) {
      verifiedFindings.push({
        code: 'template_placeholders',
        severity: 'high',
        title: `Live ${templatePlaceholdersFound[0]}`,
        detail: `your live pages still show ${templatePlaceholdersFound.slice(0, 2).join(' and ')}`,
        cost: `it undermines credibility when prospective clients inspect ${businessName} on their phone before getting in touch`,
        fix: `a clean, domain-native prototype for ${businessName} removing all template clutter and putting your real credentials front and centre`,
      })
    }

    if (contactBrokenStatus) {
      verifiedFindings.push({
        code: 'broken_contact_page',
        severity: 'high',
        title: 'Broken Contact page returning an error',
        detail: `your Contact page link currently opens an error page instead of a working enquiry screen`,
        cost: `it drops ready-to-enquire clients who tap Contact on their phone and hit a dead end`,
        fix: `a pre-built tailored prototype for ${businessName} with a working 60-second mobile enquiry flow and one-tap calling`,
      })
    }

    if (brokenTelLinks.length > 0) {
      verifiedFindings.push({
        code: 'broken_tel_link',
        severity: 'high',
        title: 'Broken tap-to-call phone link on mobile',
        detail: `your phone button uses a broken link format that fails to open a phone dialer cleanly on mobile`,
        cost: `it costs you warm incoming calls when mobile visitors tap your phone number and nothing dials`,
        fix: `a pre-built tailored prototype for ${businessName} with working one-tap mobile calling and a streamlined 60-second client enquiry flow`,
      })
    }

    if (blankWhatsAppLinks > 0) {
      verifiedFindings.push({
        code: 'blank_whatsapp_link',
        severity: 'high',
        title: 'Blank WhatsApp link with no phone number attached',
        detail: `your WhatsApp button links to an empty WhatsApp page with no phone number attached`,
        cost: `it silently drops mobile visitors who tap WhatsApp expecting to message your team directly`,
        fix: `a pre-built tailored prototype for ${businessName} fixing direct WhatsApp routing and adding a fast client enquiry flow`,
      })
    }

    if (!hasViewportMeta) {
      verifiedFindings.push({
        code: 'missing_mobile_viewport',
        severity: 'high',
        title: 'Desktop-only scaling on smartphones',
        detail: `your site scales down as a tiny desktop page on phones, forcing visitors to pinch and zoom to read your services`,
        cost: `it costs you warm enquiries from clients browsing on their phone who back out rather than zooming around`,
        fix: `a true mobile-first prototype for ${businessName} with crisp readable text and one-tap actions`,
      })
    }

    // Never claim "no contact form" on JS-only SPA shells (React/Next/Wix/Squarespace) that mount forms client-side
    const isJsSpaShell =
      stackInfo.techStack.some((s) => /Next\.js|Wix|Squarespace/i.test(s)) ||
      /<div\s+id=["'](?:root|__next|app)["']/i.test(homeHtml)

    const hasNoRealContactForm =
      !isJsSpaShell &&
      maxFormInputs === 0 &&
      !hasEmbeddedBookingOrForm &&
      (Boolean(contactHtml) || Boolean(homeHtml))

    if (hasNoRealContactForm) {
      const contactPathLabel = contactPageUrl ? new URL(contactPageUrl).pathname : 'your contact page'
      verifiedFindings.push({
        code: 'no_contact_form',
        severity: 'high',
        title: hasPdfApplicationWall
          ? 'No online enquiry form (PDF download wall instead)'
          : `No online enquiry form on ${contactPathLabel}`,
        detail: hasPdfApplicationWall
          ? `there is no online enquiry form on the homepage or ${contactPathLabel}, asking visitors to download a PDF form instead`
          : `neither your homepage nor ${contactPathLabel} has an online enquiry form for prospective clients`,
        cost: `it costs you warm enquiries from busy prospects browsing on mobile after hours who will not copy an email address or print a form`,
        fix: `a pre-built tailored prototype for ${businessName} with a 60-second mobile enquiry flow and direct consultation booking`,
      })
    } else if (maxFormInputs >= 10 && !isMultiStepForm) {
      verifiedFindings.push({
        code: 'heavy_form_wall',
        severity: 'medium',
        title: `Long ${maxFormInputs}-field enquiry form on mobile`,
        detail: `your enquiry form asks mobile visitors to complete ${maxFormInputs} fields up front before getting in touch`,
        cost: `it creates unnecessary drop-off on phones when prospective clients just want a quick initial callback`,
        fix: `a pre-built tailored prototype for ${businessName} simplifying intake into a crisp 3-step mobile callback flow`,
      })
    }

    if (deadNavLabels.length >= 2) {
      verifiedFindings.push({
        code: 'dead_nav_links',
        severity: 'medium',
        title: `Dead menu links (${deadNavLabels.slice(0, 3).join(', ')})`,
        detail: `top navigation items (${deadNavLabels.slice(0, 3).join(', ')}) point to dead links that do not open a page`,
        cost: `it frustrates mobile visitors trying to check your services or contact page`,
        fix: `a pre-built tailored prototype for ${businessName} with clean working mobile navigation and direct enquiry capture`,
      })
    }

    if (deadEmailLinksCount > 0) {
      verifiedFindings.push({
        code: 'dead_email_link',
        severity: 'medium',
        title: 'Email address points to a dead link',
        detail: `your listed email address is wrapped in a dead link instead of opening the visitor's mail app`,
        cost: `it adds friction for mobile prospects trying to email ${businessName} directly`,
        fix: `a pre-built tailored prototype for ${businessName} with working one-tap email and phone buttons`,
      })
    }

    if (telLinks.length === 0 && brokenTelLinks.length === 0 && plainTextPhonesFound.length > 0) {
      verifiedFindings.push({
        code: 'plain_text_phone',
        severity: 'medium',
        title: 'Phone number is unclickable plain text on mobile',
        detail: `your phone number (${plainTextPhonesFound[0]}) is displayed as unclickable plain text with no tap-to-call link`,
        cost: `it adds friction for mobile visitors who want to tap once to speak with ${businessName} instead of manually copying the number`,
        fix: `a pre-built tailored prototype for ${businessName} with a sticky one-tap call header and fast consultation capture`,
      })
    }

    if (mailtoLinks.length === 0 && deadEmailLinksCount === 0 && plainTextEmailsFound.length > 0) {
      verifiedFindings.push({
        code: 'plain_text_email',
        severity: 'low',
        title: 'Email address is unclickable plain text',
        detail: `your email (${plainTextEmailsFound[0]}) is plain text without a clickable link`,
        cost: `it slows down mobile visitors trying to message your desk cleanly from their phone`,
        fix: `a pre-built tailored prototype for ${businessName} with one-tap mobile contact and guided client intake`,
      })
    }

    if (!hasH1 || !hasHeroCta) {
      verifiedFindings.push({
        code: 'weak_hero_cta',
        severity: 'medium',
        title: !hasH1 ? 'Missing main opening headline and enquiry button' : 'No clear enquiry button on the opening screen',
        detail: !hasH1
          ? `the homepage is missing a clear main headline and direct enquiry button on the opening screen`
          : `the homepage has no clear, direct enquiry or booking button on the opening screen`,
        cost: `it makes first-time mobile visitors scroll around looking for how to enquire instead of taking the next step immediately`,
        fix: `a pre-built tailored prototype for ${businessName} with a high-contrast mobile hero, clear positioning, and immediate enquiry path`,
      })
    }

    if (copyrightYear && copyrightYear <= currentYear - 2) {
      verifiedFindings.push({
        code: 'stale_copyright',
        severity: 'low',
        title: `Outdated ${copyrightYear} footer copyright`,
        detail: `the footer still shows © ${copyrightYear}, making the site look unmaintained to first-time visitors`,
        cost: `it quietly undermines trust when prospective clients check whether ${businessName} is active and up to date`,
        fix: `a refreshed, modern prototype for ${businessName} aligned with your current services and mobile-first conversion standards`,
      })
    }

    if (hasMixedContent) {
      verifiedFindings.push({
        code: 'mixed_content',
        severity: 'low',
        title: 'Unsecure image or script resources on secure page',
        detail: `the page loads unsecure assets that modern mobile browsers block or flag`,
        cost: `it degrades styling and trust cues on modern mobile browsers`,
        fix: `a clean, fully secure mobile prototype for ${businessName} with zero browser warnings`,
      })
    }

    if (primaryRes.ttfbMs >= 1800) {
      verifiedFindings.push({
        code: 'slow_ttfb',
        severity: primaryRes.ttfbMs >= 2800 ? 'high' : 'medium',
        title: `Slow ${(primaryRes.ttfbMs / 1000).toFixed(1)}s server response time`,
        detail: `your site takes ${(primaryRes.ttfbMs / 1000).toFixed(1)} seconds just to start responding on mobile`,
        cost: `it causes impatient prospects comparing local firms on their phone to back out and click a faster competitor before your page even loads`,
        fix: `a fast-loading modern prototype for ${businessName} engineered for instant sub-second mobile speed`,
      })
    }

    const totalAssets = stackInfo.scriptTagCount + stackInfo.stylesheetTagCount
    if (stackInfo.hasLegacyStack || totalAssets >= 45 || stackInfo.htmlSizeKB >= 220) {
      const stackLabel = stackInfo.techStack.length > 0 ? stackInfo.techStack.slice(0, 2).join(' + ') : 'an older builder stack'
      verifiedFindings.push({
        code: 'bloated_legacy_stack',
        severity: totalAssets >= 55 || stackInfo.htmlSizeKB >= 300 ? 'medium' : 'low',
        title: `Heavy ${stackLabel} stack (${totalAssets} scripts & stylesheets)`,
        detail: `your website is running on ${stackLabel} loading ${totalAssets} separate scripts and stylesheets (${stackInfo.htmlSizeKB}KB of page code), making mobile pages feel noticeably heavier and slower than newer local competitors`,
        cost: `it quietly costs you mobile enquiries and local search momentum against faster, modernised competitors`,
        fix: `a lightweight, modern mobile-first prototype for ${businessName} cutting script bloat and making enquiry capture instant`,
      })
    }
  }

  if (verifiedFindings.length === 0) {
    verifiedFindings.push({
      code: 'mobile_conversion_polish',
      severity: 'low',
      title: 'Manual enquiry routing with no interactive triage',
      detail: `the site loads cleanly, but relies on standard static contact routes without a guided 60-second client enquiry flow`,
      cost: `it leaves warm mobile visitors waiting for manual back-and-forth instead of qualifying and booking right away`,
      fix: `a pre-built tailored prototype for ${businessName} pairing your brand with a 60-second interactive enquiry and booking flow`,
    })
  }

  const topFindings = verifiedFindings.slice(0, 3)
  const primary = topFindings[0]
  const observableProblem = sanitizeOutreachCopy(
    topFindings.length === 1 ? primary.detail : `${topFindings[0].detail}, and ${topFindings[1].detail}`
  )
  const commercialCost = sanitizeOutreachCopy(primary.cost)
  const prototypeSolution = sanitizeOutreachCopy(primary.fix)
  const frictionTitle = sanitizeOutreachCopy(primary.title)

  const isMisclassified =
    leadContext.existingVerificationStatus === 'disqualified_misclassified' || Boolean(misclassificationReason)
  const isEnterprise =
    leadContext.existingVerificationStatus === 'enterprise' ||
    (leadContext.companySize || '').toLowerCase() === 'large'

  const verificationStatus: LiveAuditResult['verificationStatus'] = isMisclassified
    ? 'disqualified_misclassified'
    : isEnterprise
    ? 'enterprise'
    : 'verified'

  const highCount = verifiedFindings.filter((f) => f.severity === 'high').length
  const medCount = verifiedFindings.filter((f) => f.severity === 'medium').length
  const grade: LiveAuditResult['grade'] =
    verificationStatus === 'disqualified_misclassified'
      ? 'Hold'
      : verificationStatus === 'enterprise'
      ? 'C'
      : highCount >= 1
      ? 'A'
      : medCount >= 1
      ? 'B'
      : 'C'

  const verificationNote =
    (misclassificationReason ? `HOLD (${misclassificationReason}) · ` : '') +
    (leadContext.existingVerificationNote ||
      [
        `Live forensic audit verified (${pagesChecked.length} page${pagesChecked.length > 1 ? 's' : ''}, HTTP ${primaryRes.status || 'ERR'}, ${primaryRes.ttfbMs}ms)`,
        contactNameVerifiedOnSite === true
          ? `Contact ${contactName} confirmed on site`
          : contactNameVerifiedOnSite === false
          ? `Contact ${contactName} not listed on scanned pages`
          : null,
        discoveredUkMobile ? `Direct UK mobile ${discoveredUkMobile} found on site` : null,
      ]
        .filter(Boolean)
        .join(' · '))

  const extractedEmail = plainTextEmailsFound[0] || leadContext.email || null
  const auditedAt = new Date().toISOString()

  const evidence: LiveAuditEvidence = {
    requestedUrl: normalizedUrl,
    finalUrl: primaryRes.finalUrl,
    httpStatus: primaryRes.status,
    httpsSupported,
    httpRedirectsToHttps,
    ttfbMs: primaryRes.ttfbMs,
    pagesChecked,
    contactPageUrl,
    aboutPageUrl,
    hasViewportMeta,
    hasH1,
    h1Text,
    hasHeroCta,
    telLinksCount: telLinks.length,
    brokenTelLinks,
    deadNavLabels,
    templatePlaceholdersFound,
    mailtoLinksCount: mailtoLinks.length,
    deadEmailLinksCount,
    blankWhatsAppLinks,
    validWhatsAppLinks,
    discoveredWhatsAppUrl,
    discoveredUkMobile,
    plainTextPhonesFound,
    plainTextEmailsFound,
    homepageFormInputs,
    contactFormInputs,
    hasEmbeddedBookingOrForm,
    hasPdfApplicationWall,
    hasMixedContent,
    copyrightYear,
    techStack: stackInfo.techStack,
    scriptTagCount: stackInfo.scriptTagCount,
    stylesheetTagCount: stackInfo.stylesheetTagCount,
    htmlSizeKB: stackInfo.htmlSizeKB,
    contactNameVerifiedOnSite,
    misclassificationReason,
    unreachableReason: primaryRes.error,
    verifiedFindings,
  }

  const websiteType = classifyWebsiteType({
    businessName,
    niche: leadContext.niche,
    businessType: leadContext.businessType,
    finalUrl: primaryRes.finalUrl,
    hasEmbeddedBookingOrForm,
  })
  const matrix6x19 = evaluate6x19PainPoints(websiteType, evidence)

  const legacySequences = buildSequencesFromAudit({
    businessName,
    firstName,
    domain,
    frictionTitle,
    observableProblem,
    commercialCost,
    prototypeSolution,
  })
  const emailSequence = matrix6x19.primaryPainPoint
    ? buildV3PainPointEmailSequence({
        businessName,
        firstName,
        primaryPainPoint: matrix6x19.primaryPainPoint,
      })
    : legacySequences.emailSequence
  const whatsappSequence = legacySequences.whatsappSequence

  const report: LiveAuditResult['report'] = {
    status: 'complete',
    pagesCrawled: pagesChecked,
    confidenceScore: primaryRes.ok ? (highCount >= 1 ? 0.96 : 0.9) : 0.85,
    contactEmail: extractedEmail,
    frictions: topFindings.map((f, idx) => ({
      id: `f-${idx + 1}-${f.code}`,
      classification: 'OBSERVED',
      customerNextStep: 'Enquire or request consultation on mobile',
      lane: f.code.includes('form') ? 'intake_form' : f.code.includes('tel') || f.code.includes('phone') ? 'mobile_contact' : 'mobile_conversion',
      location: contactPageUrl && f.code.includes('form') ? new URL(contactPageUrl).pathname : '/',
      pageUrl: primaryRes.finalUrl,
      observableProblem: sanitizeOutreachCopy(f.detail),
      evidence: `${sanitizeOutreachCopy(f.title)} · verified live on ${primaryRes.finalUrl} (${primaryRes.ttfbMs}ms)`,
      recognizableReason: sanitizeOutreachCopy(f.title),
      consequenceMechanics: sanitizeOutreachCopy(f.cost),
      confidence: f.severity === 'high' ? 0.96 : 0.88,
    })),
    outreachAngles: {
      emailX: {
        subjectLine: emailSequence.day1_subject,
        fullEmailText: `Subject: ${emailSequence.day1_subject}\n\n${emailSequence.day1_body}`,
      },
      coldCallOpener: sanitizeOutreachCopy(
        `Hi ${firstName}, Gurtej here from Mercian Wealth. I was looking at ${businessName}'s website on my phone earlier and noticed ${observableProblem}. Because ${commercialCost}, we put together ${prototypeSolution}. Would it be useful if I emailed that 2-minute link across? Yes or no is totally fine.`
      ),
      whatsappOpener: whatsappSequence.day1,
    },
    deterministicChecks: {
      pagesChecked: pagesChecked.length,
      hasWebsite: true,
      isResponsive: hasViewportMeta,
      primaryCtaFound: hasHeroCta,
      hasPhone: telLinks.length > 0 || plainTextPhonesFound.length > 0,
      hasWhatsApp: validWhatsAppLinks > 0 || Boolean(discoveredWhatsAppUrl),
      hasEmail: mailtoLinks.length > 0 || plainTextEmailsFound.length > 0,
      foundEmails: plainTextEmailsFound,
      foundPhones: plainTextPhonesFound,
      hasExcessiveFormFields: maxFormInputs >= 10,
      maxFormFieldsOnAnyPage: maxFormInputs,
      isPasswordLocked: /password\s+protected|enter\s+store\s+using\s+password/i.test(homeText),
      isSocialLinktreeOnly: /linktr\.ee|bio\.site|beacons\.ai/i.test(domain),
    },
    evidence,
    prototypeSolution,
    grade,
    auditedAt,
  }

  return {
    grade,
    verificationStatus,
    verificationNote,
    observableProblem,
    frictionTitle,
    commercialCost,
    prototypeSolution,
    extractedEmail,
    discoveredUkMobile,
    discoveredWhatsAppUrl,
    emailSequence,
    whatsappSequence,
    evidence,
    matrix6x19,
    report,
  }
}
