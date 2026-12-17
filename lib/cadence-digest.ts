import { getLeadFollowUpCadence } from '@/lib/outreach-cadence'
import { sendTelegramMessage } from '@/lib/telegram'

function escapeHtml(value?: string | number | null): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
}

export function getUkMorningClock(nowDate: Date = new Date()) {
  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  const parts = fmt.formatToParts(nowDate)
  const map: Record<string, string> = {}
  for (const p of parts) map[p.type] = p.value
  const hour = Number(map.hour || 0)
  const weekday = map.weekday || 'Mon'
  const dateKey = `${map.year}-${map.month}-${map.day}`
  const isWeekend = weekday === 'Sat' || weekday === 'Sun'
  return { hour, weekday, dateKey, isWeekend }
}

/**
 * Sends the 8 AM UK Outreach Loop Digest at most ONCE per UK calendar day
 * (unless force=true). Uses activity_logs idempotency so GitHub Actions,
 * cron-job.org, and Vercel Cron never send duplicate morning digests.
 */
export async function sendDailyOutreachDigest(
  db: any,
  options: { force?: boolean; triggeredBy?: string } = {}
) {
  const { force = false, triggeredBy = 'cron' } = options
  const nowDate = new Date()
  const uk = getUkMorningClock(nowDate)

  if (!force) {
    // Check if today's UK digest was already sent
    const { data: existing } = await db
      .from('activity_logs')
      .select('id, created_at, details')
      .eq('action_type', 'outreach_daily_digest')
      .order('created_at', { ascending: false })
      .limit(10)

    const alreadySentToday = (existing || []).some(
      (row: any) => String(row?.details?.dateKey || '') === uk.dateKey
    )
    if (alreadySentToday) {
      return {
        ok: true,
        skipped: true,
        reason: `Digest already sent for ${uk.dateKey}`,
      }
    }
  }

  const { data: leads, error } = await db
    .from('leads')
    .select('id, business_name, name, email, phone, status, created_at, updated_at, scraped_metadata')
    .eq('is_archived', false)

  if (error) throw error

  const nowMs = nowDate.getTime()
  const dueDay3: any[] = []
  const dueDay5: any[] = []
  const dueDay7: any[] = []
  const dueColdCalls: Array<{ lead: any; attempt: number }> = []
  const dueReloop: Array<{ lead: any; nextCycle: number }> = []
  let coolingCount = 0
  let freshQualified = 0

  for (const l of leads || []) {
    const meta = (l.scraped_metadata || {}) as Record<string, any>
    const grade = String(meta.grade || 'B')
    const ver = String(meta.verification_status || 'verified')
    if (l.status === 'New') {
      if (ver !== 'disqualified_misclassified' && grade !== 'Hold' && grade !== 'C') {
        freshQualified++
      }
      continue
    }
    if (l.status !== 'Contacted') continue
    if (meta.replied_at || meta.bounced_at) continue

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
    `<b>Due Today:</b> ${totalDue} action${totalDue === 1 ? '' : 's'} · <b>Cooling:</b> ${coolingCount} · <b>Fresh A/B Queue:</b> ${freshQualified}`,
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
    sections.push(
      `\nAll contacted leads are currently cooling down. Email Autopilot will focus on sending up to 10 fresh Grade A/B leads today.`
    )
  }

  sections.push(`\n<a href="${siteUrl}/admin/leads?queue=due_followup">Open 2-Week Outreach Loop Dashboard</a>`)

  const telegram = await sendTelegramMessage(sections.join('\n'))

  if (telegram.ok) {
    await db
      .from('activity_logs')
      .insert({
        action_type: 'outreach_daily_digest',
        target_table: 'leads',
        details: {
          dateKey: uk.dateKey,
          triggeredBy,
          totalDue,
          dueDay3: dueDay3.length,
          dueDay5: dueDay5.length,
          dueDay7: dueDay7.length,
          dueColdCalls: dueColdCalls.length,
          coolingCount,
          freshQualified,
        },
      })
      .catch(() => {})
  }

  return {
    ok: true,
    skipped: false,
    dateKey: uk.dateKey,
    totalDue,
    dueDay3: dueDay3.length,
    dueDay5: dueDay5.length,
    dueDay7: dueDay7.length,
    dueColdCalls: dueColdCalls.length,
    dueReloop: dueReloop.length,
    coolingCount,
    freshQualified,
    telegram,
  }
}
