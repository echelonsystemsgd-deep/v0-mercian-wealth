import { NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireAdminSession } from '@/lib/admin-auth'

export const dynamic = 'force-dynamic'

/**
 * Server-verified Admin Notifications feed (bypasses client RLS quirks on mobile Safari/Chrome).
 */
export async function GET() {
  const auth = await requireAdminSession()
  if ('error' in auth) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!supabaseAdmin) {
    return NextResponse.json({ ok: false, notifications: [] })
  }

  const { data, error } = await supabaseAdmin
    .from('user_notifications')
    .select('id, title, description, link, is_read, created_at')
    .eq('user_id', auth.user.id)
    .order('created_at', { ascending: false })
    .limit(8)

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true, notifications: data || [] })
}
