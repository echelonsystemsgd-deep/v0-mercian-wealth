import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { notifyTelegramInvoiceEvent } from '@/lib/telegram'

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  try {
    const body = await req.json()
    const { status, payment_method, balance_due } = body

    const updatePayload: Record<string, any> = {}
    if (status !== undefined) updatePayload.status = status
    if (payment_method !== undefined) updatePayload.payment_method = payment_method
    if (balance_due !== undefined) updatePayload.balance_due = Number(balance_due)

    const { data: updated, error } = await supabase
      .from('invoices')
      .update(updatePayload)
      .eq('id', id)
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    if (updated) {
      const normalizedStatus = String(updated.status || '').toLowerCase()
      await notifyTelegramInvoiceEvent({
        eventType: normalizedStatus === 'paid' ? 'paid' : 'updated',
        invoiceNumber: updated.invoice_number,
        clientName: updated.client_name,
        clientBusiness: updated.client_business,
        status: updated.status,
        totalAmount: updated.total_amount,
        balanceDue: updated.balance_due,
      }).catch(() => {})
    }

    return NextResponse.json({ invoice: updated, success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  const { error } = await supabase
    .from('invoices')
    .delete()
    .eq('id', id)

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  return NextResponse.json({ success: true })
}
