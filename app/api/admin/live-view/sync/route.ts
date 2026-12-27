import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { isAuthorizedAdminEmail } from '@/lib/admin-auth'
import { getLiveViewSnapshot } from '@/lib/live-view-data'

export const dynamic = 'force-dynamic'
export const revalidate = 0

/**
 * GET /api/admin/live-view/sync
 * Server-verified real-time snapshot for MERCIAN WEALTH | Live View.
 * Bypasses client-side Supabase Realtime RLS quirks so desktop, TV, and iPhone
 * Home Screen Live View update automatically every 8 seconds with zero refresh.
 */
export async function GET() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) {
    return NextResponse.json({ ok: false, error: 'Forbidden' }, { status: 403 })
  }

  const data = await getLiveViewSnapshot(db)
  return NextResponse.json(
    { ok: true, data },
    { headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' } }
  )
}
