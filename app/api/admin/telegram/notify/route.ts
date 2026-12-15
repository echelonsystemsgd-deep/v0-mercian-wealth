import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/admin-auth'
import {
  isTelegramConfigured,
  notifyTelegramBatchAuditSummary,
  notifyTelegramBooking,
  notifyTelegramDealMilestone,
  notifyTelegramQualifiedProspect,
  notifyTelegramSystemEvent,
  sendTelegramMessage,
} from '@/lib/telegram'

export const dynamic = 'force-dynamic'

export async function GET() {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  const status = isTelegramConfigured()
  return NextResponse.json({
    ok: true,
    ...status,
  })
}

export async function POST(req: Request) {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()

    if (body.action === 'test') {
      const result = await sendTelegramMessage(
        `<b>MERCIAN WEALTH · TELEGRAM CONNECTED</b>\nAdmin notification channel verified live by ${auth.user.email || 'Admin'}.`
      )
      if (!result.ok) {
        return NextResponse.json({ error: result.error || 'Telegram send failed' }, { status: 502 })
      }
      return NextResponse.json({ success: true, messageId: result.messageId })
    }

    if (body.action === 'new_lead') {
      const result = await notifyTelegramQualifiedProspect({
        id: body.id || null,
        businessName: String(body.business_name || body.name || 'New Prospect'),
        contactName: body.name || null,
        email: body.email || null,
        phone: body.phone || null,
        website: body.website || null,
        niche: body.niche || 'Wealth & Finance',
        grade: body.grade || 'B',
        isMobile: Boolean(body.is_mobile),
        observableProblem: body.observable_problem || null,
        commercialCost: body.commercial_cost || null,
      })
      return NextResponse.json({ success: result.ok, skipped: result.skipped, error: result.error })
    }

    if (body.action === 'milestone' || body.action === 'lead_status' || body.action === 'lead_deleted') {
      const result = await notifyTelegramDealMilestone({
        status: body.action === 'lead_deleted' ? 'Deleted' : String(body.status || 'Update'),
        previousStatus: body.previous_status || null,
        businessName: String(body.business_name || 'Prospect'),
        contactName: body.contact_name || null,
        email: body.email || null,
        phone: body.phone || null,
        notes: body.notes || null,
      })
      return NextResponse.json({ success: result.ok, skipped: result.skipped, error: result.error })
    }

    if (body.action === 'booking_event') {
      const allowed = ['booked', 'amended', 'completed', 'no_show', 'canceled', 'deleted'] as const
      const rawType = String(body.event_type || 'booked')
      const eventType = (allowed.includes(rawType as any) ? rawType : 'booked') as (typeof allowed)[number]
      const result = await notifyTelegramBooking({
        eventType,
        name: body.name || null,
        businessName: body.business_name || null,
        email: body.email || null,
        phone: body.phone || null,
        scheduledAt: body.scheduled_at || null,
        notes: body.notes || null,
      })
      return NextResponse.json({ success: result.ok, skipped: result.skipped, error: result.error })
    }

    if (body.action === 'batch_audit_summary') {
      const result = await notifyTelegramBatchAuditSummary({
        auditedCount: Number(body.audited_count || 0),
        totalCount: Number(body.total_count || 0),
        source: String(body.source || 'Admin Auto-Audit'),
        highlights: Array.isArray(body.highlights) ? body.highlights : [],
      })
      return NextResponse.json({ success: result.ok, skipped: result.skipped, error: result.error })
    }

    if (body.action === 'system_event') {
      const result = await notifyTelegramSystemEvent({
        title: String(body.title || 'ADMIN UPDATE'),
        details: Array.isArray(body.details) ? body.details : [],
        linkPath: body.link_path || '/admin',
        linkLabel: body.link_label || 'Open Admin Dashboard',
      })
      return NextResponse.json({ success: result.ok, skipped: result.skipped, error: result.error })
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Telegram dispatch failed' }, { status: 500 })
  }
}
