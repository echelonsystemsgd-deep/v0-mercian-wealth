export interface EmailSequence1Week {
  day1_subject: string
  day1_body: string
  day3_subject: string
  day3_body: string
  day5_subject: string
  day5_body: string
  day7_subject: string
  day7_body: string
}

export interface WhatsAppSequence1Week {
  day1: string
  day3: string
  day5: string
  day7: string
}

export interface LeadOutreachPack {
  businessName: string
  contactFullName: string
  firstName: string
  email: string
  phone: string
  website: string
  niche: string
  businessType: string
  country: string
  companySize: string
  location: string
  grade: 'A' | 'B' | 'C' | 'Hold'
  verificationStatus: 'verified' | 'enterprise' | 'disqualified_misclassified'
  verificationNote: string
  observableProblem: string
  commercialCost: string
  prototypeSolution: string
  microYes: string
  emailSequence: EmailSequence1Week
  whatsappSequence: WhatsAppSequence1Week
  callScript: {
    gatekeeper: string
    opener: string
    bridge: string
    voicemail: string
  }
}

export interface ParsedCsvLeadRow {
  niche: string
  country: string
  size: string
  business_type: string
  company: string
  contact: string
  email: string
  phone: string
  website: string
  warnings: string[]
  isMobile: boolean
  selected: boolean
}

const ROLE_EMAIL_PREFIXES = [
  'complaints@',
  'repayments@',
  'support@',
  'customer.support@',
  'myportalsupport@',
  'noreply@',
  'no-reply@',
  'cx@',
  'broker@',
  'info@',
  'enquiries@',
  'admin@',
  'sales@',
]

