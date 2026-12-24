import { NextRequest, NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/admin-auth'
import { isGmailOutreachConfigured, sendPlainTextGmail } from '@/lib/gmail-outreach'
import { generatePreviewSlug } from '@/lib/auditor/matrix-6x19'

export const dynamic = 'force-dynamic'

/**
 * Manual 1-Click Approval Queue endpoint for V3 Outreach.
 * Approves a lead for sending (outreach_approved = true) and optionally
 * dispatches Email 1 immediately via mercianwealthgs@gmail.com.
 */
export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  const { id } = await context.params
  let body: any = {}
  try {
    body = await req.json()
  } catch {
    body = {}
  }

  const approved = body.approved !== false
  const sendNow = Boolean(body.sendNow)

  const { data: lead, error: fetchErr } = await auth.db
    .from('leads')
    .select('*')
    .eq('id', id)
    .single()

  if (fetchErr || !lead) {
    return NextResponse.json({ ok: false, error: 'Lead not found' }, { status: 404 })
  }

  const blockedStatuses = new Set(['Lost', 'Won', 'Replied', 'STOP'])
  if (sendNow && (blockedStatuses.has(lead.status) || lead.is_archived)) {
    return NextResponse.json(
      { ok: false, error: `Lead status "${lead.status}" is protected from outreach.` },
      { status: 400 }
    )
  }

  const existingMeta = (lead.scraped_metadata || {}) as Record<string, any>
  const previewSlug =
    lead.preview_slug ||
    existingMeta.preview_slug ||
    generatePreviewSlug(lead.business_name || lead.name || 'wealth-firm', lead.id)

  const nowIso = new Date().toISOString()
  const updatedMeta: Record<string, any> = {
    ...existingMeta,
    outreach_approved: approved,
    outreach_approved_at: approved ? nowIso : null,
    preview_slug: previewSlug,
  }

  let sendResult: { sent: boolean; messageId?: string | null; error?: string } = { sent: false }

  if (approved && sendNow) {
    const gmailState = isGmailOutreachConfigured()
    if (!gmailState.configured) {
      return NextResponse.json(
        { ok: false, error: 'Gmail outreach is not configured in environment.' },
        { status: 500 }
      )
    }

    const toEmail = String(lead.email || '').trim().toLowerCase()
    const seq = existingMeta.email_sequence || {}
    const subject = String(body.subject || seq.day1_subject || '').trim()
    const emailBody = String(body.body || seq.day1_body || '').trim()

    if (!toEmail || !subject || !emailBody) {
      return NextResponse.json(
        { ok: false, error: 'Lead is missing valid email, subject, or V3 body.' },
        { status: 400 }
      )
    }

    try {
      const sent = await sendPlainTextGmail({
        to: toEmail,
        subject,
        text: emailBody,
      })
      sendResult = { sent: true, messageId: sent.messageId || null }
      updatedMeta.last_sent_step = 'day1'
      updatedMeta.day1_sent_at = nowIso
      updatedMeta.gmail_message_id = sent.messageId || null
    } catch (err: any) {
      sendResult = { sent: false, error: err?.message || 'Gmail send failed' }
      return NextResponse.json({ ok: false, error: sendResult.error }, { status: 500 })
    }
  }

  const { data: saved, error: saveErr } = await auth.db
    .from('leads')
    .update({
      outreach_approved: approved,
      preview_slug: previewSlug,
      status: sendResult.sent ? 'Contacted' : lead.status,
      scraped_metadata: updatedMeta,
      updated_at: nowIso,
    })
    .eq('id', id)
    .select('*')
    .single()

  if (saveErr) {
    return NextResponse.json({ ok: false, error: saveErr.message }, { status: 500 })
  }

  return NextResponse.json({
    ok: true,
    lead: saved,
    previewUrl: `https://mercianwealth.com/preview/${previewSlug}`,
    sendResult,
  })
}
