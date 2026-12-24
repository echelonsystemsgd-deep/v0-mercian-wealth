import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { generatePreviewSlug } from '@/lib/auditor/matrix-6x19'
import { notifyTelegramSystemEvent } from '@/lib/telegram'

export const dynamic = 'force-dynamic'

function authorizeWebhook(req: NextRequest): boolean {
  const authHeader = (req.headers.get('authorization') || '').trim()
  const apiKeyHeader = (req.headers.get('x-api-key') || '').trim()
  const validSecrets = [process.env.LEAD_WEBHOOK_SECRET?.trim(), process.env.CRON_SECRET?.trim()].filter(
    (s): s is string => Boolean(s)
  )
  if (validSecrets.length === 0) return false
  return validSecrets.some((s) => authHeader === `Bearer ${s}` || apiKeyHeader === s)
}

/**
 * n8n Gmail Reply Watcher Webhook (MW-03).
 * Immediately pauses outreach sequence for any prospect who replies, updates CRM
 * status to Replied, ensures a live AAA preview_slug exists, and pings Telegram.
 */
export async function POST(req: NextRequest) {
  if (!authorizeWebhook(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!supabaseAdmin) {
    return NextResponse.json({ ok: false, error: 'Supabase admin unavailable' }, { status: 500 })
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON body' }, { status: 400 })
  }

  const rawSender = String(body?.senderEmail || body?.from || '').trim().toLowerCase()
  const emailMatch = rawSender.match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/i)
  const senderEmail = emailMatch ? emailMatch[0].toLowerCase() : null
  const subject = String(body?.subject || '').trim()
  const snippet = String(body?.snippet || body?.body || '').trim().slice(0, 400)

  if (!senderEmail) {
    return NextResponse.json({ ok: false, error: 'Missing valid senderEmail' }, { status: 400 })
  }

  const senderDomain = senderEmail.split('@')[1] || ''
  const isFreeProvider = /^(gmail\.com|outlook\.com|hotmail\.co\.uk|hotmail\.com|yahoo\.co\.uk|yahoo\.com|icloud\.com|btinternet\.com)$/i.test(
    senderDomain
  )

  // Match by exact email first, then corporate domain
  let lead: any = null
  const { data: exactLead } = await supabaseAdmin
    .from('leads')
    .select('*')
    .eq('is_archived', false)
    .ilike('email', senderEmail)
    .limit(1)
    .maybeSingle()

  lead = exactLead
  if (!lead && senderDomain && !isFreeProvider) {
    const { data: domainLead } = await supabaseAdmin
      .from('leads')
      .select('*')
      .eq('is_archived', false)
      .ilike('website', `%${senderDomain}%`)
      .limit(1)
      .maybeSingle()
    lead = domainLead
  }

  if (!lead) {
    return NextResponse.json({
      ok: true,
      matched: false,
      senderEmail,
      message: 'Sender not found in active CRM leads',
    })
  }

  const nowIso = new Date().toISOString()
  const existingMeta = (lead.scraped_metadata || {}) as Record<string, any>
  const previewSlug =
    lead.preview_slug ||
    existingMeta.preview_slug ||
    generatePreviewSlug(lead.business_name || lead.name || 'wealth-firm', lead.id)
  const previewUrl = `https://mercianwealth.com/preview/${previewSlug}`

  const updatedMeta = {
    ...existingMeta,
    automation_paused: true,
    reply_received_at: nowIso,
    reply_from: senderEmail,
    reply_subject: subject,
    reply_snippet: snippet,
    preview_slug: previewSlug,
  }

  await supabaseAdmin
    .from('leads')
    .update({
      status: 'Replied',
      preview_slug: previewSlug,
      scraped_metadata: updatedMeta,
      updated_at: nowIso,
    })
    .eq('id', lead.id)

  const businessName = lead.business_name || lead.name || senderEmail
  const painPointLabel =
    lead.primary_pain_point_label || existingMeta.primary_pain_point_label || 'Verified Mobile Friction'
  const websiteType = lead.website_type || existingMeta.website_type || 'enquiry_quote'

  await notifyTelegramSystemEvent({
    title: `HOT PROSPECT REPLY — ${businessName}`,
    details: [
      `From: ${senderEmail}`,
      subject ? `Subject: ${subject}` : null,
      snippet ? `Reply: "${snippet}"` : null,
      `Type: ${websiteType} | Pain Point: ${painPointLabel}`,
      `Sequence auto-paused in CRM.`,
      `Live AAA Preview: ${previewUrl}`,
    ],
    linkPath: `/preview/${previewSlug}`,
    linkLabel: `Open Live AAA Preview for ${businessName}`,
  }).catch((err) => console.error('[reply-detected] Telegram alert failed:', err))

  return NextResponse.json({
    ok: true,
    matched: true,
    leadId: lead.id,
    businessName,
    previewUrl,
    paused: true,
  })
}
