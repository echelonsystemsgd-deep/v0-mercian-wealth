import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireAdminSession } from '@/lib/admin-auth'
import { sendDailyOutreachDigest } from '@/lib/cadence-digest'

export const dynamic = 'force-dynamic'

async function authorizeCronOrAdmin(req: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim()
  const authHeader = req.headers.get('authorization')
  const isVercelCron = req.headers.get('x-vercel-cron') === '1' || Boolean(req.headers.get('x-vercel-cron'))

  if (cronSecret && authHeader === `Bearer ${cronSecret}`) return true
  if (isVercelCron) return true

  const adminAuth = await requireAdminSession()
  return !('error' in adminAuth)
}

export async function GET(req: NextRequest) {
  const allowed = await authorizeCronOrAdmin(req)
  if (!allowed) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  if (!supabaseAdmin) {
    return NextResponse.json({ error: 'Supabase admin client unavailable' }, { status: 500 })
  }

  try {
    const force = req.nextUrl.searchParams.get('force') === '1'
    const result = await sendDailyOutreachDigest(supabaseAdmin, {
      force,
      triggeredBy: req.headers.get('x-vercel-cron') ? 'vercel_cron' : 'manual_or_secret',
    })
    return NextResponse.json(result)
  } catch (err: any) {
    console.error('[Cron/CadenceDigest] error:', err)
    return NextResponse.json({ error: err?.message || 'Digest failed' }, { status: 500 })
  }
}
