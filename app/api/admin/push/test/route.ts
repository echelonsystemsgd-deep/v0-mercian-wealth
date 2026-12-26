import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { sendAdminPushNotification } from '@/lib/web-push'

export const dynamic = 'force-dynamic'

/**
 * POST /api/admin/push/test
 * Fires a real end-to-end test ping to both the in-app notifier and all
 * subscribed iPhone/Android/Desktop lock-screen push devices for this admin.
 */
export async function POST() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ ok: false, error: 'Unauthorized' }, { status: 401 })
  }

  const title = 'Mercian Wealth · Live Push Verified'
  const body = 'Your phone lock-screen alerts are active. All n8n audits, leads, and sales will ping here 24/7.'

  if (supabaseAdmin) {
    await supabaseAdmin.from('user_notifications').insert({
      user_id: user.id,
      title,
      description: body,
      link: '/admin/live',
      is_read: false,
    })
  }

  const pushResult = await sendAdminPushNotification({
    title,
    body,
    url: '/admin/live',
    tag: `mercian-test-${Date.now()}`,
  })

  return NextResponse.json({
    ok: true,
    push: pushResult,
  })
}
