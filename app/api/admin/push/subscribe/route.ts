import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { getVapidConfig } from '@/lib/web-push'

export const dynamic = 'force-dynamic'

async function getAuthenticatedAdmin() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle()

  const emailLower = (user.email || '').toLowerCase()
  const isAdmin =
    profile?.role === 'admin' ||
    emailLower === 'mercianwealthgs@gmail.com' ||
    emailLower === 'deepgurtej28@gmail.com' ||
    emailLower === 'gslegacywealth@gmail.com' ||
    emailLower.endsWith('@mercianwealth.com')

  return isAdmin ? user : null
}

/**
 * GET /api/admin/push/subscribe
 * Returns the VAPID public key and current admin's subscribed device count.
 */
export async function GET() {
  const user = await getAuthenticatedAdmin()
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  const vapid = await getVapidConfig()
  if (!vapid) {
    return NextResponse.json({ ok: false, error: 'Push config unavailable' }, { status: 500 })
  }

  let subscribedCount = 0
  if (supabaseAdmin) {
    const { count } = await supabaseAdmin
      .from('admin_push_subscriptions')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
    subscribedCount = count ?? 0
  }

  return NextResponse.json({
    ok: true,
    publicKey: vapid.publicKey,
    subscribedCount,
  })
}

/**
 * POST /api/admin/push/subscribe
 * Saves or updates a browser/phone Web Push subscription for the signed-in admin.
 */
export async function POST(req: NextRequest) {
  const user = await getAuthenticatedAdmin()
  if (!user) {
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

  const endpoint = String(body?.endpoint || '').trim()
  const p256dh = String(body?.keys?.p256dh || '').trim()
  const auth = String(body?.keys?.auth || '').trim()

  if (!endpoint || !p256dh || !auth) {
    return NextResponse.json(
      { ok: false, error: 'Missing subscription endpoint or encryption keys' },
      { status: 400 }
    )
  }

  const userAgent = (req.headers.get('user-agent') || '').slice(0, 300)
  const deviceLabel = /iphone|ipad/i.test(userAgent)
    ? 'iPhone / iPad PWA'
    : /android/i.test(userAgent)
    ? 'Android Phone'
    : /mac/i.test(userAgent)
    ? 'Mac Desktop'
    : /windows/i.test(userAgent)
    ? 'Windows Desktop'
    : 'Admin Device'

  const { error } = await supabaseAdmin.from('admin_push_subscriptions').upsert(
    {
      user_id: user.id,
      endpoint,
      p256dh,
      auth,
      user_agent: userAgent,
      device_label: deviceLabel,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'endpoint' }
  )

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  return NextResponse.json({ ok: true, deviceLabel })
}

/**
 * DELETE /api/admin/push/subscribe
 * Unsubscribes the current device endpoint.
 */
export async function DELETE(req: NextRequest) {
  const user = await getAuthenticatedAdmin()
  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }
  if (!supabaseAdmin) {
    return NextResponse.json({ ok: false, error: 'Supabase admin unavailable' }, { status: 500 })
  }

  let body: any
  try {
    body = await req.json()
  } catch {
    body = {}
  }

  const endpoint = String(body?.endpoint || '').trim()
  if (!endpoint) {
    return NextResponse.json({ ok: false, error: 'Missing endpoint' }, { status: 400 })
  }

  await supabaseAdmin
    .from('admin_push_subscriptions')
    .delete()
    .eq('user_id', user.id)
    .eq('endpoint', endpoint)

  return NextResponse.json({ ok: true })
}
