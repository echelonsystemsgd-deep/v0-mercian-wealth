import { getLeadFollowUpCadence } from '@/lib/outreach-cadence'
import { buildWhatsAppBumpMessage, getLeadOutreachPack } from '@/lib/outreach-sequences'
import { buildDirectWhatsAppUrl, classifyPhoneNumber } from '@/lib/phone-classifier'
import {
  inspectGmailMailboxForRecipient,
  isGmailOutreachConfigured,
  scanInboxForReplies,
  sendPlainTextGmail,
} from '@/lib/gmail-outreach'
import { notifyTelegramSystemEvent, type TelegramInlineButton } from '@/lib/telegram'

export type OutreachStepKey = 'day1' | 'day3' | 'day5' | 'day7'

export interface OutreachAutomationSettings {
  id: string
  is_enabled: boolean
  send_new_day1: boolean
  send_followups: boolean
  daily_day1_cap: number
  daily_total_cap: number
  window_start_hour: number
  window_end_hour: number
  min_spacing_minutes: number
  weekdays_only: boolean
  last_sent_at: string | null
  last_run_at: string | null
  last_run_summary: string | null
  updated_at: string | null
}

export interface QueuedEmailCandidate {
  leadId: string
  businessName: string
  contactName: string
  email: string
  phone: string | null
  whatsappUrl: string | null
  whatsappMessage: string | null
  grade: string
  cycle: number
  stepKey: OutreachStepKey
  stepLabel: string
  subject: string
  body: string
  priorMessageId: string | null
  contactedAt: string | null
}

export interface OutreachQueuePreview {
  settings: OutreachAutomationSettings
  gmail: ReturnType<typeof isGmailOutreachConfigured>
  ukNowLabel: string
  isWithinWindow: boolean
  windowReason: string | null
  minutesSinceLastSend: number | null
  spacingReady: boolean
  todayDay1Sent: number
  todayFollowUpsSent: number
  todayTotalSent: number
  remainingDay1Quota: number
  remainingTotalQuota: number
  protectedCounts: {
    lockedDay1Receipts: number
    lockedFollowUpReceipts: number
    holdBlocked: number
    repliedPaused: number
    bouncedBlocked: number
    suppressedBlocked: number
    coolingCount: number
    week2ColdCalls: number
  }
  followUpQueue: QueuedEmailCandidate[]
  day1Queue: QueuedEmailCandidate[]
  nextCandidate: QueuedEmailCandidate | null
  recentReceipts: Array<Record<string, any>>
}

const DEFAULT_SETTINGS: OutreachAutomationSettings = {
  id: 'default',
  is_enabled: false,
  send_new_day1: true,
  send_followups: true,
  daily_day1_cap: 10,
  daily_total_cap: 25,
  window_start_hour: 8,
  window_end_hour: 13,
  min_spacing_minutes: 4,
  weekdays_only: true,
  last_sent_at: null,
  last_run_at: null,
  last_run_summary: null,
  updated_at: null,
}

const VERIFIED_AUDITOR_VERSIONS = new Set(['v3-chromium-verified', 'v3-forensic-verified'])
const BANNED_LEGACY_CLAIM_REGEX =
  /(blank opening hero|blank white space|broken header phone icon|farrah chat popup|hidden search bar)/i

function containsBannedLegacyClaim(subject: string, body: string): boolean {
  return BANNED_LEGACY_CLAIM_REGEX.test(`${subject}\n${body}`)
}

function getUkTimeParts(nowDate: Date) {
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
  const minute = Number(map.minute || 0)
  const weekday = map.weekday || 'Mon'
  const dateKey = `${map.year}-${map.month}-${map.day}`
  const isWeekend = weekday === 'Sat' || weekday === 'Sun'
  return {
    hour,
    minute,
    weekday,
    dateKey,
    isWeekend,
    label: `${weekday} ${map.day}/${map.month} ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')} UK`,
  }
}

