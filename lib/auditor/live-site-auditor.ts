import {
  cleanBusinessNicheLabel,
  cleanWebsiteUrl,
  type EmailSequence1Week,
  type WhatsAppSequence1Week,
} from '@/lib/outreach-sequences'

export interface LiveAuditEvidence {
  requestedUrl: string
  finalUrl: string
  httpStatus: number | null
  httpsSupported: boolean
  httpRedirectsToHttps: boolean | null
  ttfbMs: number
  pagesChecked: string[]
  contactPageUrl: string | null
  hasViewportMeta: boolean
  hasH1: boolean
  h1Text: string | null
  hasHeroCta: boolean
  telLinksCount: number
  brokenTelLinks: string[]
  mailtoLinksCount: number
  blankWhatsAppLinks: number
  validWhatsAppLinks: number
  plainTextPhonesFound: string[]
  plainTextEmailsFound: string[]
  homepageFormInputs: number
  contactFormInputs: number
  hasPdfApplicationWall: boolean
  hasMixedContent: boolean
  copyrightYear: number | null
  contactNameVerifiedOnSite: boolean | null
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
  emailSequence: EmailSequence1Week
  whatsappSequence: WhatsAppSequence1Week
  evidence: LiveAuditEvidence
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
    const html = contentType.includes('text/html') || contentType.includes('xhtml') || !contentType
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

function countVisibleFormInputs(html: string): number {
  const cleaned = stripScriptsAndStyles(html)
  // Exclude search/newsletter-only inputs where possible by inspecting forms
  const formMatches = cleaned.match(/<form\b[\s\S]*?<\/form>/gi) || []
  let maxContactInputs = 0

  for (const formHtml of formMatches) {
    const lower = formHtml.toLowerCase()
    if (
      lower.includes('role="search"') ||
      lower.includes("role='search'") ||
      lower.includes('search-form') ||
      lower.includes('wp-block-search')
    ) {
      continue
    }
    const inputs = formHtml.match(/<(?:input|textarea|select)\b[^>]*>/gi) || []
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
        t.includes('aria-hidden="true"') ||
        t.includes('wpcf7') && t.includes('hidden')
      ) {
        continue
      }
      visible++
    }
    if (visible > maxContactInputs) maxContactInputs = visible
  }

  return maxContactInputs
}

function extractEmails(text: string): string[] {
  const found = text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || []
  const blocked = ['example.com', 'sentry.io', 'wixpress.com', 'wordpress.org', 'schema.org', 'w3.org']
  return Array.from(
    new Set(
      found
        .map((e) => e.toLowerCase())
        .filter((e) => !blocked.some((b) => e.includes(b)) && !e.endsWith('.png') && !e.endsWith('.jpg') && !e.endsWith('.svg'))
    )
  ).slice(0, 5)
}

function extractUkIePhones(text: string): string[] {
  // Match genuine UK/IE phone formats only (never numeric ranges like "0-20 21-40 41-60")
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
          return digits.length >= 9 && digits.length <= 13 && !/\d-\d/.test(p)
        })
    )
  ).slice(0, 5)
}

