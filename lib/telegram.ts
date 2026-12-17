const TELEGRAM_API_BASE = 'https://api.telegram.org'

function escapeHtml(value?: string | number | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export interface TelegramInlineButton {
  text: string
  url: string
}

export interface TelegramSendOptions {
  inlineButtons?: TelegramInlineButton[][]
}

export interface TelegramSendResult {
  ok: boolean
  skipped?: boolean
  error?: string
  messageId?: number
}

export function isTelegramConfigured(): {
  configured: boolean
  hasBotToken: boolean
  hasChatId: boolean
} {
  const hasBotToken = Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim())
  const hasChatId = Boolean(process.env.TELEGRAM_CHAT_ID?.trim())
  return {
    configured: hasBotToken && hasChatId,
    hasBotToken,
    hasChatId,
  }
}

export async function sendTelegramMessage(
  htmlText: string,
  options?: TelegramSendOptions
): Promise<TelegramSendResult> {
  const botToken = process.env.TELEGRAM_BOT_TOKEN?.trim()
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim()

  if (!botToken || !chatId) {
    console.warn('[Telegram] TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID missing — alert skipped.')
    return {
      ok: false,
      skipped: true,
      error: 'Missing TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID in Vercel Environment Variables',
    }
  }

  const validRows = (options?.inlineButtons || [])
    .map((row) =>
      row.filter(
        (btn) =>
          Boolean(btn?.text?.trim()) &&
          /^https?:\/\//i.test(String(btn?.url || '').trim()) &&
          String(btn.url).length <= 1800
      )
    )
    .filter((row) => row.length > 0)

  const postToTelegram = async (includeButtons: boolean): Promise<TelegramSendResult> => {
    const payload: Record<string, any> = {
      chat_id: chatId,
      text: htmlText,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    }
    if (includeButtons && validRows.length > 0) {
      payload.reply_markup = { inline_keyboard: validRows }
    }

    const res = await fetch(`${TELEGRAM_API_BASE}/bot${botToken}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(6000),
    })

    const data = await res.json().catch(() => ({}))
    if (!res.ok || !data?.ok) {
      const errMsg = data?.description || `HTTP ${res.status}`
      return { ok: false, error: errMsg }
    }

    return { ok: true, messageId: data?.result?.message_id }
  }

  try {
    const firstTry = await postToTelegram(true)
    if (firstTry.ok) return firstTry

    // Resilience fallback: if Telegram ever rejects inline_keyboard markup, still deliver the alert cleanly
    if (validRows.length > 0) {
      console.warn('[Telegram] Retrying without inline_keyboard after error:', firstTry.error)
      const fallback = await postToTelegram(false)
      if (fallback.ok) return fallback
    }

    console.error('[Telegram] sendMessage failed:', firstTry.error)
    return firstTry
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
  eventType: 'booked' | 'amended' | 'completed' | 'no_show' | 'canceled' | 'deleted'
  name?: string | null
  businessName?: string | null
  email?: string | null
  phone?: string | null
  scheduledAt?: string | null
  notes?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const headerMap: Record<typeof params.eventType, string> = {
    booked: 'MERCIAN WEALTH · STRATEGY CALL BOOKED',
    amended: 'MERCIAN WEALTH · BOOKING AMENDED',
    completed: 'MERCIAN WEALTH · CALL COMPLETED',
    no_show: 'MERCIAN WEALTH · CALL NO-SHOW',
    canceled: 'MERCIAN WEALTH · STRATEGY CALL CANCELED',
    deleted: 'MERCIAN WEALTH · BOOKING DELETED',
  }

  const lines = [
    `<b>${headerMap[params.eventType]}</b>`,
    params.businessName && params.businessName !== 'N/A'
      ? `<b>Business:</b> ${escapeHtml(params.businessName)}`
      : null,
    params.name ? `<b>Name:</b> ${escapeHtml(params.name)}` : null,
    params.email ? `<b>Email:</b> ${escapeHtml(params.email)}` : null,
    params.phone ? `<b>Phone:</b> ${escapeHtml(params.phone)}` : null,
    params.scheduledAt ? `<b>Time:</b> ${escapeHtml(params.scheduledAt)}` : null,
    params.notes ? `<b>Notes:</b> ${escapeHtml(params.notes.slice(0, 220))}` : null,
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

export async function notifyTelegramAuditComplete(params: {
  id?: string | null
  businessName: string
  website?: string | null
  grade?: string | null
  observableProblem?: string | null
  commercialCost?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const leadHref = params.id ? `${siteUrl}/admin/leads/${params.id}` : `${siteUrl}/admin/leads`
  const lines = [
    `<b>LIVE SITE AUDIT COMPLETE · GRADE ${escapeHtml(params.grade || 'B')}</b>`,
    `<b>Business:</b> ${escapeHtml(params.businessName)}`,
    params.website ? `<b>Site:</b> ${escapeHtml(params.website)}` : null,
    params.observableProblem ? `<b>Verified Issue:</b> ${escapeHtml(params.observableProblem.slice(0, 240))}` : null,
    params.commercialCost ? `<b>Cost:</b> ${escapeHtml(params.commercialCost.slice(0, 180))}` : null,
    ``,
    `<a href="${leadHref}">Open Audited Sequences</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramBatchAuditSummary(params: {
  auditedCount: number
  totalCount: number
  source: string
  highlights?: Array<{ businessName: string; grade?: string | null; shortIssue?: string | null }>
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const highlightLines = (params.highlights || []).slice(0, 10).map((h, i) => {
    const issue = h.shortIssue ? ` · ${escapeHtml(h.shortIssue.slice(0, 80))}` : ''
    return `${i + 1}. <b>[${escapeHtml(h.grade || 'B')}] ${escapeHtml(h.businessName)}</b>${issue}`
  })

  const lines = [
    `<b>MERCIAN WEALTH · AUTO-AUDIT COMPLETE</b>`,
    `<b>Source:</b> ${escapeHtml(params.source)}`,
    `<b>Audited:</b> ${params.auditedCount}/${params.totalCount} live websites + 1-week sequences ready`,
    highlightLines.length > 0 ? `` : null,
    ...highlightLines,
    ``,
    `<a href="${siteUrl}/admin/leads">Open Lead Outreach Ledger</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramDealMilestone(params: {
  status: string
  previousStatus?: string | null
  businessName: string
  contactName?: string | null
  email?: string | null
  phone?: string | null
  notes?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const badgeMap: Record<string, string> = {
    Won: 'DEAL WON',
    'Call Booked': 'CALL BOOKED',
    'Proposal Sent': 'PROPOSAL SENT',
    Contacted: 'LEAD CONTACTED',
    Lost: 'LEAD MARKED LOST',
    STOP: 'OPT-OUT / STOP',
    Deleted: 'LEAD DELETED',
  }
  const badge = badgeMap[params.status] || `LEAD STATUS · ${params.status.toUpperCase()}`

  const lines = [
    `<b>MERCIAN WEALTH · ${escapeHtml(badge)}</b>`,
    `<b>Business:</b> ${escapeHtml(params.businessName)}`,
    params.previousStatus
      ? `<b>Transition:</b> ${escapeHtml(params.previousStatus)} -> ${escapeHtml(params.status)}`
      : null,
    params.contactName ? `<b>Contact:</b> ${escapeHtml(params.contactName)}` : null,
    params.email ? `<b>Email:</b> ${escapeHtml(params.email)}` : null,
    params.phone ? `<b>Phone:</b> ${escapeHtml(params.phone)}` : null,
    params.notes ? `<b>Note:</b> ${escapeHtml(params.notes.slice(0, 180))}` : null,
    ``,
    `<a href="${siteUrl}/admin/leads">Open Pipeline</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramQuoteEvent(params: {
  eventType: 'created' | 'accepted'
  quoteNumber?: string | null
  clientName?: string | null
  clientBusiness?: string | null
  clientEmail?: string | null
  totalAmount?: number | null
  monthlyAmount?: number | null
  depositAmount?: number | null
  invoiceNumber?: string | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const header =
    params.eventType === 'accepted'
      ? 'MERCIAN WEALTH · PROPOSAL ACCEPTED BY CLIENT'
      : 'MERCIAN WEALTH · NEW QUOTE CREATED'

  const lines = [
    `<b>${header}</b>`,
    params.quoteNumber ? `<b>Quote:</b> ${escapeHtml(params.quoteNumber)}` : null,
    params.clientBusiness ? `<b>Business:</b> ${escapeHtml(params.clientBusiness)}` : null,
    params.clientName ? `<b>Client:</b> ${escapeHtml(params.clientName)}` : null,
    params.clientEmail ? `<b>Email:</b> ${escapeHtml(params.clientEmail)}` : null,
    params.totalAmount !== undefined && params.totalAmount !== null
      ? `<b>One-Time Total:</b> £${Number(params.totalAmount).toLocaleString('en-GB')}`
      : null,
    params.monthlyAmount && Number(params.monthlyAmount) > 0
      ? `<b>Monthly Retainer:</b> £${Number(params.monthlyAmount).toLocaleString('en-GB')}/mo`
      : null,
    params.depositAmount !== undefined && params.depositAmount !== null
      ? `<b>Deposit:</b> £${Number(params.depositAmount).toLocaleString('en-GB')}`
      : null,
    params.invoiceNumber ? `<b>Auto Invoice Issued:</b> ${escapeHtml(params.invoiceNumber)}` : null,
    ``,
    `<a href="${siteUrl}/admin/quotes">Open Quotes &amp; Proposals</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramInvoiceEvent(params: {
  eventType: 'issued' | 'paid' | 'updated'
  invoiceNumber?: string | null
  clientName?: string | null
  clientBusiness?: string | null
  status?: string | null
  totalAmount?: number | null
  balanceDue?: number | null
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const header =
    params.eventType === 'paid'
      ? 'MERCIAN WEALTH · INVOICE PAID'
      : params.eventType === 'issued'
      ? 'MERCIAN WEALTH · INVOICE ISSUED'
      : `MERCIAN WEALTH · INVOICE ${(params.status || 'UPDATED').toUpperCase()}`

  const lines = [
    `<b>${escapeHtml(header)}</b>`,
    params.invoiceNumber ? `<b>Invoice:</b> ${escapeHtml(params.invoiceNumber)}` : null,
    params.clientBusiness ? `<b>Business:</b> ${escapeHtml(params.clientBusiness)}` : null,
    params.clientName ? `<b>Client:</b> ${escapeHtml(params.clientName)}` : null,
    params.totalAmount !== undefined && params.totalAmount !== null
      ? `<b>Total:</b> £${Number(params.totalAmount).toLocaleString('en-GB')}`
      : null,
    params.balanceDue !== undefined && params.balanceDue !== null
      ? `<b>Balance Due:</b> £${Number(params.balanceDue).toLocaleString('en-GB')}`
      : null,
    ``,
    `<a href="${siteUrl}/admin/invoices">Open Invoices</a>`,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'))
}

export async function notifyTelegramSystemEvent(params: {
  title: string
  details: Array<string | null | undefined>
  linkPath?: string
  linkLabel?: string
  inlineButtons?: TelegramInlineButton[][]
}) {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const lines = [
    `<b>MERCIAN WEALTH · ${escapeHtml(params.title)}</b>`,
    ...params.details.filter(Boolean).map((d) => escapeHtml(d)),
    params.linkPath ? `` : null,
    params.linkPath
      ? `<a href="${siteUrl}${params.linkPath}">${escapeHtml(params.linkLabel || 'Open Admin Dashboard')}</a>`
      : null,
  ].filter((v) => v !== null)

  return sendTelegramMessage(lines.join('\n'), {
    inlineButtons: params.inlineButtons,
  })
}
