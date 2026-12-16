import { NextRequest, NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/admin-auth'
import {
  computeOutreachQueuePreview,
  dispatchNextOutreachEmail,
  runInboxReplySync,
} from '@/lib/outreach-dispatcher'
import { verifyGmailConnection } from '@/lib/gmail-outreach'
import { notifyTelegramSystemEvent } from '@/lib/telegram'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

export async function GET() {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  try {
    const preview = await computeOutreachQueuePreview(auth.db)
    return NextResponse.json({ ok: true, ...preview })
  } catch (err: any) {
    console.error('[GET /api/admin/outreach/automation] error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to load automation state' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const allowedPatch: Record<string, any> = {
      updated_at: new Date().toISOString(),
    }

    if (typeof body.is_enabled === 'boolean') allowedPatch.is_enabled = body.is_enabled
    if (typeof body.send_new_day1 === 'boolean') allowedPatch.send_new_day1 = body.send_new_day1
    if (typeof body.send_followups === 'boolean') allowedPatch.send_followups = body.send_followups
    if (typeof body.weekdays_only === 'boolean') allowedPatch.weekdays_only = body.weekdays_only

    if (body.daily_day1_cap !== undefined) {
      allowedPatch.daily_day1_cap = Math.max(0, Math.min(20, Number(body.daily_day1_cap) || 10))
    }
    if (body.daily_total_cap !== undefined) {
      allowedPatch.daily_total_cap = Math.max(1, Math.min(40, Number(body.daily_total_cap) || 25))
    }
    if (body.window_start_hour !== undefined) {
      allowedPatch.window_start_hour = Math.max(0, Math.min(23, Number(body.window_start_hour)))
    }
    if (body.window_end_hour !== undefined) {
      allowedPatch.window_end_hour = Math.max(1, Math.min(24, Number(body.window_end_hour)))
    }
    if (body.min_spacing_minutes !== undefined) {
      allowedPatch.min_spacing_minutes = Math.max(1, Math.min(60, Number(body.min_spacing_minutes) || 4))
    }

    const { error } = await auth.db
      .from('outreach_automation_settings')
      .upsert({ id: 'default', ...allowedPatch }, { onConflict: 'id' })

    if (error) throw error

    if (typeof body.is_enabled === 'boolean') {
      await notifyTelegramSystemEvent({
        title: body.is_enabled ? 'EMAIL AUTOPILOT TURNED ON' : 'EMAIL AUTOPILOT PAUSED',
        details: [
          `Changed by: ${auth.user.email || 'Admin'}`,
          body.is_enabled
            ? 'Safe single-email drip is now active (with 7-layer anti-duplicate & reply guards).'
            : 'Master Kill Switch is OFF — zero automated emails will send until re-enabled.',
        ],
        linkPath: '/admin/leads',
        linkLabel: 'Open Lead Outreach Ledger',
      }).catch(() => {})
    }

    const preview = await computeOutreachQueuePreview(auth.db)
    return NextResponse.json({ ok: true, ...preview })
  } catch (err: any) {
    console.error('[PATCH /api/admin/outreach/automation] error:', err)
    return NextResponse.json({ error: err?.message || 'Failed to save settings' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()
    const action = String(body.action || '')

    if (action === 'test_gmail') {
      const check = await verifyGmailConnection()
      return NextResponse.json(check, { status: check.ok ? 200 : 502 })
    }

    if (action === 'check_replies') {
      const sync = await runInboxReplySync(auth.db)
      const preview = await computeOutreachQueuePreview(auth.db)
      return NextResponse.json({ ...sync, preview }, { status: sync.ok ? 200 : 502 })
    }

    if (action === 'dry_run') {
      const result = await dispatchNextOutreachEmail(auth.db, {
        dryRun: true,
        requireEnabled: false,
        enforceWindow: false,
        enforceSpacing: false,
        triggeredBy: 'admin_dry_run',
      })
      return NextResponse.json(result)
    }

    if (action === 'send_next') {
      const result = await dispatchNextOutreachEmail(auth.db, {
        dryRun: false,
        requireEnabled: false,
        enforceWindow: Boolean(body.enforceWindow ?? false),
        enforceSpacing: Boolean(body.enforceSpacing ?? false),
        triggeredBy: `admin_dashboard (${auth.user.email || 'admin'})`,
      })
      const preview = await computeOutreachQueuePreview(auth.db)
      return NextResponse.json({ ...result, preview }, { status: result.ok ? 200 : 502 })
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
  } catch (err: any) {
    console.error('[POST /api/admin/outreach/automation] error:', err)
    return NextResponse.json({ error: err?.message || 'Automation action failed' }, { status: 500 })
  }
}
