export type CadenceStage =
  | 'inactive'
  | 'cooling_day3'
  | 'due_day3'
  | 'cooling_day5'
  | 'due_day5'
  | 'cooling_day7'
  | 'due_day7'
  | 'cooling_week2'
  | 'due_cold_call'
  | 'cooling_cold_call'
  | 'loop_resting'
  | 'due_reloop'

export type CadencePhase = 'none' | 'week1_followup' | 'week2_cold_call' | 'loop_cycle'

export type FollowUpSubFilter =
  | 'all'
  | 'due_now'
  | 'due_day3'
  | 'due_day5'
  | 'due_day7'
  | 'due_cold_call'
  | 'cooling_down'

export interface FollowUpCadenceState {
  stage: CadenceStage
  phase: CadencePhase
  cycle: number
  hoursSinceContact: number
  hoursUntilNext: number
  nextDueAt: string | null
  badgeText: string
  badgeColor: string
  isDueNow: boolean
  isCooling: boolean
  isWeek2ColdCall: boolean
  activeStep: 1 | 2 | 3 | null
  coldCallAttempt: number // 1, 2, or 3 when in Week 2
  coldCallsLogged: number
  contactedAtIso: string | null
  fu1SentAt: string | null
  fu2SentAt: string | null
  fu3SentAt: string | null
  lastColdCallAt: string | null
}

/**
 * 44-hour "every other day" cadence window:
 * If you email at 1:30pm Monday, Wednesday at 9:30am (44h later) automatically flips Due
 * so morning follow-up sprints never get stuck waiting until afternoon.
 */
export const EVERY_OTHER_DAY_HOURS = 44
export const LOOP_REST_HOURS = 14 * 24 // 14 days rest after Week 2 Call #3 before Cycle N+1
export const MAX_WEEK2_COLD_CALLS = 3

function formatCountdown(hoursLeft: number): string {
  const safe = Math.max(1, Math.ceil(hoursLeft))
  if (safe >= 48) {
    const days = Math.ceil(safe / 24)
    return `${days}d`
  }
  return `${safe}h`
}

