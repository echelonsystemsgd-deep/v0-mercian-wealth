const TELEGRAM_API_BASE = 'https://api.telegram.org'

function escapeHtml(value?: string | number | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export interface TelegramSendResult {
  ok: boolean
  skipped?: boolean
  error?: string
  messageId?: number
}

export async function sendTelegramMessage(htmlText: string): Promise<TelegramSendResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim()

  if (!botToken || !chatId) {
    console.warn('[Telegram] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing — alert skipped.')
    return { ok: false, skipped: true, error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID' }
  }

  try {
    const res = await fetch(`${TELEGRAM_API_BASE}/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: chatId,
        text: htmlText,
        parse_mode: 'HTML',
        disable_web_page_preview: true,
      }),
      signal: AbortSignal.timeout(6000),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      const errMsg = data?.description || `HTTP ${res.status}`
      console.error('[Telegram] sendMessage failed:', errMsg)
      return { ok: false, error: errMsg }
    }

    return { ok: true, messageId: data?.result?.message_id }
  } catch (err: any) {
    const msg = err?.message || 'Telegram request timed out'
    console.error('[Telegram] sendMessage error:', msg)
    return { ok: false, error: msg }
  }
}

export async function notifyTelegramInboundLead(params: {
  source: string
  name?: string | null
  businessName?: string | null
  email?: string | null
  phone?: string | null
  website?: string | null
  service?: string | null
  notes?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const lines = [
    `<b>MERCIAN WEALTH · NEW INBOUND LEAD</b>`,
    `<b>Source:</b> ${escapeHtml(params.source)}`,
    params.businessName ? `<b>Business:</b> ${escapeHtml(params.businessName)}` : null,
    params.name ? `<b>Contact:</b> ${escapeHtml(params.name)}` : null,
    params.email ? `<b>Email:</b> ${escapeHtml(params.email)}` : null,
    params.phone ? `<b>Phone:</b> ${escapeHtml(params.phone)}` : null,
    params.website ? `<b>Website:</b> ${escapeHtml(params.website)}` : null,
    params.service ? `<b>Interest:</b> ${escapeHtml(params.service)}` : null,
    params.notes ? `<b>Notes:</b> ${escapeHtml(params.notes.slice(0, 260))}` : null,
    ``,
    `<a href="${siteUrl}/admin/leads">Open Admin Leads CRM</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramBooking(params: {
  eventType: 'booked' | 'canceled'
  name?: string | null
  businessName?: string | null
  email?: string | null
  phone?: string | null
  scheduledAt?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const header =
    params.eventType === 'booked'
      ? `<b>MERCIAN WEALTH · STRATEGY CALL BOOKED</b>`
      : `<b>MERCIAN WEALTH · STRATEGY CALL CANCELED</b>`

  const lines = [
    header,
    params.businessName && params.businessName !== 'N/A'
      ? `<b>Business:</b> ${escapeHtml(params.businessName)}`
      : null,
    params.name ? `<b>Name:</b> ${escapeHtml(params.name)}` : null,
    params.email ? `<b>Email:</b> ${escapeHtml(params.email)}` : null,
    params.phone ? `<b>Phone:</b> ${escapeHtml(params.phone)}` : null,
    params.scheduledAt ? `<b>Time:</b> ${escapeHtml(params.scheduledAt)}` : null,
    ``,
    `<a href="${siteUrl}/admin/bookings">Open Bookings</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramQualifiedProspect(params: {
  id?: string | null
  businessName: string
  contactName?: string | null
  email?: string | null
  phone?: string | null
  website?: string | null
  niche?: string | null
  grade?: string | null
  isMobile?: boolean
  observableProblem?: string | null
  commercialCost?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const leadHref = params.id ? `${siteUrl}/admin/leads/${params.id}` : `${siteUrl}/admin/leads`
  const channelBadge = params.isMobile ? 'Direct WA Mobile + Email' : 'Email + Office Call'

  const lines = [
    `<b>NEW QUALIFIED PROSPECT · GRADE ${escapeHtml(params.grade || 'B')}</b>`,
    `<b>Business:</b> ${escapeHtml(params.businessName)}`,
    params.niche ? `<b>Niche:</b> ${escapeHtml(params.niche)}` : null,
    params.contactName ? `<b>Contact:</b> ${escapeHtml(params.contactName)}` : null,
    params.email ? `<b>Email:</b> ${escapeHtml(params.email)}` : null,
    params.phone ? `<b>Phone:</b> ${escapeHtml(params.phone)} (${escapeHtml(channelBadge)})` : null,
    params.website ? `<b>Site:</b> ${escapeHtml(params.website)}` : null,
    params.observableProblem ? `<b>Verified Issue:</b> ${escapeHtml(params.observableProblem.slice(0, 220))}` : null,
    params.commercialCost ? `<b>Cost:</b> ${escapeHtml(params.commercialCost.slice(0, 180))}` : null,
    ``,
    `<a href="${leadHref}">Open 1-Week Sequence &amp; Dossier</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramCsvImport(params: {
  inserted: number
  updated: number
  total: number
  verified: number
  flagged: number
  mobiles: number
  replacedAll: boolean
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const lines = [
    `<b>MERCIAN WEALTH · CSV PROSPECT DROP LOADED</b>`,
    `<b>Mode:</b> ${params.replacedAll ? 'Reset to 0 + Fresh Import' : 'Append / Upsert'}`,
    `<b>Imported:</b> ${params.inserted} new · ${params.updated} updated (Total active: ${params.total})`,
    `<b>Audit Split:</b> ${params.verified} Verified · ${params.flagged} Flagged/Skip · ${params.mobiles} Direct WA Mobiles`,
    ``,
    `<a href="${siteUrl}/admin/leads">Open Lead Outreach Ledger</a>`,
  ]
  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramDealMilestone(params: {
  status: string
  businessName: string
  contactName?: string | null
  email?: string | null
  phone?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const badge =
    params.status === 'Won'
      ? 'DEAL WON'
      : params.status === 'Call Booked'
      ? 'CALL BOOKED'
      : params.status === 'Proposal Sent'
      ? 'PROPOSAL SENT'
      : params.status.toUpperCase()

  const lines = [
    `<b>MERCIAN WEALTH · ${escapeHtml(badge)}</b>`,
    `<b>Business:</b> ${escapeHtml(params.businessName)}`,
    params.contactName ? `<b>Contact:</b> ${escapeHtml(params.contactName)}` : null,
    params.email ? `<b>Email:</b> ${escapeHtml(params.email)}` : null,
    params.phone ? `<b>Phone:</b> ${escapeHtml(params.phone)}` : null,
    ``,
    `<a href="${siteUrl}/admin/leads">Open Pipeline</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}
