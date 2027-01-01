import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { runAndPersistLeadAudit } from '@/lib/auditor/persist-audit'
import { notifyTelegramAuditComplete, notifyTelegramInboundLead } from '@/lib/telegram'
import { sendAdminPushNotification } from '@/lib/web-push'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

interface IncomingWebhookLead {
  business_name?: string
  company?: string
  name?: string
  contact_name?: string
  email?: string
  phone?: string
  website?: string
  niche?: string
  business_type?: string
  country?: string
  company_size?: string
  source?: string
  notes?: string
  auto_audit?: boolean
}

function authorizeWebhook(req: NextRequest): boolean {
  const authHeader = (req.headers.get('authorization') || '').trim()
  const apiKeyHeader = (req.headers.get('x-api-key') || '').trim()
  const webhookSecret = process.env.LEAD_WEBHOOK_SECRET?.trim()
  const cronSecret = process.env.CRON_SECRET?.trim()

  const validSecrets = [webhookSecret, cronSecret].filter((s): s is string => Boolean(s))
  if (validSecrets.length === 0) return false

  return validSecrets.some(
    (secret) => authHeader === `Bearer ${secret}` || apiKeyHeader === secret
  )
}

function isPlausibleEmail(raw?: string | null): boolean {
  const v = String(raw || '').trim().toLowerCase()
  if (!v) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)
}

/**
 * Authenticated Inbound Automation Webhook (n8n / Make / Zapier / AI Scrapers).
 * Follows the 4-Node Workflow Architecture:
 *   1. Trigger (POST /api/webhooks/leads)
 *   2. Logic Node 1 (Auth Pass + Real Email / Spam Guard)
 *   3. Logic Node 2 (Deduplication against Supabase leads)
 *   4. App Node + Bounded Audit Node (Save -> Optional Forensic Auto-Audit -> Telegram Alert)
 *   5. Fixed-Shape JSON Response (201 Created / 400 / 401 / 500)
 */