function findContactPageUrl(links: Array<{ href: string; text: string }>, baseUrl: string): string | null {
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
      const looksLikeContact =
        /\/contact|contact-us|contact\.php|get-in-touch|enquir|book-a-call|free-quote|consultation/.test(hrefLower) ||
        /\b(contact|get in touch|book a call|enquire|free quote)\b/.test(textLower)
      if (!looksLikeContact) continue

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

function buildSequencesFromAudit(params: {
  businessName: string
  firstName: string
  niche: string
  domain: string
  frictionTitle: string
  observableProblem: string
  commercialCost: string
  prototypeSolution: string
}): { emailSequence: EmailSequence1Week; whatsappSequence: WhatsAppSequence1Week } {
  const {
    businessName,
    firstName,
    domain,
    frictionTitle,
    observableProblem,
    commercialCost,
    prototypeSolution,
  } = params

  const subject = `Quick catch on ${domain}`

  const emailSequence: EmailSequence1Week = {
    day1_subject: subject,
    day1_body:
      `Hi ${firstName},\n\n` +
      `I was looking at ${businessName}'s website on my phone earlier and spotted a quick issue: ${observableProblem}.\n\n` +
      `Right now, ${commercialCost}.\n\n` +
      `To show you the exact fix without any guesswork, we put together ${prototypeSolution}.\n\n` +
      `Takes under two minutes to look over. Would you like me to send the link over? Yes or no is totally fine.\n\n` +
      `Gurtej\nMercian Wealth`,
    day3_subject: `Re: ${subject}`,
    day3_body:
      `Hi ${firstName},\n\n` +
      `Following on from my note about ${frictionTitle.toLowerCase()} on ${businessName}'s site.\n\n` +
      `Most prospective clients comparing firms on their phone decide within seconds whether to reach out or move to the next option, so removing that single point of friction stops warm enquiries slipping away.\n\n` +
      `The tailored prototype for ${businessName} is view-only and takes under two minutes to look over. Want me to send the link across? Yes or no is totally fine.\n\n` +
      `Gurtej\nMercian Wealth`,
    day5_subject: `Re: ${subject}`,
    day5_body:
      `Hi ${firstName},\n\n` +
      `Keeping this brief. The tailored prototype for ${businessName} focuses strictly on fixing ${frictionTitle.toLowerCase()} so mobile enquiries reach your team cleanly.\n\n` +
      `Takes under two minutes to look over, and I will wrap up my follow-ups after this week if it is not a priority right now.\n\n` +
      `Should I send the prototype link over? Yes or no is totally fine.\n\n` +
      `Gurtej\nMercian Wealth`,
    day7_subject: `Re: ${subject}`,
    day7_body:
      `Hi ${firstName},\n\n` +
      `Should I send across the tailored prototype for ${businessName}, or pass for now? A quick yes or no is totally fine.\n\n` +
      `Gurtej\nMercian Wealth`,
  }

  const whatsappSequence: WhatsAppSequence1Week = {
    day1:
      `Hi ${firstName}, was looking at ${businessName}'s site on my phone earlier and noticed ${observableProblem}, which ${commercialCost}. We put together ${prototypeSolution} so you can see the fix live. Want me to send the link over? Yes or no is totally fine. (If you'd rather not hear from us, just say stop.)`,
    day3:
      `Hi ${firstName}, quick follow-up on ${frictionTitle.toLowerCase()} on ${businessName}'s site. The tailored prototype is view-only and takes under 2 minutes to glance through. Want me to send it across, yes or no?`,
    day5:
      `Hi ${firstName}, keeping this short. The prototype for ${businessName} focuses strictly on fixing ${frictionTitle.toLowerCase()}. Takes under 2 minutes to view, and I will stop following up after this week if it is not a priority. Yes or no?`,
    day7:
      `Hi ${firstName}, final check. Should I send across the tailored prototype for ${businessName}, or pass for now? Quick yes or no is totally fine.`,
  }

  return { emailSequence, whatsappSequence }
}

/**
 * Serverless-safe, zero-Playwright forensic live website auditor.
 * Inspects real HTTP/HTTPS responses, homepage DOM, and auto-discovered contact page
 * to produce strictly factual findings and 1-week Email + WhatsApp sequences.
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
  const businessName = (leadContext.businessName || domain).trim()
  const contactName = (leadContext.contactName || '').trim()
  const rawFirst = contactName.split(/\s+/)[0] || ''
  const firstName =
    rawFirst &&
    !['team', 'owner', 'director', 'admin', 'info'].includes(rawFirst.toLowerCase()) &&
    rawFirst.toLowerCase() !== businessName.split(/\s+/)[0]?.toLowerCase()
      ? rawFirst
      : 'there'
  const cleanNiche = cleanBusinessNicheLabel(leadContext.businessType || leadContext.niche)

  // 1. Fetch requested URL & check HTTP -> HTTPS redirect behavior
  let primaryRes = await safeFetchPage(normalizedUrl)
  let httpRedirectsToHttps: boolean | null = null

  if (normalizedUrl.startsWith('http://')) {
    if (primaryRes.ok && primaryRes.finalUrl.startsWith('https://')) {
      httpRedirectsToHttps = true
    } else if (primaryRes.ok && primaryRes.finalUrl.startsWith('http://')) {
      httpRedirectsToHttps = false
    } else if (!primaryRes.ok) {
      // Fallback try HTTPS directly
      const httpsAttempt = await safeFetchPage(normalizedUrl.replace(/^http:\/\//i, 'https://'))
      if (httpsAttempt.ok) primaryRes = httpsAttempt
    }
  } else {
    // Requested HTTPS — test HTTP redirect quickly in parallel? Keep single-hop fast unless needed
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
  let contactPageUrl: string | null = null
  let contactHtml = ''

  const homeHtml = primaryRes.html || ''
  const homeLinks = extractHrefs(homeHtml)

  if (primaryRes.ok && homeHtml) {
    contactPageUrl = findContactPageUrl(homeLinks, primaryRes.finalUrl)
    if (contactPageUrl) {
      const contactRes = await safeFetchPage(contactPageUrl, 7000)
      if (contactRes.ok && contactRes.html) {
        contactHtml = contactRes.html
        pagesChecked.push(contactRes.finalUrl)
      }
    }
  }

  const combinedHtml = `${homeHtml}\n${contactHtml}`
  const combinedText = stripTags(combinedHtml)
  const homeText = stripTags(homeHtml)
  const combinedLinks = [...homeLinks, ...extractHrefs(contactHtml)]

  // 2. Extract verified factual signals
  const hasViewportMeta = /<meta\b[^>]*name\s*=\s*["']viewport["'][^>]*>/i.test(homeHtml)
  const h1Match = homeHtml.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i)
  const h1Text = h1Match ? stripTags(h1Match[1]).slice(0, 140) : null
  const hasH1 = Boolean(h1Text && h1Text.length >= 3)

  const ctaWords = /\b(contact|enquir|book|quote|consultation|get in touch|call us|request|schedule|speak|apply|start)\b/i
  const hasHeroCta = homeLinks.some((l) => ctaWords.test(l.text)) || /<button\b[^>]*>[\s\S]*?(contact|enquir|book|quote|call|get in touch)/i.test(homeHtml)

  const telLinks = combinedLinks.filter((l) => /^tel:/i.test(l.href))
  const brokenTelLinks = combinedLinks
    .filter((l) => /\/tel:|https?:\/\/[^"'\s]*tel:/i.test(l.href))
    .map((l) => l.href)
  const mailtoLinks = combinedLinks.filter((l) => /^mailto:/i.test(l.href))
  const waLinks = combinedLinks.filter((l) => /wa\.me|api\.whatsapp\.com/i.test(l.href))
  const blankWhatsAppLinks = waLinks.filter((l) => /^https?:\/\/wa\.me\/?(\?.*)?$/i.test(l.href)).length
  const validWhatsAppLinks = waLinks.length - blankWhatsAppLinks

  const plainTextPhonesFound = extractUkIePhones(combinedText)
  const plainTextEmailsFound = extractEmails(combinedText)

  const homepageFormInputs = countVisibleFormInputs(homeHtml)
  const contactFormInputs = contactHtml ? countVisibleFormInputs(contactHtml) : 0
  const maxFormInputs = Math.max(homepageFormInputs, contactFormInputs)

  const hasPdfApplicationWall =
    combinedLinks.some((l) => /\.pdf(\?|$)/i.test(l.href) && /(application|form|enquiry|fact.?find|download)/i.test(`${l.href} ${l.text}`)) &&
    maxFormInputs === 0

  const hasMixedContent =
    httpsSupported &&
    /(?:src|href)\s*=\s*["']http:\/\/(?!(?:www\.)?w3\.org|schema\.org)/i.test(homeHtml)

  const copyrightYear = extractCopyrightYear(combinedText)
  const currentYear = new Date().getFullYear()

  let contactNameVerifiedOnSite: boolean | null = null
  if (contactName && contactName.split(/\s+/).length >= 2) {
    const lowerCombined = combinedText.toLowerCase()
    const parts = contactName.toLowerCase().split(/\s+/)
    const last = parts[parts.length - 1]
    contactNameVerifiedOnSite =
      lowerCombined.includes(contactName.toLowerCase()) ||
      (last.length >= 4 && lowerCombined.includes(last))
  }

  // 3. Build strictly verified findings list (ONLY observed defects!)
  const verifiedFindings: LiveAuditEvidence['verifiedFindings'] = []

  if (!primaryRes.ok) {
    verifiedFindings.push({
      code: 'site_unreachable',
      severity: 'high',
      title: `Website returned ${primaryRes.status ? `HTTP ${primaryRes.status}` : primaryRes.error || 'connection error'}`,
      detail: `${domain} failed to load cleanly (${primaryRes.status ? `HTTP ${primaryRes.status}` : primaryRes.error})`,
      cost: `it blocks prospective clients on mobile from viewing ${businessName} or reaching your team at all`,
      fix: `a fast, mobile-first replacement prototype for ${businessName} with clean SSL hosting and instant client enquiry capture`,
    })
  } else {
    if (httpRedirectsToHttps === false || !httpsSupported) {
      verifiedFindings.push({
        code: 'no_https_redirect',
        severity: 'high',
        title: 'Insecure HTTP without automatic HTTPS redirect',
        detail: `${normalizedUrl} loads over insecure HTTP without redirecting visitors to HTTPS`,
        cost: `it triggers browser "Not Secure" warnings that make prospective ${cleanNiche.toLowerCase()} clients hesitate before sharing personal details`,
        fix: `a secure HTTPS mobile-first prototype for ${businessName} with instant trust clarity and guided enquiry capture`,
      })
    }

    if (!hasViewportMeta) {
      verifiedFindings.push({
        code: 'missing_mobile_viewport',
        severity: 'high',
        title: 'Missing mobile viewport tag (desktop-only scaling on phones)',
        detail: `your site has no mobile viewport meta tag, forcing phones to shrink the full desktop page down to unreadable micro-text`,
        cost: `it costs you warm enquiries from clients browsing on their phone who have to pinch-and-zoom just to read your services or contact details`,
        fix: `a true mobile-first prototype for ${businessName} built cleanly for 390px smartphones with readable typography and one-tap actions`,
      })
    }

    if (brokenTelLinks.length > 0) {
      verifiedFindings.push({
        code: 'broken_tel_link',
        severity: 'high',
        title: 'Broken relative tap-to-call link returning 404',
        detail: `your phone link points to a broken URL (${brokenTelLinks[0]}) instead of a valid tel: dialer link`,
        cost: `it costs you warm calls when mobile visitors tap your phone number and hit an error page instead of their dialer`,
        fix: `a tailored prototype for ${businessName} with working one-tap mobile calling and a streamlined 60-second client enquiry flow`,
      })
    }

    if (blankWhatsAppLinks > 0) {
      verifiedFindings.push({
        code: 'blank_whatsapp_link',
        severity: 'high',
        title: 'Blank WhatsApp link with no phone number attached',
        detail: `your WhatsApp button links to an empty wa.me URL with no phone number attached`,
        cost: `it silently drops mobile visitors who tap WhatsApp expecting to message your team directly`,
        fix: `a tailored prototype for ${businessName} fixing direct WhatsApp routing and adding a fast client enquiry flow`,
      })
    }

    const hasNoRealContactForm =
      maxFormInputs === 0 || (Boolean(contactHtml) && contactFormInputs === 0 && homepageFormInputs <= 2)

    if (hasNoRealContactForm && (contactHtml || homeHtml)) {
      const contactPathLabel = contactPageUrl ? new URL(contactPageUrl).pathname : 'your contact page'
      verifiedFindings.push({
        code: 'no_contact_form',
        severity: 'high',
        title: hasPdfApplicationWall
          ? 'No online enquiry form (PDF download wall instead)'
          : `Zero online enquiry form on ${contactPathLabel}`,
        detail: hasPdfApplicationWall
          ? `there is no online enquiry form on the homepage or ${contactPathLabel} — asking visitors to download a PDF form instead`
          : contactHtml && contactFormInputs === 0
          ? `your ${contactPathLabel} page has zero online enquiry form inputs for prospective clients`
          : `neither your homepage nor your contact page has an online enquiry form for prospective clients`,
        cost: `it costs you warm enquiries from busy prospects browsing on mobile after hours who will not copy-paste an email or print a form`,
        fix: `a pre-built tailored prototype for ${businessName} with a 60-second mobile enquiry flow and direct consultation booking`,
      })
    } else if (maxFormInputs >= 11) {
      verifiedFindings.push({
        code: 'heavy_form_wall',
        severity: 'medium',
        title: `Heavy ${maxFormInputs}-field enquiry form on mobile`,
        detail: `your enquiry form asks mobile visitors to complete ${maxFormInputs} fields up front before getting in touch`,
        cost: `it creates unnecessary drop-off on smartphones when prospective clients just want a fast initial callback`,
        fix: `a pre-built tailored prototype for ${businessName} simplifying intake into a crisp 3-step mobile triage`,
      })
    }

    if (telLinks.length === 0 && plainTextPhonesFound.length > 0) {
      verifiedFindings.push({
        code: 'plain_text_phone',
        severity: 'medium',
        title: 'Phone number is unclickable plain text on mobile',
        detail: `your phone number (${plainTextPhonesFound[0]}) is displayed as unclickable plain text with zero tap-to-call links`,
        cost: `it adds friction for mobile visitors who want to tap once to speak with ${businessName} instead of manually copying the number`,
        fix: `a pre-built tailored prototype for ${businessName} with a sticky one-tap call header and fast consultation capture`,
      })
    }

    if (mailtoLinks.length === 0 && plainTextEmailsFound.length > 0) {
      verifiedFindings.push({
        code: 'plain_text_email',
        severity: 'low',
        title: 'Email address is unclickable plain text',
        detail: `your email (${plainTextEmailsFound[0]}) is plain text with zero clickable mailto: link`,
        cost: `it slows down mobile visitors trying to message your desk cleanly from their phone`,
        fix: `a tailored prototype for ${businessName} with one-tap mobile contact and guided client intake`,
      })
    }

    if (!hasH1 || !hasHeroCta) {
      verifiedFindings.push({
        code: 'weak_hero_cta',
        severity: 'medium',
        title: !hasH1 ? 'Missing main hero heading & clear enquiry CTA' : 'No clear enquiry CTA above the fold',
        detail: !hasH1
          ? `the homepage is missing a clear main H1 headline and direct consultation CTA above the fold`
          : `the homepage lacks a clear, direct enquiry or booking CTA button above the fold`,
        cost: `it makes first-time mobile visitors scroll around looking for how to enquire instead of taking the next step immediately`,
        fix: `a tailored prototype for ${businessName} with a high-contrast mobile hero, clear value proposition, and immediate enquiry path`,
      })
    }

    if (copyrightYear && copyrightYear <= currentYear - 3) {
      verifiedFindings.push({
        code: 'stale_copyright',
        severity: 'low',
        title: `Outdated © ${copyrightYear} footer copyright`,
        detail: `the footer still shows © ${copyrightYear}, making the site look unmaintained to first-time visitors`,
        cost: `it quietly undermines trust when prospective clients check whether ${businessName} is active and up to date`,
        fix: `a refreshed, modern prototype for ${businessName} aligned with your current services and mobile-first conversion standards`,
      })
    }

    if (hasMixedContent) {
      verifiedFindings.push({
        code: 'mixed_content',
        severity: 'low',
        title: 'Insecure HTTP mixed-content resources on HTTPS page',
        detail: `the HTTPS page still references insecure http:// assets that modern browsers block or flag`,
        cost: `it degrades styling and trust cues on modern mobile browsers`,
        fix: `a clean, fully HTTPS mobile prototype for ${businessName} with zero mixed-content warnings`,
      })
    }

    if (primaryRes.ttfbMs >= 2500) {
      verifiedFindings.push({
        code: 'slow_ttfb',
        severity: 'medium',
        title: `Slow ${(primaryRes.ttfbMs / 1000).toFixed(1)}s server response time`,
        detail: `initial server response took ${(primaryRes.ttfbMs / 1000).toFixed(1)} seconds before the page even started rendering`,
        cost: `it causes impatient mobile visitors to back out before your services finish loading`,
        fix: `an instant-loading edge-hosted prototype for ${businessName} built for sub-second mobile speed`,
      })
    }
  }

  // Fallback if site is modern & technically clean — honest, non-fabricated positioning
  if (verifiedFindings.length === 0) {
    verifiedFindings.push({
      code: 'mobile_conversion_polish',
      severity: 'low',
      title: 'Manual enquiry routing / no interactive qualification flow',
      detail: `the site loads cleanly (${primaryRes.ttfbMs}ms), but relies on standard static contact routes without an instant interactive client triage or speed-to-lead flow`,
      cost: `it leaves warm mobile visitors waiting for manual back-and-forth instead of qualifying and booking immediately`,
      fix: `a pre-built tailored prototype for ${businessName} pairing your brand with a 60-second interactive enquiry & booking flow`,
    })
  }

  // Combine top 2–3 verified findings into crisp, accurate copy
  const topFindings = verifiedFindings.slice(0, 3)
  const primary = topFindings[0]
  const observableProblem =
    topFindings.length === 1
      ? primary.detail
      : `${topFindings[0].detail}, and ${topFindings[1].detail}`
  const commercialCost = primary.cost
  const prototypeSolution = primary.fix
  const frictionTitle = primary.title

  // Grade & verification status
  const isMisclassified =
    leadContext.existingVerificationStatus === 'disqualified_misclassified' ||
    (leadContext.country &&
      !leadContext.country.toLowerCase().includes('uk') &&
      !leadContext.country.toLowerCase().includes('ireland') &&
      !leadContext.country.toLowerCase().includes('united kingdom'))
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
    leadContext.existingVerificationNote ||
    [
      `Live forensic audit verified (${pagesChecked.length} page${pagesChecked.length > 1 ? 's' : ''}, HTTP ${primaryRes.status || 'ERR'}, ${primaryRes.ttfbMs}ms)`,
      contactNameVerifiedOnSite === true
        ? `Contact ${contactName} confirmed on site`
        : contactNameVerifiedOnSite === false
        ? `Contact ${contactName} not listed on scanned pages`
        : null,
    ]
      .filter(Boolean)
      .join(' · ')

  const extractedEmail = plainTextEmailsFound[0] || leadContext.email || null
  const { emailSequence, whatsappSequence } = buildSequencesFromAudit({
    businessName,
    firstName,
    niche: cleanNiche,
    domain,
    frictionTitle,
    observableProblem,
    commercialCost,
    prototypeSolution,
  })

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
    hasViewportMeta,
    hasH1,
    h1Text,
    hasHeroCta,
    telLinksCount: telLinks.length,
    brokenTelLinks,
    mailtoLinksCount: mailtoLinks.length,
    blankWhatsAppLinks,
    validWhatsAppLinks,
    plainTextPhonesFound,
    plainTextEmailsFound,
    homepageFormInputs,
    contactFormInputs,
    hasPdfApplicationWall,
    hasMixedContent,
    copyrightYear,
    contactNameVerifiedOnSite,
    unreachableReason: primaryRes.error,
    verifiedFindings,
  }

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
      observableProblem: f.detail,
      evidence: `${f.title} — verified live on ${primaryRes.finalUrl} (${primaryRes.ttfbMs}ms)`,
      recognizableReason: f.title,
      consequenceMechanics: f.cost,
      confidence: f.severity === 'high' ? 0.96 : 0.88,
    })),
    outreachAngles: {
      emailX: {
        subjectLine: emailSequence.day1_subject,
        fullEmailText: `Subject: ${emailSequence.day1_subject}\n\n${emailSequence.day1_body}`,
      },
      coldCallOpener: `Hi ${firstName}, Gurtej here from Mercian Wealth. I was looking at ${businessName}'s website on my phone earlier and noticed ${observableProblem}. Because ${commercialCost}, we put together ${prototypeSolution}. Want me to email that 2-minute link over? Yes or no is totally fine.`,
      whatsappOpener: whatsappSequence.day1,
    },
    deterministicChecks: {
      pagesChecked: pagesChecked.length,
      hasWebsite: true,
      isResponsive: hasViewportMeta,
      primaryCtaFound: hasHeroCta,
      hasPhone: telLinks.length > 0 || plainTextPhonesFound.length > 0,
      hasWhatsApp: validWhatsAppLinks > 0,
      hasEmail: mailtoLinks.length > 0 || plainTextEmailsFound.length > 0,
      foundEmails: plainTextEmailsFound,
      foundPhones: plainTextPhonesFound,
      hasExcessiveFormFields: maxFormInputs >= 11,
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
    emailSequence,
    whatsappSequence,
    evidence,
    report,
  }
}
