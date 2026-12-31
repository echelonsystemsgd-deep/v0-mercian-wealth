import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { isAuthorizedAdminEmail } from '@/lib/admin-auth'
import { sendAdminPushNotification } from '@/lib/web-push'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface ParsedRow {
  market: string
  country: string
  size: string
  businessType: string
  company: string
  contact: string
  email: string
  phone: string
  website: string
}

function parseCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"'
        i++
      } else {
        inQuotes = !inQuotes
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim())
      cur = ''
    } else {
      cur += ch
    }
  }
  out.push(cur.trim())
  return out
}

function parseCsv(text: string): ParsedRow[] {
  const lines = text
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  if (lines.length < 2) return []

  const headers = parseCsvLine(lines[0]).map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, ''))
  const idxOf = (...aliases: string[]) => headers.findIndex((h) => aliases.includes(h))

  const iMarket = idxOf('market', 'niche')
  const iCountry = idxOf('country', 'region')
  const iSize = idxOf('size', 'companysize')
  const iType = idxOf('businesstype', 'type', 'category', 'industry')
  const iCompany = idxOf('company', 'businessname', 'business', 'name', 'firm')
  const iContact = idxOf('contact', 'contactname', 'owner', 'director')
  const iEmail = idxOf('email', 'emailaddress')
  const iPhone = idxOf('phone', 'phonenumber', 'mobile', 'tel')
  const iWebsite = idxOf('website', 'url', 'domain', 'site')

  const rows: ParsedRow[] = []
  for (let r = 1; r < lines.length; r++) {
    const cols = parseCsvLine(lines[r])
    const get = (idx: number) => (idx >= 0 && idx < cols.length ? cols[idx].trim() : '')
    const company = get(iCompany)
    const website = get(iWebsite)
    if (!company && !website) continue
    rows.push({
      market: get(iMarket) || 'Wealth',
      country: get(iCountry) || 'UK',
      size: get(iSize) || 'Small',
      businessType: get(iType) || 'Advisory',
      company: company || website,
      contact: get(iContact),
      email: get(iEmail),
      phone: get(iPhone),
      website,
    })
  }
  return rows
}

function normalizeDomain(url: string): string {
  return String(url || '')
    .toLowerCase()
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .trim()
}

const NON_WEALTH_TRADES_RE =
  /\b(plumb|carpent|bath|kitchen|roof|build|electri|window|door|landscap|garden|removal|relocation|clean|paint|scaffold|gutter|tree surgeon|handyman|locksmith|tiler|plaster|driveway|fencing|pest|boiler|hvac|heating|drain)/i

