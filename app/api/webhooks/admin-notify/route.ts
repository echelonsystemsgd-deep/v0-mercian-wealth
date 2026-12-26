import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendAdminPushNotification } from '@/lib/web-push'

export const dynamic = 'force-dynamic'

function isAuthorized(req: NextRequest): boolean {
  const authHeader = (req.headers.get('authorization') || '').trim()
  const apiKey = (req.headers.get('x-api-key') || '').trim()
  const secrets = [process.env.LEAD_WEBHOOK_SECRET?.trim(), process.env.CRON_SECRET?.trim()].filter(
    (s): s is string => Boolean(s)
  )
  if (secrets.length === 0) return false
  return secrets.some((s) => authHeader === `Bearer ${s}` || apiKey === s)
}

/**
 * Unified Website Notification Webhook for n8n V3.2 & System Events.
 * Replaces Telegram alerts by writing directly into public.user_notifications
 * for every admin user, instantly triggering the global Shopify-style
 * <AdminLiveNotifier /> toast, Web Audio chime, and OS push on any open admin device.
 */
export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!supabaseAdmin) {
    return NextResponse.json({ ok: false, error: 'Supabase admin unavailable' }, { status: 500 })
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ ok: false, error: 'Invalid JSON' }, { status: 400 })
  }

  const title = String(body?.title || 'Mercian Wealth Alert').trim().slice(0, 140)
  const description = String(body?.description || body?.message || body?.text || '').trim().slice(0, 800)
  const link = String(body?.link || '/admin/live').trim()

  // Find all admin users (role = 'admin')
  const { data: admins, error: adminErr } = await supabaseAdmin
    .from('profiles')
    .select('id')
    .eq('role', 'admin')

  if (adminErr || !admins || admins.length === 0) {
    return NextResponse.json(
      { ok: false, error: adminErr?.message || 'No admin profiles found' },
      { status: 500 }
    )
  }

  const rows = admins.map((a: { id: string }) => ({
    user_id: a.id,
    title,
    description,
    link,
    is_read: false,
  }))

  const { error: insertErr } = await supabaseAdmin.from('user_notifications').insert(rows)
  if (insertErr) {
    return NextResponse.json({ ok: false, error: insertErr.message }, { status: 500 })
  }

  const pushResult = await sendAdminPushNotification({
    title,
    body: description || 'Open Mercian Wealth Admin Dashboard for details.',
    url: link,
    userIds: admins.map((a: { id: string }) => a.id),
  })

  return NextResponse.json({
    ok: true,
    deliveredToAdmins: rows.length,
    push: pushResult,
  })
}