export function cleanWebsiteUrl(raw?: string | null): string | null {
  const trimmed = (raw || '').trim()
  if (!trimmed || trimmed.toLowerCase() === 'none' || trimmed.toUpperCase() === 'NO WEBSITE') {
    return null
  }
  try {
    const withProto = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`
    const u = new URL(withProto)
    // Strip tracking UTM params cleanly while preserving real paths
    const keysToDelete: string[] = []
    u.searchParams.forEach((_, key) => {
      if (key.toLowerCase().startsWith('utm_')) keysToDelete.push(key)
    })
    keysToDelete.forEach((k) => u.searchParams.delete(k))
    return u.toString()
  } catch {
    return trimmed
  }
}

export function cleanCsvPhone(raw?: string | null): string {
  return String(raw || '')
    .trim()
    .replace(/^'+/, '')
    .trim()
}

export function isUkMobilePhone(raw?: string | null): boolean {
  const digits = cleanCsvPhone(raw).replace(/[^0-9]/g, '')
  return digits.startsWith('07') || digits.startsWith('447')
}

export function cleanBusinessNicheLabel(raw?: string | null, fallback = 'Wealth & Finance'): string {
  const val = (raw || '').trim()
  if (!val) return fallback
  const lower = val.toLowerCase()
  if (lower.startsWith('hi ') || lower.includes('came across')) return fallback
  if (lower.includes('financial advisers') || lower.includes('wealth manager')) return 'Wealth & Financial Advice'
  if (lower.includes('mortgage')) return 'Mortgage & Lending'
  if (lower.includes('accounting') || lower.includes('bookkeep') || lower.includes('chartered')) return 'Accountancy & Tax'
  if (lower.includes('trust') || lower.includes('probate') || lower.includes('custody')) return 'Trust, Probate & Estate'
  if (lower.includes('commercial property') || lower.includes('estate agent')) return 'Property & Estate'
  if (lower.includes('claims adjuster') || lower.includes('insurance')) return 'Insurance & Claims'
  if (lower.includes('non-bank') || lower.includes('intermediar') || lower.includes('investment')) return 'Private & Commercial Finance'
  if (lower.includes('consumer lender')) return 'Wealth & Consumer Finance'
  if (lower.includes('dentist')) return 'Dental (Non-Wealth)'
  if (lower.includes('credit union') || lower.includes('church')) return 'Community / Credit Union'
  return val.length > 34 ? `${val.slice(0, 32)}…` : val
}

/**
 * RFC-4180 compliant CSV / TSV line parser supporting quoted commas & escaped quotes.
 */
export function parseCsvLine(line: string, delimiter: ',' | '\t'): string[] {
  if (delimiter === '\t') {
    return line.split('\t').map((c) => c.trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"'))
  }
  const fields: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      fields.push(current.trim())
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current.trim())
  return fields
}

export function parseProspectCsv(rawText: string): ParsedCsvLeadRow[] {
  const lines = rawText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .filter((l) => l.trim().length > 0)
  if (lines.length === 0) return []

  const delimiter: ',' | '\t' = lines[0].includes('\t') ? '\t' : ','
  const firstCols = parseCsvLine(lines[0], delimiter).map((h) => h.toLowerCase().trim())

  const hasHeader = firstCols.some(
    (h) => h === 'company' || h === 'email' || h === 'website' || h.includes('business') || h === 'niche' || h === 'market'
  )
  const dataLines = hasHeader ? lines.slice(1) : lines

  // Exact match first, then substring fallback so "Company" never collides with "Business Type"
  const findCol = (exactKeys: string[], partialKeys: string[] = []) => {
    if (!hasHeader) return -1
    for (const k of exactKeys) {
      const idx = firstCols.findIndex((h) => h === k)
      if (idx >= 0) return idx
    }
    for (const k of partialKeys) {
      const idx = firstCols.findIndex((h) => h.includes(k))
      if (idx >= 0) return idx
    }
    return -1
  }

  const colNiche = findCol(['niche', 'market'], ['sector', 'vertical'])
  const colCountry = findCol(['country'], ['region', 'location'])
  const colSize = findCol(['size'], ['company size', 'employees'])
  const colBizType = findCol(['business type', 'category', 'trade'], ['business_type', 'industry'])
  const colCompany = findCol(['company', 'business name', 'business_name'], ['firm', 'practice', 'organisation'])
  const colContact = findCol(['contact', 'contact name', 'director', 'name'], ['founder', 'owner'])
  const colEmail = findCol(['email', 'email address'], ['mail'])
  const colPhone = findCol(['phone', 'telephone', 'mobile'], ['tel', 'number'])
  const colWebsite = findCol(['website', 'url', 'site'], ['domain'])

  const seenKeys = new Set<string>()
  const rows: ParsedCsvLeadRow[] = []

  for (const line of dataLines) {
    const cols = parseCsvLine(line, delimiter)
    const niche = (colNiche >= 0 ? cols[colNiche] : cols[0] || 'Wealth').trim()
    const country = (colCountry >= 0 ? cols[colCountry] : cols[1] || 'UK/Ireland').trim()
    const size = (colSize >= 0 ? cols[colSize] : cols[2] || 'Small').trim()
    const businessType = (colBizType >= 0 ? cols[colBizType] : cols[3] || '').trim()
    const company = (colCompany >= 0 ? cols[colCompany] : cols[4] || cols[0] || '').trim()
    const contact = (colContact >= 0 ? cols[colContact] : cols[5] || '').trim()
    const email = (colEmail >= 0 ? cols[colEmail] : cols[6] || '').trim()
    const phone = cleanCsvPhone(colPhone >= 0 ? cols[colPhone] : cols[7] || '')
    const website = cleanWebsiteUrl(colWebsite >= 0 ? cols[colWebsite] : cols[8] || '') || ''

    if (!company && !email && !phone) continue
    if (company.toLowerCase() === 'company' || company.toLowerCase() === 'business name') continue

    const dedupeKey = `${company.toLowerCase()}|${email.toLowerCase()}`
    if (seenKeys.has(dedupeKey)) continue
    seenKeys.add(dedupeKey)

    const warnings: string[] = []
    if (niche && niche.toLowerCase() !== 'wealth') {
      warnings.push(`Non-Wealth niche (${niche})`)
    }
    if (country && !country.toLowerCase().includes('uk') && !country.toLowerCase().includes('ireland') && !country.toLowerCase().includes('united kingdom')) {
      warnings.push(`Outside UK/IE (${country})`)
    }
    const lowerEmail = email.toLowerCase()
    if (ROLE_EMAIL_PREFIXES.some((prefix) => lowerEmail.startsWith(prefix))) {
      warnings.push('Role/generic inbox')
    }
    if (company.toLowerCase().includes('church') || company.toLowerCase().includes('charity') || lowerEmail.endsWith('.org.uk')) {
      warnings.push('Non-profit / charity check')
    }
    if (!email) {
      warnings.push('No email')
    }

    rows.push({
      niche: niche || 'Wealth',
      country: country || 'UK/Ireland',
      size: size || 'Small',
      business_type: businessType || niche || 'Wealth & Finance',
      company: company || contact || 'Unknown Company',
      contact: contact || company || 'Director',
      email,
      phone,
      website,
      warnings,
      isMobile: isUkMobilePhone(phone),
      selected: true,
    })
  }

  return rows
}

export function toPossessive(name: string): string {
  const clean = String(name || '').trim()
  if (!clean) return "your site's"
  return /s$/i.test(clean) ? `${clean}'` : `${clean}'s`
}

/**
 * Builds a concise, natural WhatsApp bump message paired directly with an automated email
 * so Telegram 1-Tap inline buttons stay crisp, human, and well within URL length limits.
 */
export function buildWhatsAppBumpMessage(
  pack: LeadOutreachPack,
  stepKey: 'day1' | 'day3' | 'day5' | 'day7'
): string {
  const first = pack.firstName || 'there'
  const biz = pack.businessName
  const bizPoss = toPossessive(biz)

  const shortIssue = (() => {
    const raw = String(pack.observableProblem || '')
      .replace(/[—–]/g, ' - ')
      .replace(/\s+/g, ' ')
      .trim()
    if (!raw) return 'a quick mobile enquiry issue on your site'
    if (raw.length <= 155) return raw
    const clause = raw.split(/,\s+(?:and|while|plus)\s+|;\s+/i)[0]?.trim() || raw
    if (clause.length >= 45 && clause.length <= 165) return clause
    return `${raw.slice(0, 150).replace(/[,;:\s]+$/, '')}...`
  })()

  if (stepKey === 'day1') {
    return `Hi ${first}, I just dropped you a quick email about ${bizPoss} mobile site (${shortIssue}). We put together a quick working prototype showing the fix live - want me to send the link over for a 2-minute look? - Gurtej, Mercian Wealth`
  }
  if (stepKey === 'day3') {
    return `Hi ${first}, quick follow-up to my email on ${bizPoss} mobile site. That tailored prototype is view-only and takes under 2 minutes to look over - want me to send the link here? Yes or no is totally fine. - Gurtej`
  }
  if (stepKey === 'day5') {
    return `Hi ${first}, just floating this back up briefly - still have that working mobile prototype ready for ${biz} if you want a quick 60-second look? Either way no worries at all. - Gurtej`
  }
  return `Hi ${first}, final quick check - should I send across the tailored prototype for ${biz}, or leave it for now? A quick yes or no is totally fine. - Gurtej`
}

export function buildMailtoHref(email: string, subject: string, body: string): string {
  const cleanEmail = (email || '').trim()
  if (!cleanEmail) return '#'
  const params = new URLSearchParams()
  if (subject) params.set('subject', subject)
  if (body) params.set('body', body)
  // URLSearchParams encodes spaces as '+', while mailto expects '%20'
  return `mailto:${encodeURIComponent(cleanEmail)}?${params.toString().replace(/\+/g, '%20')}`
}

/**
 * Single Source of Truth for every outreach modal, sprint runner, and card.
 * Always prioritizes stored, factually-audited 1-week Email & WhatsApp sequences,
 * and falls back cleanly to a domain-accurate generator for newly uploaded CSV leads.
 */
export function getLeadOutreachPack(lead: Record<string, any>): LeadOutreachPack {
  const meta = (lead.scraped_metadata || {}) as Record<string, any>
  const businessName = (lead.business_name || lead.name || 'Your Business').trim()
  const contactFullName = (
    meta.director_name ||
    (lead.name && lead.name !== businessName ? lead.name : '') ||
    'Team'
  ).trim()

  const rawFirst = contactFullName.split(/\s+/)[0] || ''
  const firstName =
    rawFirst &&
    rawFirst.toLowerCase() !== 'team' &&
    rawFirst.toLowerCase() !== 'owner' &&
    rawFirst.toLowerCase() !== 'director' &&
    rawFirst.toLowerCase() !== businessName.split(/\s+/)[0]?.toLowerCase()
      ? rawFirst
      : 'there'

  const email = (lead.email || meta.email || '').trim()
  const phone = cleanCsvPhone(lead.phone || meta.phone || '')
  const website = cleanWebsiteUrl(lead.website || meta.website || '') || ''
  const niche = (meta.niche || 'Wealth').trim()
  const businessType = (meta.business_type || lead.local_business_niche || meta.trade || 'Wealth & Financial Services').trim()
  const country = (meta.country || 'UK/Ireland').trim()
  const companySize = (meta.company_size || 'Small').trim()
  const location = (meta.location || meta.city || meta.address || country).trim()
  const grade = (meta.grade || 'B') as 'A' | 'B' | 'C' | 'Hold'
  const verificationStatus = (meta.verification_status || 'verified') as
    | 'verified'
    | 'enterprise'
    | 'disqualified_misclassified'
  const verificationNote = (meta.verification_note || `${businessType} (${country})`).trim()

  const observableProblem = (
    meta.observable_problem ||
    meta.friction_title ||
    lead.friction_found ||
    `the mobile enquiry path on ${businessName}'s website creates extra steps before a prospect can get in touch`
  ).trim()

  const commercialCost = (
    meta.commercial_cost ||
    meta.commercial_outcome ||
    `it costs ${businessName} warm mobile enquiries from ready-to-act clients who move on to a faster-responding firm`
  ).trim()

  const prototypeSolution = (
    meta.prototype_solution ||
    meta.concrete_fix ||
    `a pre-built tailored prototype for ${businessName} with a clean mobile hero, working tap-to-call, and a 60-second client enquiry flow`
  ).trim()

  const microYes = (
    meta.micro_yes ||
    'Want me to send the link across? Yes or no is totally fine.'
  ).trim()

  const storedEmail = (meta.email_sequence || {}) as Partial<EmailSequence1Week>
  const storedWa = (meta.whatsapp_sequence || {}) as Partial<WhatsAppSequence1Week>

  const defaultDay1Subject = `Quick catch on ${businessName}'s website`
  const day1Subject = storedEmail.day1_subject || defaultDay1Subject

  const emailSequence: EmailSequence1Week = {
    day1_subject: day1Subject,
    day1_body:
      storedEmail.day1_body ||
      `Hi ${firstName},\n\nI was looking at ${businessName}'s website on my phone earlier and spotted a quick issue: ${observableProblem}.\n\nRight now, ${commercialCost}.\n\nTo show you the exact fix without any guesswork, we put together ${prototypeSolution}.\n\nTakes under two minutes to look over. ${microYes}\n\nGurtej\nMercian Wealth`,
    day3_subject: storedEmail.day3_subject || `Re: ${day1Subject}`,
    day3_body:
      storedEmail.day3_body ||
      `Hi ${firstName},\n\nFollowing on from my note about ${businessName}'s mobile enquiry flow.\n\nMost buyers searching on their phone decide within seconds whether to reach out or move to the next firm, so removing that single point of friction pays off fast.\n\nThe tailored prototype for ${businessName} is view-only and takes under two minutes to look over.\n\n${microYes}\n\nGurtej\nMercian Wealth`,
    day5_subject: storedEmail.day5_subject || `Re: ${day1Subject}`,
    day5_body:
      storedEmail.day5_body ||
      `Hi ${firstName},\n\nKeeping this brief. The tailored prototype focuses strictly on fixing ${observableProblem} so mobile enquiries reach your team cleanly.\n\nTakes under two minutes to check, and I will wrap up my follow-ups after this week if it is not a priority right now.\n\nWant me to send the link over? Yes or no is totally fine.\n\nGurtej\nMercian Wealth`,
    day7_subject: storedEmail.day7_subject || `Re: ${day1Subject}`,
    day7_body:
      storedEmail.day7_body ||
      `Hi ${firstName},\n\nShould I send across the tailored prototype for ${businessName}, or pass for now? A quick yes or no is totally fine.\n\nGurtej\nMercian Wealth`,
  }

  const whatsappSequence: WhatsAppSequence1Week = {
    day1:
      storedWa.day1 ||
      `Hi ${firstName}, was looking at ${businessName}'s site on my phone earlier and noticed ${observableProblem}, which is costing you warm enquiries when clients browse on mobile. We put together a tailored prototype for ${businessName} showing the exact fix. Want me to send the link across? Yes or no is totally fine. (If you'd rather not hear from us, just say stop.)`,
    day3:
      storedWa.day3 ||
      `Hi ${firstName}, quick follow-up on the mobile issue I spotted on ${businessName}'s site. The tailored prototype is view-only and takes under 2 minutes to look over. Want me to send it across, yes or no?`,
    day5:
      storedWa.day5 ||
      `Hi ${firstName}, keeping this short. The prototype for ${businessName} focuses strictly on fixing that mobile enquiry leak. Takes under 2 minutes to check, and I will stop following up after this week if it's not a priority. Yes or no?`,
    day7:
      storedWa.day7 ||
      `Hi ${firstName}, final check. Should I send across the tailored prototype for ${businessName}, or close the loop for now? Quick yes or no is totally fine.`,
  }

  const callScript = {
    gatekeeper:
      contactFullName !== 'Team'
        ? `Good morning, could you put me through to ${contactFullName}, please?`
        : `Good morning, could you connect me with the director handling new client enquiries at ${businessName}, please?`,
    opener: `Hi ${firstName}, Gurtej here from Mercian Wealth. I'll be very brief. I was looking at ${businessName}'s website on my phone earlier and noticed ${observableProblem}. Because ${commercialCost}, we put together a tailored prototype showing the exact fix. Would it be useful if I emailed that 2-minute link across? Yes or no is totally fine.`,
    bridge: `Makes total sense. It's completely view-only, no login or commitment, and takes under two minutes to glance through. Should I send it to ${email || 'your email'} now so you can see how it looks for ${businessName}?`,
    voicemail: `Hi ${firstName}, Gurtej here from Mercian Wealth. I spotted an issue on ${businessName}'s mobile site where ${observableProblem} and put together a tailored prototype showing the fix. Just dropped a short email to ${email || 'your inbox'}, feel free to reply yes or no whenever suits. My number is 07851 055929.`,
  }

  return {
    businessName,
    contactFullName,
    firstName,
    email,
    phone,
    website,
    niche,
    businessType,
    country,
    companySize,
    location,
    grade,
    verificationStatus,
    verificationNote,
    observableProblem,
    commercialCost,
    prototypeSolution,
    microYes,
    emailSequence,
    whatsappSequence,
    callScript,
  }
}