async function quickAuditSite(row: ParsedRow) {
  const rawUrl = row.website.trim()
  const url = rawUrl ? (/^https?:\/\//i.test(rawUrl) ? rawUrl : `https://${rawUrl}`) : ''
  const isTrade = NON_WEALTH_TRADES_RE.test(`${row.businessType} ${row.company}`)
  const isUk = /uk|united kingdom|gb|england|scotland|wales/i.test(row.country) || /\.co\.uk|\.uk$/i.test(normalizeDomain(url))
  const country = isUk ? 'UK' : 'USA'

  let status = 0
  let ms = 0
  let html = ''
  let finalUrl = url
  let fetchErr = ''

  if (url) {
    const start = Date.now()
    const ac = new AbortController()
    const t = setTimeout(() => ac.abort(), 4500)
    try {
      const res = await fetch(url, {
        redirect: 'follow',
        signal: ac.signal,
        headers: {
          'User-Agent':
            'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1',
        },
      })
      status = res.status
      finalUrl = res.url
      html = (await res.text()).slice(0, 60000)
      ms = Date.now() - start
    } catch (e: any) {
      ms = Date.now() - start
      fetchErr = e?.name === 'AbortError' ? 'Timeout' : 'Connection error'
    } finally {
      clearTimeout(t)
    }
  }

  const findings: string[] = []
  let grade: 'A' | 'B' | 'C' | 'Hold' = 'B'
  let primaryPainPointId = 15
  let websiteType = 'enquiry_quote'

  if (!url) {
    grade = 'A'
    primaryPainPointId = 1
    websiteType = 'enquiry_quote'
    findings.push('No website detected (No way to act)')
  } else if (status === 0 || status >= 400) {
    grade = 'A'
    primaryPainPointId = 9
    websiteType = 'enquiry_quote'
    findings.push(`Domain/site failed to load cleanly on mobile (${status ? `HTTP ${status}` : fetchErr || 'Unreachable'})`)
  } else {
    const isHttpOnly = rawUrl.startsWith('http://') && finalUrl.startsWith('http://')
    const hasViewport = /<meta[^>]+name=["']viewport["']/i.test(html)
    const hasBooking = /calendly|cal\.com|acuity|hubspot\.com\/meetings|book a call|book a consultation|schedule a call/i.test(html)
    const inputs = (html.match(/<(input|textarea|select)\b(?![^>]*type=["']?(hidden|submit|button|search|checkbox|radio))/gi) || []).length

    if (isHttpOnly) {
      grade = 'A'
      primaryPainPointId = 6
      websiteType = 'enquiry_quote'
      findings.push('No SSL (insecure HTTP without HTTPS redirect)')
    }
    if (!hasViewport) {
      grade = 'A'
      primaryPainPointId = 11
      websiteType = 'enquiry_quote'
      findings.push('Not mobile-friendly (missing mobile viewport meta tag)')
    }
    if (ms > 2500) {
      grade = 'A'
      primaryPainPointId = 19
      websiteType = 'enquiry_quote'
      findings.push(`Slow speed on mobile (${(ms / 1000).toFixed(1)}s)`)
    }
    if (inputs >= 6) {
      grade = 'A'
      primaryPainPointId = 18
      websiteType = 'enquiry_quote'
      findings.push(`Long form friction (${inputs} visible fields)`)
    }
    if (!hasBooking) {
      findings.push('Hidden or competing CTA (no direct self-serve consultation booking)')
    }
    if (findings.length === 0) {
      grade = 'C'
      primaryPainPointId = 15
      websiteType = 'enquiry_quote'
      findings.push('Static brochure layout with no speed-to-lead qualification')
    }
  }

  if (isTrade) {
    grade = 'Hold'
  }

  const setupGbp = grade === 'Hold' ? 0 : grade === 'C' ? 595 : 1495
  const mrrGbp = grade === 'Hold' ? 0 : grade === 'C' ? 29 : 49
  const tier = grade === 'Hold' ? 'Hold' : grade === 'C' ? 'Practice Core' : 'Practice Growth OS'
  const observableProblem = findings.slice(0, 2).join('; ')

  return {
    country,
    grade,
    primaryPainPointId: grade === 'Hold' ? null : primaryPainPointId,
    websiteType,
    setupGbp,
    mrrGbp,
    tier,
    observableProblem,
    findings,
    httpStatus: status,
    loadMs: ms,
    isTrade,
  }
}

export async function POST(req: Request) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }

  let csvText = ''
  let fileName = 'Live View CSV Upload'
  const ct = req.headers.get('content-type') || ''

  if (ct.includes('multipart/form-data')) {
    const form = await req.formData()
    const file = form.get('file')
    if (!file || typeof file === 'string') {
      return NextResponse.json({ ok: false, error: 'Missing CSV file' }, { status: 400 })
    }
    fileName = file.name || fileName
    csvText = await file.text()
  } else {
    const body = await req.json().catch(() => ({}))
    csvText = String(body?.csvText || '')
    fileName = String(body?.fileName || fileName)
  }

  const parsed = parseCsv(csvText)
  if (parsed.length === 0) {
    return NextResponse.json({ ok: false, error: 'No valid prospect rows found in CSV' }, { status: 400 })
  }

  // Dedupe against existing leads by normalized domain or lowercase business name
  const { data: existing } = await db
    .from('leads')
    .select('name, business_name, website')
    .limit(2000)

  const seenDomains = new Set<string>()
  const seenNames = new Set<string>()
  for (const row of existing || []) {
    const d = normalizeDomain(row.website || '')
    if (d) seenDomains.add(d)
    const n = String(row.business_name || row.name || '').toLowerCase().trim()
    if (n) seenNames.add(n)
  }

  const freshRows: ParsedRow[] = []
  let skipped = 0
  for (const row of parsed) {
    const d = normalizeDomain(row.website)
    const n = row.company.toLowerCase().trim()
    if ((d && seenDomains.has(d)) || (n && seenNames.has(n))) {
      skipped++
      continue
    }
    if (d) seenDomains.add(d)
    if (n) seenNames.add(n)
    freshRows.push(row)
  }

  if (freshRows.length === 0) {
    return NextResponse.json({ ok: true, imported: 0, skipped, total: parsed.length, fileName })
  }

  const sourceLabel = `CSV Upload · ${fileName.replace(/\.csv$/i, '')}`
  const audited = await Promise.all(freshRows.map((r) => quickAuditSite(r)))

  const inserts = freshRows.map((r, idx) => {
    const a = audited[idx]
    const auditSummary = `[${a.grade}] ${a.observableProblem}. Tier: ${a.tier} (£${a.setupGbp.toLocaleString('en-GB')} + £${a.mrrGbp}/mo).`
    return {
      name: r.company,
      business_name: r.company,
      email: r.email || null,
      phone: r.phone || null,
      website: r.website || null,
      source: sourceLabel,
      status: 'New',
      notes: auditSummary,
      primary_pain_point_id: a.primaryPainPointId,
      scraped_metadata: {
        market: r.market,
        country: a.country,
        niche: a.isTrade ? r.businessType : 'Wealth',
        business_type: r.businessType,
        size: r.size,
        contact_name: r.contact || null,
        audit_status: a.grade === 'Hold' ? 'audited' : 'pending',
        needs_n8n_audit: a.grade !== 'Hold',
        audited_at: new Date().toISOString(),
        audit_version: 'v5.2.0',
        grade: a.grade,
        automation_paused: a.grade === 'Hold',
        website_type: a.websiteType,
        primary_pain_point_id: a.primaryPainPointId || 0,
        observable_problem: a.observableProblem,
        audit_summary: auditSummary,
        findings: a.findings,
        http_status: a.httpStatus,
        load_ms: a.loadMs,
        pricing_tier: a.tier,
        pricing_short_label: a.grade === 'Hold' ? 'Hold' : a.grade === 'C' ? 'Core' : 'Growth OS',
        estimated_value_gbp: a.setupGbp,
        estimated_mrr_gbp: a.mrrGbp,
      },
    }
  })

  const { error: insertErr } = await db.from('leads').insert(inserts)
  if (insertErr) {
    return NextResponse.json({ ok: false, error: insertErr.message }, { status: 500 })
  }

  // Immediately fire admin in-app notification + iPhone lock-screen Web Push
  try {
    const addedPipe = inserts.reduce(
      (s, r) => s + Number(r.scraped_metadata?.estimated_value_gbp || 0),
      0
    )
    const { data: admins } = await db.from('profiles').select('id').eq('role', 'admin')
    if (admins && admins.length > 0) {
      const notifTitle = `CSV Imported: +${inserts.length} New Prospects`
      const notifBody = `${fileName} audited & synced (+£${addedPipe.toLocaleString('en-GB')} pipeline). Tap to view live.`
      await db.from('user_notifications').insert(
        admins.map((a: { id: string }) => ({
          user_id: a.id,
          title: notifTitle,
          description: notifBody,
          link: '/admin/live',
          is_read: false,
        }))
      )
      await sendAdminPushNotification({
        title: notifTitle,
        body: notifBody,
        url: '/admin/live',
        userIds: admins.map((a: { id: string }) => a.id),
      })
    }
  } catch {}

  return NextResponse.json({
    ok: true,
    imported: inserts.length,
    skipped,
    total: parsed.length,
    fileName,
  })
}