export function getLeadFollowUpCadence(
  lead: {
    status?: string | null
    created_at?: string | null
    updated_at?: string | null
    scraped_metadata?: Record<string, any> | null
  },
  nowMs: number = Date.now()
): FollowUpCadenceState {
  const empty: FollowUpCadenceState = {
    stage: 'inactive',
    phase: 'none',
    cycle: 1,
    hoursSinceContact: 0,
    hoursUntilNext: 0,
    nextDueAt: null,
    badgeText: '',
    badgeColor: '',
    isDueNow: false,
    isCooling: false,
    isWeek2ColdCall: false,
    activeStep: null,
    coldCallAttempt: 0,
    coldCallsLogged: 0,
    contactedAtIso: null,
    fu1SentAt: null,
    fu2SentAt: null,
    fu3SentAt: null,
    lastColdCallAt: null,
  }

  if (lead.status !== 'Contacted') {
    return empty
  }

  const meta = (lead.scraped_metadata || {}) as Record<string, any>
  const cycle = Math.max(1, Number(meta.cadence_cycle || 1))
  const contactedAtIso: string =
    meta.contacted_at || lead.updated_at || lead.created_at || new Date(nowMs).toISOString()

  const contactTime = new Date(contactedAtIso).getTime()
  const safeContactTime = Number.isFinite(contactTime) ? contactTime : nowMs
  const hoursSinceContact = Math.max(0, (nowMs - safeContactTime) / (1000 * 60 * 60))

  const fu1SentAt: string | null = meta.follow_up_1_sent_at || null
  const fu2SentAt: string | null = meta.follow_up_2_sent_at || null
  const fu3SentAt: string | null = meta.follow_up_3_sent_at || meta.follow_up_final_sent_at || null
  const coldCallsLogged = Math.max(0, Number(meta.cold_call_attempts || 0))
  const lastColdCallAt: string | null = meta.last_cold_call_at || null

  const base = {
    cycle,
    hoursSinceContact: Math.round(hoursSinceContact),
    contactedAtIso,
    fu1SentAt,
    fu2SentAt,
    fu3SentAt,
    coldCallsLogged,
    lastColdCallAt,
  }

  const cycleTag = cycle > 1 ? ` · C${cycle}` : ''

  // ── PHASE 2 & LOOP: Week 1 Complete (Day 7 sent) -> Week 2 Cold Calling Loop ──
  if (fu3SentAt) {
    // All 3 Week-2 cold calls completed -> 14-day rest -> Auto re-loop into Cycle N+1
    if (coldCallsLogged >= MAX_WEEK2_COLD_CALLS) {
      const lastCallMs = new Date(lastColdCallAt || fu3SentAt).getTime()
      const hoursSinceLastCall = Math.max(0, (nowMs - lastCallMs) / (1000 * 60 * 60))
      if (hoursSinceLastCall >= LOOP_REST_HOURS) {
        return {
          ...base,
          stage: 'due_reloop',
          phase: 'loop_cycle',
          hoursUntilNext: 0,
          nextDueAt: new Date(lastCallMs + LOOP_REST_HOURS * 3600 * 1000).toISOString(),
          badgeText: `Cycle ${cycle + 1} Ready · Restart Loop`,
          badgeColor: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
          isDueNow: true,
          isCooling: false,
          isWeek2ColdCall: false,
          activeStep: null,
          coldCallAttempt: 0,
        }
      }
      const hoursLeft = Math.max(1, LOOP_REST_HOURS - hoursSinceLastCall)
      return {
        ...base,
        stage: 'loop_resting',
        phase: 'loop_cycle',
        hoursUntilNext: Math.ceil(hoursLeft),
        nextDueAt: new Date(lastCallMs + LOOP_REST_HOURS * 3600 * 1000).toISOString(),
        badgeText: `Loop Rest · Cycle ${cycle + 1} in ${formatCountdown(hoursLeft)}`,
        badgeColor: 'bg-zinc-800/80 text-zinc-400 border-zinc-700',
        isDueNow: false,
        isCooling: true,
        isWeek2ColdCall: false,
        activeStep: null,
        coldCallAttempt: 0,
      }
    }

    // In Week 2 Cold Calling (Calls #1, #2, #3 every other day)
    const nextAttempt = coldCallsLogged + 1
    const anchorIso = coldCallsLogged > 0 && lastColdCallAt ? lastColdCallAt : fu3SentAt
    const anchorMs = new Date(anchorIso).getTime()
    const hoursSinceAnchor = Math.max(0, (nowMs - anchorMs) / (1000 * 60 * 60))

    if (hoursSinceAnchor >= EVERY_OTHER_DAY_HOURS) {
      return {
        ...base,
        stage: 'due_cold_call',
        phase: 'week2_cold_call',
        hoursUntilNext: 0,
        nextDueAt: new Date(anchorMs + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
        badgeText: `Week 2 · Cold Call #${nextAttempt}/${MAX_WEEK2_COLD_CALLS}${cycleTag}`,
        badgeColor: 'bg-[#DAA640]/25 text-[#F5D90A] border-[#DAA640]/50',
        isDueNow: true,
        isCooling: false,
        isWeek2ColdCall: true,
        activeStep: null,
        coldCallAttempt: nextAttempt,
      }
    }

    const hoursLeft = Math.max(1, EVERY_OTHER_DAY_HOURS - hoursSinceAnchor)
    return {
      ...base,
      stage: coldCallsLogged > 0 ? 'cooling_cold_call' : 'cooling_week2',
      phase: 'week2_cold_call',
      hoursUntilNext: Math.ceil(hoursLeft),
      nextDueAt: new Date(anchorMs + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
      badgeText:
        coldCallsLogged > 0
          ? `Call #${coldCallsLogged} Logged · Call #${nextAttempt} in ${formatCountdown(hoursLeft)}`
          : `Week 1 Done · Cold Call #1 in ${formatCountdown(hoursLeft)}`,
      badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      isDueNow: false,
      isCooling: true,
      isWeek2ColdCall: false,
      activeStep: null,
      coldCallAttempt: nextAttempt,
    }
  }

  // ── PHASE 1 (Day 7): Day 5 sent -> wait 44h -> Due Day 7 Final ──
  if (fu2SentAt) {
    const fu2Ms = new Date(fu2SentAt).getTime()
    const hoursSinceFu2 = Math.max(0, (nowMs - fu2Ms) / (1000 * 60 * 60))
    if (hoursSinceFu2 >= EVERY_OTHER_DAY_HOURS) {
      return {
        ...base,
        stage: 'due_day7',
        phase: 'week1_followup',
        hoursUntilNext: 0,
        nextDueAt: new Date(fu2Ms + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
        badgeText: `Due Day 7 Final${cycleTag}`,
        badgeColor: 'bg-rose-500/20 text-rose-300 border-rose-500/40',
        isDueNow: true,
        isCooling: false,
        isWeek2ColdCall: false,
        activeStep: 3,
        coldCallAttempt: 0,
      }
    }
    const hoursLeft = Math.max(1, EVERY_OTHER_DAY_HOURS - hoursSinceFu2)
    return {
      ...base,
      stage: 'cooling_day7',
      phase: 'week1_followup',
      hoursUntilNext: Math.ceil(hoursLeft),
      nextDueAt: new Date(fu2Ms + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
      badgeText: `Day 5 Sent · Day 7 in ${formatCountdown(hoursLeft)}`,
      badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      isDueNow: false,
      isCooling: true,
      isWeek2ColdCall: false,
      activeStep: null,
      coldCallAttempt: 0,
    }
  }

  // ── PHASE 1 (Day 5): Day 3 sent -> wait 44h -> Due Day 5 Follow-Up ──
  if (fu1SentAt) {
    const fu1Ms = new Date(fu1SentAt).getTime()
    const hoursSinceFu1 = Math.max(0, (nowMs - fu1Ms) / (1000 * 60 * 60))
    if (hoursSinceFu1 >= EVERY_OTHER_DAY_HOURS) {
      return {
        ...base,
        stage: 'due_day5',
        phase: 'week1_followup',
        hoursUntilNext: 0,
        nextDueAt: new Date(fu1Ms + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
        badgeText: `Due Day 5 Follow-Up${cycleTag}`,
        badgeColor: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
        isDueNow: true,
        isCooling: false,
        isWeek2ColdCall: false,
        activeStep: 2,
        coldCallAttempt: 0,
      }
    }
    const hoursLeft = Math.max(1, EVERY_OTHER_DAY_HOURS - hoursSinceFu1)
    return {
      ...base,
      stage: 'cooling_day5',
      phase: 'week1_followup',
      hoursUntilNext: Math.ceil(hoursLeft),
      nextDueAt: new Date(fu1Ms + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
      badgeText: `Day 3 Sent · Day 5 in ${formatCountdown(hoursLeft)}`,
      badgeColor: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
      isDueNow: false,
      isCooling: true,
      isWeek2ColdCall: false,
      activeStep: null,
      coldCallAttempt: 0,
    }
  }

  // ── PHASE 1 (Day 3): Day 1 sent -> wait 44h -> Due Day 3 Follow-Up ──
  if (hoursSinceContact >= EVERY_OTHER_DAY_HOURS) {
    const daysAgo = Math.max(2, Math.floor(hoursSinceContact / 24))
    return {
      ...base,
      stage: 'due_day3',
      phase: 'week1_followup',
      hoursUntilNext: 0,
      nextDueAt: new Date(safeContactTime + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
      badgeText: `Due Day 3 (${daysAgo}d ago)${cycleTag}`,
      badgeColor: 'bg-amber-400/20 text-amber-300 border-amber-400/40',
      isDueNow: true,
      isCooling: false,
      isWeek2ColdCall: false,
      activeStep: 1,
      coldCallAttempt: 0,
    }
  }

  const hoursLeft = Math.max(1, EVERY_OTHER_DAY_HOURS - hoursSinceContact)
  return {
    ...base,
    stage: 'cooling_day3',
    phase: 'week1_followup',
    hoursUntilNext: Math.ceil(hoursLeft),
    nextDueAt: new Date(safeContactTime + EVERY_OTHER_DAY_HOURS * 3600 * 1000).toISOString(),
    badgeText: `Cooling · Day 3 in ${formatCountdown(hoursLeft)}`,
    badgeColor: 'bg-white/5 text-zinc-400 border-white/10',
    isDueNow: false,
    isCooling: true,
    isWeek2ColdCall: false,
    activeStep: null,
    coldCallAttempt: 0,
  }
}

export function buildRestartLoopMetadata(currentMeta: Record<string, any>, nowIso: string) {
  const prevCycle = Math.max(1, Number(currentMeta?.cadence_cycle || 1))
  return {
    ...currentMeta,
    cadence_cycle: prevCycle + 1,
    contacted_at: nowIso,
    follow_up_1_sent_at: null,
    follow_up_2_sent_at: null,
    follow_up_3_sent_at: null,
    follow_up_final_sent_at: null,
    cold_call_attempts: 0,
    last_cold_call_at: null,
    last_loop_restarted_at: nowIso,
  }
}