export async function loadAutomationSettings(db: any): Promise<OutreachAutomationSettings> {
  const { data } = await db
    .from('outreach_automation_settings')
    .select('*')
    .eq('id', 'default')
    .maybeSingle()

  if (!data) return { ...DEFAULT_SETTINGS }
  return { ...DEFAULT_SETTINGS, ...data }
}

export async function computeOutreachQueuePreview(
  db: any,
  nowMs: number = Date.now()
): Promise<OutreachQueuePreview> {
  const nowDate = new Date(nowMs)
  const uk = getUkTimeParts(nowDate)

  const [settings, leadsRes, receiptsRes, suppressedRes] = await Promise.all([
    loadAutomationSettings(db),
    db
      .from('leads')
      .select('id, business_name, name, email, phone, website, status, local_business_niche, created_at, updated_at, scraped_metadata')
      .eq('is_archived', false)
      .order('created_at', { ascending: false }),
    db
      .from('outreach_send_receipts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(500),
    db
      .from('suppressed_contacts')
      .select('phone')
      .limit(500),
  ])

  const leads: any[] = leadsRes.data || []
  const receipts: any[] = receiptsRes.data || []
  const suppressedPhones = new Set<string>(
    (suppressedRes.data || [])
      .map((s: any) => String(s.phone || '').replace(/[^0-9]/g, ''))
      .filter(Boolean)
  )

  // Index receipts by (lead_id, cycle, step_key) AND by (email, cycle, step_key)
  const receiptByLeadStep = new Map<string, any>()
  const receiptByEmailStep = new Map<string, any>()
  const day1MsgIdByLead = new Map<string, string>()

  let todayDay1Sent = 0
  let todayFollowUpsSent = 0
  let lockedDay1Receipts = 0
  let lockedFollowUpReceipts = 0

  for (const r of receipts) {
    const emailKey = String(r.recipient_email || '').trim().toLowerCase()
    const c = Number(r.cycle || 1)
    const sk = String(r.step_key || '')
    receiptByLeadStep.set(`${r.lead_id}|${c}|${sk}`, r)
    if (emailKey) receiptByEmailStep.set(`${emailKey}|${c}|${sk}`, r)
    if (sk === 'day1' && r.gmail_message_id) {
      day1MsgIdByLead.set(`${r.lead_id}|${c}`, r.gmail_message_id)
    }

    if (r.status === 'sent' || r.status === 'claimed' || r.status === 'skipped_duplicate') {
      if (sk === 'day1') lockedDay1Receipts++
      else lockedFollowUpReceipts++
    }

    if (r.status === 'sent' && r.sent_at) {
      const sentUk = getUkTimeParts(new Date(r.sent_at))
      if (sentUk.dateKey === uk.dateKey) {
        if (sk === 'day1') todayDay1Sent++
        else todayFollowUpsSent++
      }
    }
  }

  const todayTotalSent = todayDay1Sent + todayFollowUpsSent
  const remainingDay1Quota = Math.max(0, settings.daily_day1_cap - todayDay1Sent)
  const remainingTotalQuota = Math.max(0, settings.daily_total_cap - todayTotalSent)

  let isWithinWindow = true
  let windowReason: string | null = null
  if (settings.weekdays_only && uk.isWeekend) {
    isWithinWindow = false
    windowReason = `Weekend (${uk.weekday}) — sends only run Mon–Fri`
  } else if (uk.hour < settings.window_start_hour || uk.hour >= settings.window_end_hour) {
    isWithinWindow = false
    windowReason = `Outside UK send window (${String(settings.window_start_hour).padStart(2, '0')}:00–${String(settings.window_end_hour).padStart(2, '0')}:00 UK)`
  }

  let minutesSinceLastSend: number | null = null
  if (settings.last_sent_at) {
    minutesSinceLastSend = Math.max(0, (nowMs - new Date(settings.last_sent_at).getTime()) / 60000)
  }
  const spacingReady =
    minutesSinceLastSend === null || minutesSinceLastSend >= settings.min_spacing_minutes

  const followUpQueue: QueuedEmailCandidate[] = []
  const day1Queue: QueuedEmailCandidate[] = []

  let holdBlocked = 0
  let repliedPaused = 0
  let bouncedBlocked = 0
  let suppressedBlocked = 0
  let coolingCount = 0
  let week2ColdCalls = 0

  const gradeRank: Record<string, number> = { A: 1, B: 2, C: 3, Hold: 9 }

  for (const lead of leads) {
    const meta = (lead.scraped_metadata || {}) as Record<string, any>
    const email = String(lead.email || '').trim().toLowerCase()
    const grade = String(meta.grade || 'B')
    const ver = String(meta.verification_status || 'verified')
    const phoneDigits = String(lead.phone || '').replace(/[^0-9]/g, '')

    if (ver === 'disqualified_misclassified' || grade === 'Hold') {
      holdBlocked++
      continue
    }
    if (
      lead.status === 'STOP' ||
      lead.status === 'Lost' ||
      lead.status === 'Won' ||
      lead.is_archived ||
      meta.do_not_contact ||
      meta.outreach_stopped ||
      (phoneDigits && suppressedPhones.has(phoneDigits))
    ) {
      suppressedBlocked++
      continue
    }
    if (meta.replied_at || lead.status === 'Replied' || meta.automation_paused || meta.pre_v3_paused) {
      repliedPaused++
      continue
    }
    if (meta.bounced_at) {
      bouncedBlocked++
      continue
    }
    // Hard Reputation Gate: ONLY v3 Chromium/Forensic verified leads may ever be dispatched by Autopilot
    const auditorVer = String(meta.auditor_version || '')
    if (!VERIFIED_AUDITOR_VERSIONS.has(auditorVer)) {
      holdBlocked++
      continue
    }
    if (!email || !email.includes('@')) continue

    const pack = getLeadOutreachPack(lead)
    const cycle = Math.max(1, Number(meta.cadence_cycle || 1))

    // ── PRIORITY 1: Due Week-1 Follow-Ups (Day 3 / Day 5 / Day 7) ──
    if (lead.status === 'Contacted') {
      const cadence = getLeadFollowUpCadence(lead, nowMs)
      if (cadence.stage === 'due_cold_call') {
        week2ColdCalls++
        continue
      }
      if (cadence.isCooling) {
        coolingCount++
        continue
      }
      if (!cadence.isDueNow || !cadence.activeStep) continue

      const stepKey: OutreachStepKey =
        cadence.activeStep === 1 ? 'day3' : cadence.activeStep === 2 ? 'day5' : 'day7'
      const stepLabel =
        cadence.activeStep === 1 ? 'Day 3 Follow-Up' : cadence.activeStep === 2 ? 'Day 5 Follow-Up' : 'Day 7 Final Close'

      // Hard receipt check: NEVER duplicate a step!
      if (
        receiptByLeadStep.has(`${lead.id}|${cycle}|${stepKey}`) ||
        receiptByEmailStep.has(`${email}|${cycle}|${stepKey}`)
      ) {
        continue
      }

      const subject =
        stepKey === 'day3'
          ? pack.emailSequence.day3_subject
          : stepKey === 'day5'
          ? pack.emailSequence.day5_subject
          : pack.emailSequence.day7_subject
      const body =
        stepKey === 'day3'
          ? pack.emailSequence.day3_body
          : stepKey === 'day5'
          ? pack.emailSequence.day5_body
          : pack.emailSequence.day7_body

      if (containsBannedLegacyClaim(subject, body)) {
        holdBlocked++
        continue
      }

      const waMessage = buildWhatsAppBumpMessage(pack, stepKey)
      const phoneInfo = classifyPhoneNumber(lead.phone)
      const waUrl = meta.whatsapp_unavailable
        ? null
        : buildDirectWhatsAppUrl(lead.phone, waMessage)

      followUpQueue.push({
        leadId: lead.id,
        businessName: lead.business_name || lead.name,
        contactName: lead.name || pack.contactFullName,
        email,
        phone: phoneInfo.standardizedE164 || (lead.phone ? String(lead.phone).trim() : null),
        whatsappUrl: waUrl,
        whatsappMessage: waUrl ? waMessage : null,
        grade,
        cycle,
        stepKey,
        stepLabel,
        subject,
        body,
        priorMessageId: day1MsgIdByLead.get(`${lead.id}|${cycle}`) || null,
        contactedAt: cadence.contactedAtIso,
      })
      continue
    }

    // ── PRIORITY 2: Fresh Audited Grade A/B Leads for Day 1 (NEVER resends Contacted or receipted leads!) ──
    if (lead.status === 'New') {
      if (!meta.audited_at) continue
      if (grade !== 'A' && grade !== 'B') continue
      // Double hard check: never send Day 1 if ANY receipt exists for this lead or email!
      if (
        receiptByLeadStep.has(`${lead.id}|${cycle}|day1`) ||
        receiptByEmailStep.has(`${email}|${cycle}|day1`) ||
        meta.contacted_at
      ) {
        continue
      }

      if (containsBannedLegacyClaim(pack.emailSequence.day1_subject, pack.emailSequence.day1_body)) {
        holdBlocked++
        continue
      }

      const waMessage = buildWhatsAppBumpMessage(pack, 'day1')
      const phoneInfo = classifyPhoneNumber(lead.phone)
      const waUrl = meta.whatsapp_unavailable
        ? null
        : buildDirectWhatsAppUrl(lead.phone, waMessage)

      day1Queue.push({
        leadId: lead.id,
        businessName: lead.business_name || lead.name,
        contactName: lead.name || pack.contactFullName,
        email,
        phone: phoneInfo.standardizedE164 || (lead.phone ? String(lead.phone).trim() : null),
        whatsappUrl: waUrl,
        whatsappMessage: waUrl ? waMessage : null,
        grade,
        cycle,
        stepKey: 'day1',
        stepLabel: 'Day 1 Initial',
        subject: pack.emailSequence.day1_subject,
        body: pack.emailSequence.day1_body,
        priorMessageId: null,
        contactedAt: null,
      })
    }
  }

  // Sort Grade A before Grade B
  followUpQueue.sort((a, b) => (gradeRank[a.grade] || 5) - (gradeRank[b.grade] || 5))
  day1Queue.sort((a, b) => (gradeRank[a.grade] || 5) - (gradeRank[b.grade] || 5))

  let nextCandidate: QueuedEmailCandidate | null = null
  if (remainingTotalQuota > 0) {
    if (settings.send_followups && followUpQueue.length > 0) {
      nextCandidate = followUpQueue[0]
    } else if (settings.send_new_day1 && remainingDay1Quota > 0 && day1Queue.length > 0) {
      nextCandidate = day1Queue[0]
    }
  }

  return {
    settings,
    gmail: isGmailOutreachConfigured(),
    ukNowLabel: uk.label,
    isWithinWindow,
    windowReason,
    minutesSinceLastSend: minutesSinceLastSend === null ? null : Math.round(minutesSinceLastSend * 10) / 10,
    spacingReady,
    todayDay1Sent,
    todayFollowUpsSent,
    todayTotalSent,
    remainingDay1Quota,
    remainingTotalQuota,
    protectedCounts: {
      lockedDay1Receipts,
      lockedFollowUpReceipts,
      holdBlocked,
      repliedPaused,
      bouncedBlocked,
      suppressedBlocked,
      coolingCount,
      week2ColdCalls,
    },
    followUpQueue,
    day1Queue,
    nextCandidate,
    recentReceipts: receipts.slice(0, 40),
  }
}

export async function runInboxReplySync(db: any) {
  const { data: contactedLeads } = await db
    .from('leads')
    .select('id, business_name, name, email, phone, status, scraped_metadata')
    .eq('status', 'Contacted')
    .eq('is_archived', false)

  const candidates = (contactedLeads || [])
    .filter(
      (l: any) =>
        l.email &&
        !(l.scraped_metadata as any)?.replied_at &&
        !(l.scraped_metadata as any)?.bounced_at
    )
    .map((l: any) => ({
      leadId: l.id,
      email: String(l.email).trim().toLowerCase(),
      businessName: l.business_name || l.name,
      contactName: l.name || 'Prospect',
      contactedAt: (l.scraped_metadata as any)?.contacted_at || null,
    }))

  if (candidates.length === 0) {
    return { ok: true, checked: 0, repliesFound: [], bouncesFound: [] }
  }

  const scan = await scanInboxForReplies(candidates)
  if (!scan.ok) {
    return { ok: false, checked: 0, repliesFound: [], bouncesFound: [], error: scan.error }
  }

  const nowIso = new Date().toISOString()

  for (const r of scan.replies) {
    const leadRow = (contactedLeads || []).find((l: any) => l.id === r.leadId)
    if (!leadRow) continue
    const nextMeta = {
      ...(leadRow.scraped_metadata || {}),
      replied_at: r.date || nowIso,
      reply_subject: r.subject || null,
    }
    await db
      .from('leads')
      .update({ scraped_metadata: nextMeta, updated_at: nowIso })
      .eq('id', r.leadId)

    const replyMeta = (leadRow.scraped_metadata || {}) as Record<string, any>
    const replyWaUrl = replyMeta.whatsapp_unavailable
      ? null
      : buildDirectWhatsAppUrl(
          leadRow.phone,
          `Hi ${(leadRow.name || 'there').split(/\s+/)[0]}, just saw your email reply - happy to send that prototype link straight over here or by email whenever suits. - Gurtej`
        )
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
    const replyButtons: TelegramInlineButton[][] = [
      ...(replyWaUrl ? [[{ text: '💬 Reply on WhatsApp', url: replyWaUrl }]] : []),
      [{ text: '📋 Open Lead in CRM', url: `${siteUrl}/admin/leads/${r.leadId}` }],
    ]

    await notifyTelegramSystemEvent({
      title: 'PROSPECT REPLIED — SEQUENCE AUTO-PAUSED',
      details: [
        `Business: ${r.businessName}`,
        `Contact: ${r.contactName} (${r.email})`,
        r.subject ? `Subject: ${r.subject}` : null,
        'Automated follow-ups paused automatically so you can reply personally!',
      ],
      linkPath: `/admin/leads/${r.leadId}`,
      linkLabel: 'Open Lead in CRM',
      inlineButtons: replyButtons,
    }).catch(() => {})
  }

  for (const b of scan.bounces) {
    const leadRow = (contactedLeads || []).find((l: any) => l.id === b.leadId)
    if (!leadRow || (leadRow.scraped_metadata as any)?.bounced_at) continue
    const nextMeta = {
      ...(leadRow.scraped_metadata || {}),
      bounced_at: nowIso,
    }
    await db
      .from('leads')
      .update({ scraped_metadata: nextMeta, updated_at: nowIso })
      .eq('id', b.leadId)

    await notifyTelegramSystemEvent({
      title: 'EMAIL BOUNCE DETECTED — SEQUENCE STOPPED',
      details: [`Business: ${b.businessName}`, `Bounced Email: ${b.email}`],
      linkPath: '/admin/leads',
      linkLabel: 'Inspect Lead',
    }).catch(() => {})
  }

  return {
    ok: true,
    checked: scan.checked,
    repliesFound: scan.replies,
    bouncesFound: scan.bounces,
  }
}

export async function dispatchNextOutreachEmail(
  db: any,
  options: {
    dryRun?: boolean
    requireEnabled?: boolean
    enforceWindow?: boolean
    enforceSpacing?: boolean
    triggeredBy?: string
  } = {}
) {
  const {
    dryRun = false,
    requireEnabled = true,
    enforceWindow = true,
    enforceSpacing = true,
    triggeredBy = 'autopilot',
  } = options

  const nowMs = Date.now()
  const nowIso = new Date(nowMs).toISOString()
  const preview = await computeOutreachQueuePreview(db, nowMs)

  const recordRun = async (summary: string, sent = false) => {
    await db
      .from('outreach_automation_settings')
      .update({
        last_run_at: nowIso,
        last_run_summary: summary,
        ...(sent ? { last_sent_at: nowIso } : {}),
        updated_at: nowIso,
      })
      .eq('id', 'default')
  }

  if (requireEnabled && !preview.settings.is_enabled) {
    return { ok: true, action: 'paused', message: 'Email Autopilot is currently PAUSED (Master Kill Switch OFF).', preview }
  }
  if (!preview.gmail.configured) {
    return {
      ok: false,
      action: 'unconfigured',
      error: 'Missing GMAIL_APP_PASSWORD in Vercel Environment Variables.',
      preview,
    }
  }
  if (enforceWindow && !preview.isWithinWindow) {
    return { ok: true, action: 'outside_window', message: preview.windowReason || 'Outside UK send window.', preview }
  }
  if (enforceSpacing && !preview.spacingReady) {
    const waitLeft = Math.ceil(preview.settings.min_spacing_minutes - (preview.minutesSinceLastSend || 0))
    return {
      ok: true,
      action: 'spacing_cooldown',
      message: `Human spacing active — next send allowed in ~${Math.max(1, waitLeft)}m.`,
      preview,
    }
  }
  if (!preview.nextCandidate) {
    const msg =
      preview.remainingTotalQuota <= 0
        ? `Daily total cap (${preview.settings.daily_total_cap}) reached for today.`
        : 'No eligible Day-1 or due follow-up emails remaining right now.'
    if (!dryRun) await recordRun(msg, false)
    return { ok: true, action: 'queue_empty', message: msg, preview }
  }

  const candidate = preview.nextCandidate
  if (dryRun) {
    return {
      ok: true,
      action: 'dry_run',
      message: `Dry run OK — next email would be ${candidate.stepLabel} to ${candidate.businessName} <${candidate.email}>.`,
      candidate,
      preview,
    }
  }

  // ── LOCK 1: ATOMIC POSTGRES CLAIM BEFORE TOUCHING GMAIL ──
  const { data: claimed, error: claimErr } = await db
    .from('outreach_send_receipts')
    .insert({
      lead_id: candidate.leadId,
      recipient_email: candidate.email,
      cycle: candidate.cycle,
      step_key: candidate.stepKey,
      status: 'claimed',
      subject: candidate.subject,
      in_reply_to: candidate.priorMessageId,
      claimed_at: nowIso,
    })
    .select('id')
    .single()

  if (claimErr || !claimed) {
    const dupMsg = `Blocked duplicate claim for ${candidate.businessName} (${candidate.stepKey}) — receipt already exists.`
    await recordRun(dupMsg, false)
    return { ok: true, action: 'duplicate_blocked', message: dupMsg, candidate }
  }

  const receiptId = claimed.id

  // ── LOCK 2: LIVE GMAIL IMAP CHECK (Sent-Folder Duplicate Guard + Inbox Reply/Bounce Guard + Same-Thread ID) ──
  const mailbox = await inspectGmailMailboxForRecipient(
    candidate.email,
    candidate.contactedAt ? new Date(candidate.contactedAt) : null
  )

  // Fetch current lead metadata for clean updates
  const { data: freshLead } = await db
    .from('leads')
    .select('id, status, scraped_metadata')
    .eq('id', candidate.leadId)
    .single()
  const currentMeta = (freshLead?.scraped_metadata || {}) as Record<string, any>

  // Guard A: Never send Day 1 if Gmail Sent folder shows ANY prior email to this person!
  if (candidate.stepKey === 'day1' && mailbox.checked && mailbox.alreadySentCount > 0) {
    await db
      .from('outreach_send_receipts')
      .update({
        status: 'skipped_duplicate',
        gmail_message_id: mailbox.latestSentMessageId,
        error_message: `Already found ${mailbox.alreadySentCount} prior email(s) in Gmail Sent Mail`,
      })
      .eq('id', receiptId)

    await db
      .from('leads')
      .update({
        status: 'Contacted',
        outreach_stage: 'contacted',
        scraped_metadata: {
          ...currentMeta,
          contacted_at: currentMeta.contacted_at || nowIso,
        },
        updated_at: nowIso,
      })
      .eq('id', candidate.leadId)

    const msg = `Skipped Day 1 to ${candidate.businessName} (${candidate.email}) — already in Gmail Sent Mail!`
    await recordRun(msg, false)
    await notifyTelegramSystemEvent({
      title: 'DUPLICATE GUARD TRIGGERED (DAY 1 SKIPPED)',
      details: [msg, 'Synced lead to Contacted so it never resends.'],
      linkPath: '/admin/leads',
      linkLabel: 'View CRM',
    }).catch(() => {})
    return { ok: true, action: 'skipped_duplicate', message: msg, candidate }
  }

  // Guard B: Never send a follow-up if the prospect already replied!
  if (mailbox.checked && mailbox.hasReply) {
    await db
      .from('outreach_send_receipts')
      .update({
        status: 'skipped_replied',
        error_message: `Reply detected in Gmail Inbox (${mailbox.replySubject || 'Reply'})`,
      })
      .eq('id', receiptId)

    await db
      .from('leads')
      .update({
        scraped_metadata: {
          ...currentMeta,
          replied_at: mailbox.replyDate || nowIso,
          reply_subject: mailbox.replySubject || null,
        },
        updated_at: nowIso,
      })
      .eq('id', candidate.leadId)

    const msg = `Paused ${candidate.stepLabel} to ${candidate.businessName} — reply detected in Gmail Inbox!`
    await recordRun(msg, false)
    const siteUrlGuard = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
    const guardWaUrl = currentMeta.whatsapp_unavailable
      ? null
      : buildDirectWhatsAppUrl(
          candidate.phone,
          `Hi ${(candidate.contactName || 'there').split(/\s+/)[0]}, just saw your email reply - happy to send that prototype link straight over here or by email whenever suits. - Gurtej`
        )
    await notifyTelegramSystemEvent({
      title: 'PROSPECT REPLIED — FOLLOW-UP AUTO-PAUSED',
      details: [
        `Business: ${candidate.businessName}`,
        `Contact: ${candidate.contactName} (${candidate.email})`,
        mailbox.replySubject ? `Reply Subject: ${mailbox.replySubject}` : null,
      ],
      linkPath: `/admin/leads/${candidate.leadId}`,
      linkLabel: 'Open Lead',
      inlineButtons: [
        ...(guardWaUrl ? [[{ text: '💬 Reply on WhatsApp', url: guardWaUrl }]] : []),
        [{ text: '📋 Open Lead in CRM', url: `${siteUrlGuard}/admin/leads/${candidate.leadId}` }],
      ],
    }).catch(() => {})
    return { ok: true, action: 'skipped_replied', message: msg, candidate }
  }

  // Guard C: Never keep emailing a bounced address!
  if (mailbox.checked && mailbox.hasBounce) {
    await db
      .from('outreach_send_receipts')
      .update({
        status: 'skipped_bounced',
        error_message: 'Mailer-daemon bounce found in Gmail Inbox',
      })
      .eq('id', receiptId)

    await db
      .from('leads')
      .update({
        scraped_metadata: { ...currentMeta, bounced_at: nowIso },
        updated_at: nowIso,
      })
      .eq('id', candidate.leadId)

    const msg = `Stopped ${candidate.stepLabel} to ${candidate.businessName} — email bounced.`
    await recordRun(msg, false)
    return { ok: true, action: 'skipped_bounced', message: msg, candidate }
  }

  // ── SEND PURE PLAIN-TEXT EMAIL VIA GMAIL SMTP ──
  const inReplyTo =
    candidate.stepKey === 'day1'
      ? null
      : candidate.priorMessageId || mailbox.latestSentMessageId || null

  const sendResult = await sendPlainTextGmail({
    to: candidate.email,
    subject: candidate.subject,
    text: candidate.body,
    inReplyTo,
    references: inReplyTo,
  })

  if (!sendResult.ok) {
    await db
      .from('outreach_send_receipts')
      .update({
        status: 'failed',
        error_message: sendResult.error || 'SMTP send error',
      })
      .eq('id', receiptId)

    const failMsg = `SMTP failed for ${candidate.businessName} (${candidate.stepKey}): ${sendResult.error}`
    await recordRun(failMsg, false)
    return { ok: false, action: 'send_failed', error: failMsg, candidate }
  }

  // ── RECORD FINAL SENT RECEIPT & ADVANCE 2-WEEK LOOP TIMESTAMPS ──
  await db
    .from('outreach_send_receipts')
    .update({
      status: 'sent',
      gmail_message_id: sendResult.messageId || null,
      in_reply_to: inReplyTo,
      sent_at: nowIso,
    })
    .eq('id', receiptId)

  const leadMetaPatch: Record<string, any> = {
    ...currentMeta,
    cadence_cycle: candidate.cycle,
  }
  const leadUpdate: Record<string, any> = {
    updated_at: nowIso,
  }

  if (candidate.stepKey === 'day1') {
    leadUpdate.status = 'Contacted'
    leadUpdate.outreach_stage = 'contacted'
    leadMetaPatch.contacted_at = currentMeta.contacted_at || nowIso
  } else if (candidate.stepKey === 'day3') {
    leadMetaPatch.follow_up_1_sent_at = nowIso
  } else if (candidate.stepKey === 'day5') {
    leadMetaPatch.follow_up_2_sent_at = nowIso
  } else if (candidate.stepKey === 'day7') {
    leadMetaPatch.follow_up_3_sent_at = nowIso
    leadMetaPatch.follow_up_final_sent_at = nowIso
  }
  leadUpdate.scraped_metadata = leadMetaPatch

  await db.from('leads').update(leadUpdate).eq('id', candidate.leadId)

  const okMsg = `Sent ${candidate.stepLabel} -> ${candidate.businessName} (${candidate.email}) [${triggeredBy}]`
  await recordRun(okMsg, true)

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://mercianwealth.com'
  const sendButtons: TelegramInlineButton[][] = [
    ...(candidate.whatsappUrl
      ? [[{ text: `💬 Open Pre-Filled WhatsApp (${candidate.stepLabel})`, url: candidate.whatsappUrl }]]
      : []),
    [{ text: '📋 Open Lead Dossier', url: `${siteUrl}/admin/leads/${candidate.leadId}` }],
  ]

  await notifyTelegramSystemEvent({
    title: `AUTO-EMAIL SENT · ${candidate.stepLabel.toUpperCase()}`,
    details: [
      `Business: ${candidate.businessName} (Grade ${candidate.grade})`,
      `To: ${candidate.contactName} <${candidate.email}>`,
      `Subject: ${candidate.subject}`,
      inReplyTo ? 'Threaded: Yes (same Gmail thread)' : 'Channel: Plain-text Gmail Primary',
      candidate.whatsappUrl && candidate.phone
        ? `WhatsApp Ready: ${candidate.phone} — tap the button below to send the paired bump in 2 seconds`
        : null,
    ],
    linkPath: `/admin/leads/${candidate.leadId}`,
    linkLabel: 'Open Lead Dossier',
    inlineButtons: sendButtons,
  }).catch(() => {})

  return {
    ok: true,
    action: 'sent',
    message: okMsg,
    candidate,
    messageId: sendResult.messageId || null,
    threaded: Boolean(inReplyTo),
  }
}
