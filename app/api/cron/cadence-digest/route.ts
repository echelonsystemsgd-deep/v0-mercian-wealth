import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { requireAdminSession } from '@/lib/admin-auth'
import { getLeadFollowUpCadence } from '@/lib/outreach-cadence'
import { sendTelegramMessage } from '@/lib/telegram'

export const dynamic = 'force-dynamic'

function escapeHtml(value?: string | number | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

async function authorizeCronOrAdmin(req: NextRequest): Promise<boolean> {
  const cronSecret = process.env.CRON_SECRET?.trim()
  const authHeader = req.headers.get('authorization')
  const isVercelCron = req.headers.get('x-vercel-cron') === '1' || Boolean(req.headers.get('x-vercel-cron'))

  if (cronSecret && authHeader === `Bearer ${cronSecret}`) return true
  if (isVercelCron) return true

  // Allow authenticated admin to trigger manually from dashboard/API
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
    const { data: leads, error } = await supabaseAdmin
      .from('leads')
      .select('id, business_name, name, email, phone, status, created_at, updated_at, scraped_metadata')
      .eq('is_archived', false)

    if (error) throw error

    const nowMs = Date.now()
    const dueDay3: any[] = []
    const dueDay5: any[] = []
    const dueDay7: any[] = []
    const dueColdCalls: Array<{ lead: any; attempt: number }> = []
    const dueReloop: Array<{ lead: any; nextCycle: number }> = []
    let coolingCount = 0
    let freshQualified = 0

    for (const l of leads || []) {
      const meta = (l.scraped_metadata || {}) as Record<string, any>
      if (l.status === 'New' && meta.verification_status !== 'disqualified_misclassified') {
        freshQualified++
        continue
      }
      if (l.status !== 'Contacted') continue

      const cadence = getLeadFollowUpCadence(l, nowMs)
      if (cadence.stage === 'due_day3') dueDay3.push(l)
      else if (cadence.stage === 'due_day5') dueDay5.push(l)
      else if (cadence.stage === 'due_day7') dueDay7.push(l)
      else if (cadence.stage === 'due_cold_call') dueColdCalls.push({ lead: l, attempt: cadence.coldCallAttempt })
      else if (cadence.stage === 'due_reloop') dueReloop.push({ lead: l, nextCycle: cadence.cycle + 1 })
      else if (cadence.isCooling) coolingCount++
    }

    const totalDue = dueDay3.length + dueDay5.length + dueDay7.length + dueColdCalls.length + dueReloop.length
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'

    const formatList = (items: any[], limit = 12) =>
      items
        .slice(0, limit)
        .map((l, idx) => `${idx + 1}. <b>${escapeHtml(l.business_name || l.name)}</b> (${escapeHtml(l.name || 'Director')})`)
        .join('\n')

    const sections: string[] = [
      `<b>MERCIAN WEALTH · 8 AM OUTREACH LOOP DIGEST</b>`,
      `<b>Due Today:</b> ${totalDue} action${totalDue === 1 ? '' : 's'} · <b>Cooling:</b> ${coolingCount} · <b>Fresh Queue:</b> ${freshQualified}`,
    ]

    if (dueDay3.length > 0) {
      sections.push(`\n<b>DAY 3 FOLLOW-UPS DUE (${dueDay3.length})</b>\n${formatList(dueDay3)}`)
    }
    if (dueDay5.length > 0) {
      sections.push(`\n<b>DAY 5 FOLLOW-UPS DUE (${dueDay5.length})</b>\n${formatList(dueDay5)}`)
    }
    if (dueDay7.length > 0) {
      sections.push(`\n<b>DAY 7 FINAL CLOSE DUE (${dueDay7.length})</b>\n${formatList(dueDay7)}`)
    }
    if (dueColdCalls.length > 0) {
      const callLines = dueColdCalls
        .slice(0, 12)
        .map(
          ({ lead, attempt }, idx) =>
            `${idx + 1}. <b>${escapeHtml(lead.business_name || lead.name)}</b> (Call #${attempt}/3 · ${escapeHtml(lead.phone || 'Check CRM')})`
        )
        .join('\n')
      sections.push(`\n<b>WEEK 2 COLD CALLS DUE (${dueColdCalls.length})</b>\n${callLines}`)
    }
    if (dueReloop.length > 0) {
      const reloopLines = dueReloop
        .slice(0, 8)
        .map(
          ({ lead, nextCycle }, idx) =>
            `${idx + 1}. <b>${escapeHtml(lead.business_name || lead.name)}</b> (Ready for Cycle ${nextCycle})`
        )
        .join('\n')
      sections.push(`\n<b>LOOP RESTART READY (${dueReloop.length})</b>\n${reloopLines}`)
    }

    if (totalDue === 0) {
      sections.push(`\nAll contacted leads are currently cooling down. Focus on sending 10 fresh Grade A leads from your queue today!`)
    }

    sections.push(`\n<a href="${siteUrl}/admin/leads">Open 2-Week Outreach Loop Dashboard</a>`)

    const tg = await sendTelegramMessage(sections.join('\n'))

    return NextResponse.json({
      success: true,
      summary: {
        totalDue,
        dueDay3: dueDay3.length,
        dueDay5: dueDay5.length,
        dueDay7: dueDay7.length,
        dueColdCalls: dueColdCalls.length,
        dueReloop: dueReloop.length,
        coolingCount,
        freshQualified,
      },
      telegram: tg,
    })
  } catch (err: any) {
    console.error('[Cron/CadenceDigest] failed:', err)
    return NextResponse.json({ error: err?.message || 'Digest failed' }, { status: 500 })
  }
}
