import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { generatePreviewSlug, WEBSITE_TYPE_META, type WebsiteType } from '@/lib/auditor/matrix-6x19'
import { classifyProspectAutoPricing } from '@/lib/auditor/auto-pricing'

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
 * Unified n8n -> Mercian Wealth Admin Dashboard Sync Webhook.
 * Called by MW-02 (6x19 Audit), MW-03 (Outreach Send), and MW-05 (Reply Closer)
 * so every prospect's card in /admin/leads updates in real time.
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

  const prospectId = String(body?.lead_id || body?.prospect_id || body?.id || '').trim()
  if (!prospectId) {
    return NextResponse.json({ ok: false, error: 'Missing prospect_id / lead_id' }, { status: 400 })
  }

  const { data: existing, error: fetchErr } = await supabaseAdmin
    .from('leads')
    .select('*')
    .eq('id', prospectId)
    .single()

  if (fetchErr || !existing) {
    return NextResponse.json({ ok: false, error: 'Prospect not found' }, { status: 404 })
  }

  const nowIso = new Date().toISOString()
  const prevMeta = (existing.scraped_metadata || {}) as Record<string, any>
  const mergedMeta: Record<string, any> = {
    ...prevMeta,
    n8n_last_synced_at: nowIso,
    n8n_last_event: String(body?.event || 'sync'),
  }

  const updateRow: Record<string, any> = {
    updated_at: nowIso,
  }

  // Audit fields (MW-02)
  if (body.website_type && WEBSITE_TYPE_META[body.website_type as WebsiteType]) {
    updateRow.website_type = body.website_type
    mergedMeta.website_type = body.website_type
    mergedMeta.website_type_label = WEBSITE_TYPE_META[body.website_type as WebsiteType].label
  }
  if (body.primary_pain_point_id !== undefined) {
    updateRow.primary_pain_point_id = body.primary_pain_point_id
    mergedMeta.primary_pain_point_id = body.primary_pain_point_id
  }
  if (body.primary_pain_point_label !== undefined) {
    updateRow.primary_pain_point_label = body.primary_pain_point_label
    mergedMeta.primary_pain_point_label = body.primary_pain_point_label
    mergedMeta.friction_title = body.primary_pain_point_label
  }
  if (body.proof_page_url !== undefined) {
    updateRow.proof_page_url = body.proof_page_url
    mergedMeta.proof_page_url = body.proof_page_url
  }
  if (body.proof_evidence !== undefined) {
    updateRow.proof_evidence = body.proof_evidence
    mergedMeta.proof_evidence = body.proof_evidence
    mergedMeta.observable_problem = body.proof_evidence
  }
  if (body.grade) mergedMeta.grade = body.grade
  if (typeof body.is_blocked === 'boolean') mergedMeta.is_blocked = body.is_blocked
  if (typeof body.automation_paused === 'boolean') mergedMeta.automation_paused = body.automation_paused
  if (body.email_sequence && typeof body.email_sequence === 'object') {
    mergedMeta.email_sequence = { ...(prevMeta.email_sequence || {}), ...body.email_sequence }
  }
  if (body.email && typeof body.email === 'string') {
    const cleanEmail = body.email.trim().toLowerCase()
    if (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail) && !/^(noreply|no-reply|donotreply|sentry|example)@/.test(cleanEmail)) {
      const existingIsRole = !existing.email || /^(info|enquiries|contact|hello|admin|office|reception|support)@/i.test(existing.email)
      const incomingIsPersonal = !/^(info|enquiries|contact|hello|admin|office|reception|support)@/i.test(cleanEmail)
      if (!existing.email || (existingIsRole && incomingIsPersonal)) {
        updateRow.email = cleanEmail
        mergedMeta.harvested_email = cleanEmail
      }
    }
  }
  if (body.contact_name && typeof body.contact_name === 'string') {
    const cleanName = body.contact_name.trim()
    const isGeneric = /^(director|owner|team|partner|unknown|n\/a|none|admin)$/i.test(cleanName)
    const existingSameAsBiz = !existing.name || existing.name.trim().toLowerCase() === (existing.business_name || '').trim().toLowerCase()
    if (cleanName.length >= 3 && !isGeneric && existingSameAsBiz) {
      updateRow.name = cleanName
      mergedMeta.harvested_contact_name = cleanName
    }
  }
  if (body.phone && typeof body.phone === 'string') {
    const cleanPhone = body.phone.trim()
    const isUkMobile = /^(?:\+44\s?7|07)\d{3}[\s-]?\d{6}$/.test(cleanPhone.replace(/[()]/g, ''))
    const existingIsUkMobile = existing.phone && /^(?:\+44\s?7|07)\d{3}[\s-]?\d{6}$/.test(String(existing.phone).replace(/[()]/g, ''))
    if (cleanPhone.length >= 8 && (!existing.phone || (isUkMobile && !existingIsUkMobile))) {
      updateRow.phone = cleanPhone
      mergedMeta.phone_type = isUkMobile ? 'uk_mobile' : 'landline_or_intl'
    }
  }
  if (body.whatsapp_url && typeof body.whatsapp_url === 'string') {
    mergedMeta.whatsapp_url = body.whatsapp_url.trim()
  }

  // Outreach send fields (MW-03)
  if (body.step_key) {
    mergedMeta.last_sent_step = body.step_key
    mergedMeta[`${body.step_key}_sent_at`] = nowIso
  }
  if (body.gmail_thread_id) mergedMeta.gmail_thread_id = body.gmail_thread_id
  if (body.gmail_message_id) mergedMeta.gmail_message_id = body.gmail_message_id
  if (body.sender_inbox) mergedMeta.sender_inbox = body.sender_inbox
  if (body.status) updateRow.status = body.status

  // Ensure live AAA preview slug always exists
  const previewSlug =
    existing.preview_slug ||
    prevMeta.preview_slug ||
    generatePreviewSlug(existing.business_name || existing.name || 'wealth-firm', existing.id)
  updateRow.preview_slug = previewSlug
  mergedMeta.preview_slug = previewSlug

  // Auto-price into preset Mercian Wealth commercial tier (£595 Core / £1,495 Growth OS / £4,995 Institutional / £0 Hold)
  const pricing = classifyProspectAutoPricing({
    businessName: existing.business_name || existing.name,
    companySize: mergedMeta.company_size,
    niche: existing.local_business_niche,
    businessType: mergedMeta.business_type,
    websiteType: updateRow.website_type || existing.website_type,
    grade: mergedMeta.grade,
    status: updateRow.status || existing.status,
    primaryPainPointId: updateRow.primary_pain_point_id ?? existing.primary_pain_point_id,
    isDisqualified: mergedMeta.verification_status === 'disqualified_misclassified',
  })
  updateRow.tier = pricing.tier
  mergedMeta.preset_tier = pricing.tier
  mergedMeta.estimated_value_gbp = pricing.setupGbp
  mergedMeta.estimated_mrr_gbp = pricing.mrrGbp

  updateRow.scraped_metadata = mergedMeta

  const { data: saved, error: saveErr } = await supabaseAdmin
    .from('leads')
    .update(updateRow)
    .eq('id', prospectId)
    .select('id, business_name, status, website_type, primary_pain_point_label, preview_slug')
    .single()

  if (saveErr) {
    return NextResponse.json({ ok: false, error: saveErr.message }, { status: 500 })
  }

  // Emit live website notification on verified Grade A/B audit completion
  if (
    String(body?.event || '').includes('audit_complete') &&
    ['A', 'B'].includes(String(mergedMeta.grade || ''))
  ) {
    const { data: admins } = await supabaseAdmin.from('profiles').select('id').eq('role', 'admin')
    if (admins && admins.length > 0) {
      await supabaseAdmin
        .from('user_notifications')
        .insert(
          admins.map((a: { id: string }) => ({
            user_id: a.id,
            title: `6×19 Audit Ready · ${saved.business_name} (Grade ${mergedMeta.grade})`,
            description: `${pricing.tier} (£${pricing.setupGbp}) · ${saved.primary_pain_point_label || 'Verified friction'}`,
            link: `/admin/leads/${saved.id}`,
            is_read: false,
          }))
        )
    }
  }

  return NextResponse.json({
    ok: true,
    prospect: saved,
    previewUrl: `https://mercianwealth.com/preview/${previewSlug}`,
  })
}
