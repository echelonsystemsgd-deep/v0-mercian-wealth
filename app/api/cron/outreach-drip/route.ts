import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireAdminSession } from '@/lib/admin-auth'
import { dispatchNextOutreachEmail, runInboxReplySync } from '@/lib/outreach-dispatcher'

export const dynamic = 'force-dynamic'
export const maxDuration = 60

async function authorizeDrip(req: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim()
  const authHeader = req.headers.get('authorization')
  const isVercelCron = req.headers.get('x-vercel-cron') === '1' || Boolean(req.headers.get('x-vercel-cron'))

  if (cronSecret && authHeader === `Bearer ${cronSecret}`) return true
  if (isVercelCron) return true

  const adminAuth = await requireAdminSession()
  return !('error' in adminAuth)
}

async function handleDrip(req: NextRequest) {
  const allowed = await authorizeDrip(req)
  if (!allowed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!supabaseAdmin) {
    return NextResponse.json({ error: 'Supabase admin client unavailable' }, { status: 500 })
  }

  try {
    // 1. Always scan inbox for any new replies first (non-blocking if IMAP unconfigured)
    const replyScan = await runInboxReplySync(supabaseAdmin).catch(() => ({
      ok: false,
      checked: 0,
      repliesFound: [],
      bouncesFound: [],
    }))

    // 2. Dispatch AT MOST 1 safe email per tick (respecting Master Kill Switch, UK weekday window, 4m spacing, and daily caps)
    const dispatch = await dispatchNextOutreachEmail(supabaseAdmin, {
      dryRun: false,
      requireEnabled: true,
      enforceWindow: true,
      enforceSpacing: true,
      triggeredBy: 'cron_drip',
    })

    return NextResponse.json({
      ok: dispatch.ok,
      action: dispatch.action,
      message: dispatch.message || dispatch.error || 'Drip tick complete',
      repliesDetected: replyScan.repliesFound?.length || 0,
      bouncesDetected: replyScan.bouncesFound?.length || 0,
    })
  } catch (err: any) {
    console.error('[Cron/OutreachDrip] failed:', err)
    return NextResponse.json({ error: err?.message || 'Outreach drip failed' }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  return handleDrip(req)
}

export async function POST(req: NextRequest) {
  return handleDrip(req)
}
