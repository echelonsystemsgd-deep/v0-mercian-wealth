import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireAdminSession } from '@/lib/admin-auth'
import { sendAdminPushNotification } from '@/lib/web-push'

export const dynamic = 'force-dynamic'

async function isAuthorized(req: NextRequest): Promise<boolean> {
  const authHeader = (req.headers.get('authorization') || '').trim()
  const apiKey = (req.headers.get('x-api-key') || '').trim()
  const secrets = [process.env.LEAD_WEBHOOK_SECRET?.trim(), process.env.CRON_SECRET?.trim()].filter(
    (s): s is string => Boolean(s)
  )
  if (secrets.some((s) => authHeader === `Bearer ${s}` || apiKey === s)) return true
  const admin = await requireAdminSession()
  return !('error' in admin)
}

/**
 * Unified Sale Ingestion Endpoint for Mercian Wealth Live View.
 * Callable from:
 * 1) The "+ Sale" button inside /admin/live (Bank transfer / Revolut / WhatsApp payments)
 * 2) Automated Stripe / PayPal / Wise / n8n webhooks using Bearer CRON_SECRET / LEAD_WEBHOOK_SECRET
 * Inserts a paid row into public.invoices, which immediately triggers Supabase Realtime
 * on every open /admin/live Wall TV & MacBook (Chime + 3D Globe Ripple + Revenue Counter).
 */
export async function POST(req: NextRequest) {
  if (!(await isAuthorized(req))) {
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

  const clientName = String(body?.client_name || body?.clientName || '').trim()
  const clientBusiness = String(body?.client_business || body?.business_name || clientName).trim()
  const city = String(body?.city || body?.client_address || 'London, UK').trim()
  const amount = Number(body?.amount ?? body?.total_amount ?? 0)
  const saleType = String(body?.sale_type || body?.payment_terms || 'One-Off Build').trim()
  const paymentMethod = String(body?.payment_method || 'Bank Transfer').trim()

  if (!clientName || !Number.isFinite(amount) || amount <= 0) {
    return NextResponse.json(
      { ok: false, error: 'Provide client_name and a positive amount in GBP.' },
      { status: 400 }
    )
  }

  const now = new Date()
  const invNumber = `MW-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`

  const { data, error } = await supabaseAdmin
    .from('invoices')
    .insert({
      invoice_number: invNumber,
      client_name: clientName,
      client_business: clientBusiness,
      client_address: city,
      status: 'paid',
      total_amount: amount,
      deposit_amount: amount,
      balance_due: 0,
      issue_date: now.toISOString().slice(0, 10),
      due_date: now.toISOString().slice(0, 10),
      payment_terms: saleType,
      payment_method: paymentMethod,
    })
    .select('id, invoice_number, client_name, client_business, client_address, total_amount, payment_terms, status, created_at')
    .single()

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 })
  }

  // Fan out live website notification to all admin devices (Shopify-style instant ping!)
  const { data: admins } = await supabaseAdmin.from('profiles').select('id').eq('role', 'admin')
  if (admins && admins.length > 0) {
    const saleTitle = `New Sale Recorded · £${amount.toFixed(2)}`
    const saleDesc = `${clientName} (${city}) · ${saleType} · Ref ${invNumber}`
    await supabaseAdmin
      .from('user_notifications')
      .insert(
        admins.map((a: { id: string }) => ({
          user_id: a.id,
          title: saleTitle,
          description: saleDesc,
          link: '/admin/live',
          is_read: false,
        }))
      )
    await sendAdminPushNotification({
      title: saleTitle,
      body: saleDesc,
      url: '/admin/live',
      userIds: admins.map((a: { id: string }) => a.id),
    })
  }

  return NextResponse.json({ ok: true, invoice: data })
}