export async function POST(req: NextRequest) {
  if (!authorizeWebhook(req)) {
    return NextResponse.json(
      { ok: false, error: 'Unauthorized — supply Authorization: Bearer <CRON_SECRET or LEAD_WEBHOOK_SECRET>' },
      { status: 401 }
    )
  }

  if (!supabaseAdmin) {
    return NextResponse.json({ ok: false, error: 'Supabase admin client unavailable' }, { status: 500 })
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON request body' }, { status: 400 })
  }

  const rawList: IncomingWebhookLead[] = Array.isArray(body?.leads)
    ? body.leads
    : Array.isArray(body)
    ? body
    : [body]

  if (rawList.length === 0 || rawList.length > 25) {
    return NextResponse.json(
      { ok: false, error: 'Provide between 1 and 25 leads per webhook request' },
      { status: 400 }
    )
  }

  const results: Array<{
    status: 'created' | 'duplicate_skipped' | 'invalid_skipped' | 'error'
    leadId?: string
    businessName: string
    email: string | null
    grade?: string | null
    reason?: string
  }> = []

  const shouldAuditImmediately = body?.auto_audit !== false && rawList.length <= 3

  for (const item of rawList) {
    const businessName = String(item.business_name || item.company || item.name || '').trim()
    const contactName = String(item.name || item.contact_name || businessName || 'Director').trim()
    const email = isPlausibleEmail(item.email) ? String(item.email).trim().toLowerCase() : null
    const phone = item.phone ? String(item.phone).trim() : null
    const website = item.website ? String(item.website).trim() : null

    // Logic Node 1: Real contactability gate (reject empty spam payloads)
    if (!businessName || (!email && !phone && !website)) {
      results.push({
        status: 'invalid_skipped',
        businessName: businessName || 'Unknown',
        email,
        reason: 'Missing business_name or valid email/phone/website',
      })
      continue
    }

    try {
      // Logic Node 2: Deduplicate by email or exact business_name
      let existing: any = null
      if (email) {
        const { data } = await supabaseAdmin
          .from('leads')
          .select('id, business_name')
          .eq('is_archived', false)
          .ilike('email', email)
          .limit(1)
          .maybeSingle()
        existing = data
      }
      if (!existing && website) {
        const { data } = await supabaseAdmin
          .from('leads')
          .select('id, business_name')
          .eq('is_archived', false)
          .ilike('website', `%${website.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/.*$/, '')}%`)
          .limit(1)
          .maybeSingle()
        existing = data
      }

      if (existing) {
        results.push({
          status: 'duplicate_skipped',
          leadId: existing.id,
          businessName,
          email,
          reason: `Already exists in CRM (${existing.business_name})`,
        })
        continue
      }

      // App Node: Insert lead cleanly into Supabase
      const { data: inserted, error: insertErr } = await supabaseAdmin
        .from('leads')
        .insert({
          business_name: businessName,
          name: contactName,
          email,
          phone,
          website,
          status: 'New',
          source: String(item.source || 'automation_webhook').trim(),
          local_business_niche: item.business_type || item.niche || null,
          notes: item.notes || 'Ingested via authenticated automation webhook.',
          scraped_metadata: {
            niche: item.niche || null,
            business_type: item.business_type || null,
            country: item.country || 'United Kingdom',
            company_size: item.company_size || null,
            ingested_via: 'webhook',
          },
        })
        .select('*')
        .single()

      if (insertErr || !inserted) {
        throw new Error(insertErr?.message || 'Insert failed')
      }

      // Bounded Forensic Audit Node (runs immediately for small batches; larger batches picked up by 5m cron)
      let grade: string | null = null
      if (shouldAuditImmediately && website && item.auto_audit !== false) {
        try {
          const { result } = await runAndPersistLeadAudit(supabaseAdmin, inserted)
          grade = result.grade
          await notifyTelegramAuditComplete({
            id: inserted.id,
            businessName,
            website: result.evidence.finalUrl || website,
            grade: result.grade,
            observableProblem: result.observableProblem,
            commercialCost: result.commercialCost,
          }).catch(() => {})
        } catch {
          await notifyTelegramInboundLead({
            source: String(item.source || 'automation_webhook'),
            name: contactName,
            businessName,
            email,
            phone,
            website,
          }).catch(() => {})
        }
      } else {
        await notifyTelegramInboundLead({
          source: String(item.source || 'automation_webhook'),
          name: contactName,
          businessName,
          email,
          phone,
          website,
        }).catch(() => {})
      }

      results.push({
        status: 'created',
        leadId: inserted.id,
        businessName,
        email,
        grade,
      })
    } catch (err: any) {
      results.push({
        status: 'error',
        businessName,
        email,
        reason: err?.message || 'Unexpected error',
      })
    }
  }

  const createdItems = results.filter((r) => r.status === 'created')
  const createdCount = createdItems.length
  const duplicateCount = results.filter((r) => r.status === 'duplicate_skipped').length
  const invalidCount = results.filter((r) => r.status === 'invalid_skipped').length

  // Automatically notify all admin devices (mobile push + Live View chime/toast) whenever new prospects are ingested
  if (createdCount > 0) {
    try {
      const { data: admins } = await supabaseAdmin
        .from('profiles')
        .select('id')
        .eq('role', 'admin')

      if (admins && admins.length > 0) {
        const firstBiz = createdItems[0]?.businessName || 'New Wealth Prospect'
        const title =
          createdCount === 1
            ? `New Prospect: ${firstBiz}`
            : `${createdCount} New Prospects Added`
        const description =
          createdCount === 1
            ? `${firstBiz} added to Mercian Wealth CRM${createdItems[0]?.grade ? ` (Grade ${createdItems[0].grade})` : ''}.`
            : `${firstBiz} + ${createdCount - 1} more added via automation and queued for audit.`

        await supabaseAdmin.from('user_notifications').insert(
          admins.map((a: { id: string }) => ({
            user_id: a.id,
            title,
            description,
            link: '/admin/live',
            is_read: false,
          }))
        )

        await sendAdminPushNotification({
          title,
          body: description,
          url: '/admin/live',
          userIds: admins.map((a: { id: string }) => a.id),
        }).catch(() => {})
      }
    } catch {
      // Non-blocking: never fail lead ingestion if push notification fails
    }
  }

  return NextResponse.json(
    {
      ok: true,
      summary: {
        received: rawList.length,
        created: createdCount,
        duplicatesSkipped: duplicateCount,
        invalidSkipped: invalidCount,
        queuedForCronAudit: !shouldAuditImmediately && createdCount > 0,
      },
      results,
    },
    { status: createdCount > 0 ? 201 : 200 }
  )
}
