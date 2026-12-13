import { NextResponse } from 'next/server'
import { requireAdminSession } from '@/lib/admin-auth'
import { notifyTelegramDealMilestone, notifyTelegramQualifiedProspect, sendTelegramMessage } from '@/lib/telegram'

export const dynamic = 'force-dynamic'

export async function POST(req: Request) {
  const auth = await requireAdminSession()
  if ('error' in auth) return auth.error

  try {
    const body = await req.json()

    if (body.action === 'test') {
      const result = await sendTelegramMessage(
        `<b>MERCIAN WEALTH · TELEGRAM CONNECTED</b>\nAdmin notification channel verified live by ${auth.user.email || 'Admin'}.`
      )
      if (!result.ok) {
        return NextResponse.json({ error: result.error || 'Telegram send failed' }, { status: 502 })
      }
      return NextResponse.json({ success: true, messageId: result.messageId })
    }

    if (body.action === 'new_lead') {
      const result = await notifyTelegramQualifiedProspect({
        id: body.id || null,
        businessName: String(body.business_name || body.name || 'New Prospect'),
        contactName: body.name || null,
        email: body.email || null,
        phone: body.phone || null,
        website: body.website || null,
        niche: body.niche || 'Wealth & Finance',
        grade: body.grade || 'B',
        isMobile: Boolean(body.is_mobile),
        observableProblem: body.observable_problem || null,
        commercialCost: body.commercial_cost || null,
      })
      return NextResponse.json({ success: result.ok, skipped: result.skipped, error: result.error })
    }

    if (body.action === 'milestone') {
      const result = await notifyTelegramDealMilestone({
        status: String(body.status || 'Update'),
        businessName: String(body.business_name || 'Prospect'),
        contactName: body.contact_name || null,
        email: body.email || null,
        phone: body.phone || null,
      })
      return NextResponse.json({ success: result.ok, skipped: result.skipped, error: result.error })
    }

    return NextResponse.json({ error: 'Unsupported action' }, { status: 400 })
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Telegram dispatch failed' }, { status: 500 })
  }
}
