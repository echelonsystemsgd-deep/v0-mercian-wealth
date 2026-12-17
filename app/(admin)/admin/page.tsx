import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { CommandCenterCockpit } from '@/components/admin/command-center-cockpit'
import { calculateWealthMilestone } from '@/lib/wealth-milestones'
import { getHistoricalLeadStatusBaseline } from '@/lib/historical-lead-metrics'
import { getLeadFollowUpCadence } from '@/lib/outreach-cadence'
import type { AreaDataPoint } from '@/components/admin/charts/outreach-area-chart'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminDashboardPage() {
  const supabase = await createClient()
  const { data: { user: adminUser } } = await supabase.auth.getUser()
  const adminId = adminUser?.id
  const db = supabaseAdmin || supabase

  const now = new Date()
  const fortyEightHoursAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString()
  const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000).toISOString()
  const todayStart = new Date(now)
  todayStart.setHours(0, 0, 0, 0)
  const todayEnd = new Date(now)
  todayEnd.setHours(23, 59, 59, 999)

  // ── Parallel DB Batch (replaces 13 sequential queries with 1 round-trip) ────
  const [
    funnelLeadsRes,
    sessionsRes,
    projectsRes,
    recentLogsRes,
    recentPaymentsRes,
    clientMessagesRes,
    actionRequestsRes,
    todaySessionsRes,
    rawFreshLeadsRes,
    recentLeadsPreviewRes,
    receiptsRes,
  ] = await Promise.allSettled([
    db
      .from('leads')
      .select('id, status, created_at, updated_at, scraped_metadata')
      .eq('is_archived', false)
      .neq('status', 'Spam'),
    db
      .from('strategy_sessions')
      .select('id, scheduled_at, status, leads(name, business_name)')
      .eq('status', 'Scheduled')
      .order('scheduled_at', { ascending: true }),
    db
      .from('projects')
      .select('id, project_name, client_name, client_id, status, updated_at, amount_paid, contract_value, contract_type, retainer_amount, one_time_fee, rev_share_percentage')
      .eq('is_archived', false)
      .order('updated_at', { ascending: false }),
    db
      .from('activity_logs')
      .select('id, action_type, target_table, created_at, profiles(full_name, role)')
      .order('created_at', { ascending: false })
      .limit(20),
    db
      .from('payments')
      .select('id, amount, notes, status, created_at, projects(project_name)')
      .order('created_at', { ascending: false })
      .limit(10),
    adminId
      ? db.from('messages').select('id, project_id, sender_id, created_at').neq('sender_id', adminId).eq('is_read', false)
      : db.from('messages').select('id, project_id, sender_id, created_at').eq('is_read', false),
    db
      .from('project_action_requests')
      .select('id, project_id, title, description, status, client_response, submitted_at, created_at')
      .in('status', ['pending', 'submitted']),
    db
      .from('strategy_sessions')
      .select('id, scheduled_at, leads(name)')
      .eq('status', 'Scheduled')
      .gte('scheduled_at', todayStart.toISOString())
      .lte('scheduled_at', todayEnd.toISOString())
      .order('scheduled_at', { ascending: true }),
    db
      .from('leads')
      .select('id, name, business_name, phone, website, local_business_niche, status, scraped_metadata')
      .eq('status', 'New')
      .eq('is_archived', false)
      .order('created_at', { ascending: false })
      .limit(30),
    db
      .from('leads')
      .select('id, name, business_name, email, created_at, status')
      .eq('is_archived', false)
      .neq('status', 'Spam')
      .order('created_at', { ascending: false })
      .limit(5),
    db
      .from('outreach_send_receipts')
      .select('sent_at, created_at, status')
      .eq('status', 'sent')
      .order('created_at', { ascending: false })
      .limit(300),
  ])

  const funnelLeads = funnelLeadsRes.status === 'fulfilled' ? (funnelLeadsRes.value.data || []) : []
  const allScheduledSessions = sessionsRes.status === 'fulfilled' ? (sessionsRes.value.data || []) : []
  const projectsFinancials = projectsRes.status === 'fulfilled' ? (projectsRes.value.data || []) : []
  const recentLogs = recentLogsRes.status === 'fulfilled' ? (recentLogsRes.value.data || []) : []
  const recentPayments = recentPaymentsRes.status === 'fulfilled' ? (recentPaymentsRes.value.data || []) : []
  const clientMessages = clientMessagesRes.status === 'fulfilled' ? (clientMessagesRes.value.data || []) : []
  const activeActionRequests = actionRequestsRes.status === 'fulfilled' ? (actionRequestsRes.value.data || []) : []
  const todaySessions = todaySessionsRes.status === 'fulfilled' ? (todaySessionsRes.value.data || []) : []
  const rawFreshLeads = rawFreshLeadsRes.status === 'fulfilled' ? (rawFreshLeadsRes.value.data || []) : []
  const recentLeadsPreview = recentLeadsPreviewRes.status === 'fulfilled' ? (recentLeadsPreviewRes.value.data || []) : []
  const sentReceipts = receiptsRes.status === 'fulfilled' ? (receiptsRes.value.data || []) : []

  // Derived lead & session counts + lifetime historical baseline from activity_logs
  const historicalBaseline = await getHistoricalLeadStatusBaseline(
    db,
    funnelLeads.map((l: any) => String(l.id))
  )
  const leadsCount = funnelLeads.length
  const sessionsCount = allScheduledSessions.length
  const freshLeadsCount = funnelLeads.filter((l: any) => {
    if (l.status !== 'New') return false
    const meta = (l.scraped_metadata || {}) as Record<string, any>
    return meta.verification_status !== 'disqualified_misclassified' && meta.grade !== 'Hold'
  }).length
  const contactedCount =
    funnelLeads.filter((l: any) => l.status === 'Contacted').length + (historicalBaseline.Contacted || 0)
  const activeCallBookedLeads = funnelLeads.filter((l: any) => l.status === 'Call Booked').length
  const bookedCount = Math.max(sessionsCount, activeCallBookedLeads)
  const proposalCount = funnelLeads.filter((l: any) => l.status === 'Proposal Sent').length

  // Exact live due follow-ups & Week-2 cold calls (100% synced with /admin/leads & Email Autopilot)
  const nowMs = now.getTime()
  const dueFollowUpsCount = funnelLeads.filter((l: any) => {
    if (l.status !== 'Contacted') return false
    const meta = (l.scraped_metadata || {}) as Record<string, any>
    if (meta.replied_at || meta.bounced_at || meta.grade === 'Hold' || meta.verification_status === 'disqualified_misclassified') {
      return false
    }
    return getLeadFollowUpCadence(l, nowMs).isDueNow
  }).length

  const imminentSessionCount = allScheduledSessions.filter(
    (s) => s.scheduled_at && s.scheduled_at >= now.toISOString() && s.scheduled_at <= oneHourFromNow
  ).length

  const wonCount =
    Math.max(
      funnelLeads.filter((l: any) => l.status === 'Won').length + (historicalBaseline.Won || 0),
      projectsFinancials.length
    )
  const totalOutreachPipeline = Math.max(freshLeadsCount + contactedCount + bookedCount + proposalCount + wonCount, 1)

  const funnelStages = [
    { label: 'Total Leads', shortLabel: 'Leads', count: totalOutreachPipeline, color: '#A1A1AA' },
    { label: 'Outreach Contacted', shortLabel: 'Contacted', count: contactedCount + bookedCount + proposalCount + wonCount, color: '#F59E0B' },
    { label: 'Strategy Call Booked', shortLabel: 'Booked', count: bookedCount + proposalCount + wonCount, color: '#DAA640' },
    { label: 'Proposal Sent', shortLabel: 'Proposal', count: proposalCount + wonCount, color: '#DAA640' },
    { label: 'Won Client Deals', shortLabel: 'Won', count: wonCount, color: '#10B981' },
  ]

  // Financials derived from the single projects query
  const totalSales = projectsFinancials.reduce((sum, p) => sum + (Number(p.amount_paid) || 0), 0)
  const totalPipeline = projectsFinancials.reduce((sum, p) => {
    const projectedValue = p.contract_value && Number(p.contract_value) > 0
      ? Number(p.contract_value)
      : (Number(p.one_time_fee) || 0)
    return sum + (projectedValue - (Number(p.amount_paid) || 0))
  }, 0)
  const totalContractValue = projectsFinancials.reduce(
    (sum, p) => sum + ((p.contract_value && Number(p.contract_value) > 0) ? Number(p.contract_value) : (Number(p.one_time_fee) || 0)),
    0
  )
  const projectedMRR = projectsFinancials.reduce(
    (sum, p) => sum + (p.contract_type === 'retainer' ? (Number(p.retainer_amount) || 0) : 0),
    0
  )
  const projectsCount = projectsFinancials.length

  // Client avatars (batch fetch by client_id only if needed)
  const clientIds = projectsFinancials
    .map((p) => p.client_id)
    .filter((id): id is string => !!id)

  const { data: clientProfiles } = clientIds.length > 0
    ? await db.from('profiles').select('id, avatar_url').in('id', clientIds)
    : { data: [] }

  const clientAvatarMap: Record<string, string | null> = {}
  for (const cp of clientProfiles || []) {
    clientAvatarMap[cp.id] = cp.avatar_url || null
  }

  const gradeRank: Record<string, number> = { A: 1, B: 2, C: 3, Hold: 9 }
  const priorityOutreachLeads = rawFreshLeads
    .filter((l: any) => {
      const meta = (l.scraped_metadata || {}) as Record<string, any>
      const grade = String(meta.grade || 'B')
      return meta.verification_status !== 'disqualified_misclassified' && grade !== 'Hold' && grade !== 'C'
    })
    .sort((a: any, b: any) => {
      const aGrade = gradeRank[String(a.scraped_metadata?.grade || 'B')] || 5
      const bGrade = gradeRank[String(b.scraped_metadata?.grade || 'B')] || 5
      if (aGrade !== bGrade) return aGrade - bGrade
      const aClean = (a.phone || '').replace(/[^0-9]/g, '')
      const bClean = (b.phone || '').replace(/[^0-9]/g, '')
      const aMob = aClean.startsWith('447') || aClean.startsWith('07') ? 1 : 0
      const bMob = bClean.startsWith('447') || bClean.startsWith('07') ? 1 : 0
      if (aMob !== bMob) return bMob - aMob
      return 0
    })
    .slice(0, 4)

  // Build real 6-day Outreach Velocity & Realized Pipeline chart series from live receipts
  const ukDayFmt = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/London', year: 'numeric', month: '2-digit', day: '2-digit' })
  const ukShortFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/London', day: '2-digit', month: 'short' })
  const sendsByDay: Record<string, number> = {}
  for (const r of sentReceipts) {
    const ts = r.sent_at || r.created_at
    if (!ts) continue
    const key = ukDayFmt.format(new Date(ts))
    sendsByDay[key] = (sendsByDay[key] || 0) + 1
  }
  const outreachSeries: AreaDataPoint[] = Array.from({ length: 6 }, (_, idx) => {
    const d = new Date(nowMs - (5 - idx) * 24 * 60 * 60 * 1000)
    const key = ukDayFmt.format(d)
    return {
      date: ukShortFmt.format(d),
      label: idx === 5 ? 'Today' : ukShortFmt.format(d),
      outreachSent: sendsByDay[key] || 0,
      pipelineValue: Math.round(totalSales + totalPipeline),
    }
  })

  const upcomingBookingsPreview = allScheduledSessions.slice(0, 5).map((s: any) => {
    const leadInfo = Array.isArray(s.leads) ? s.leads[0] : s.leads
    return {
      id: s.id,
      scheduled_at: s.scheduled_at,
      status: s.status,
      client_name: leadInfo?.name || 'Partner',
      business_name: leadInfo?.business_name || 'Direct Mandate',
    }
  })

  // ── Derived Data (single pass over messages) ──────────────────────────────

  const unreadByProject: Record<string, number> = {}
  const lastMessageByProject: Record<string, string> = {}

  for (const msg of clientMessages) {
    unreadByProject[msg.project_id] = (unreadByProject[msg.project_id] || 0) + 1
    if (!lastMessageByProject[msg.project_id] || msg.created_at < lastMessageByProject[msg.project_id]) {
      lastMessageByProject[msg.project_id] = msg.created_at
    }
  }

  // Group action requests by project
  const requestsByProject: Record<string, any[]> = {}
  for (const req of activeActionRequests) {
    if (!requestsByProject[req.project_id]) {
      requestsByProject[req.project_id] = []
    }
    requestsByProject[req.project_id].push(req)
  }

  // Build client health cards from the single projects query
  const clientHealthData = projectsFinancials.map((project) => {
    const unreadCount = unreadByProject[project.id] || 0
    const lastMsgDate = lastMessageByProject[project.id]
    const daysSinceLastMessage = lastMsgDate
      ? Math.floor((Date.now() - new Date(lastMsgDate).getTime()) / (1000 * 60 * 60 * 24))
      : null

    const projRequests = requestsByProject[project.id] || []

    return {
      id: project.id,
      project_name: project.project_name,
      client_name: project.client_name,
      status: project.status,
      client_id: project.client_id,
      updated_at: project.updated_at,
      unreadMessageCount: unreadCount,
      daysSinceLastMessage,
      clientAvatarUrl: project.client_id ? (clientAvatarMap[project.client_id] ?? null) : null,
      actionRequests: projRequests,
    }
  })

  // Totals for alert banner + attention panel
  const totalUnreadMessages = Object.values(unreadByProject).reduce((a, b) => a + b, 0)
  const totalSubmittedActionRequests = activeActionRequests.filter((req) => req.status === 'submitted').length
  const hasAlerts = totalUnreadMessages > 0 || totalSubmittedActionRequests > 0 || dueFollowUpsCount > 0 || imminentSessionCount > 0

  // Normalise today sessions type (Supabase may return leads as array)
  type TodaySession = { id: string; scheduled_at: string; leads: { name: string } | null }
  const safeTodaySessions: TodaySession[] = todaySessions.map((s) => ({
    id: s.id,
    scheduled_at: s.scheduled_at,
    leads: Array.isArray(s.leads) ? (s.leads[0] || null) : (s.leads as { name: string } | null),
  }))

  // KPI row financials need the original shape (including contract details)
  const kpiFinancials = projectsFinancials.map(({ id, project_name, client_name, status, amount_paid, contract_value, contract_type, retainer_amount, one_time_fee, rev_share_percentage }) => ({
    id, project_name, client_name, status, amount_paid, contract_value, contract_type, retainer_amount, one_time_fee, rev_share_percentage,
  }))

  // Normalise recent payments type (projects relation might return array)
  const safePayments = recentPayments.map((p) => ({
    id: p.id,
    amount: p.amount,
    notes: p.notes,
    status: p.status,
    created_at: p.created_at,
    projects: Array.isArray(p.projects)
      ? (p.projects[0] || null)
      : (p.projects as { project_name: string } | null),
  }))

  const activeRetainersCount = projectsFinancials.filter((p) => p.contract_type === 'retainer').length
  const milestone = calculateWealthMilestone(now, totalSales, totalPipeline)

  return (
    <CommandCenterCockpit
      hasAlerts={hasAlerts}
      totalUnreadMessages={totalUnreadMessages}
      totalSubmittedActionRequests={totalSubmittedActionRequests}
      dueFollowUpsCount={dueFollowUpsCount}
      imminentSessionCount={imminentSessionCount}
      outreachSeries={outreachSeries}
      totalSales={totalSales}
      totalPipeline={totalPipeline}
      projectedMRR={projectedMRR}
      leadsCount={leadsCount}
      projectsCount={projectsCount}
      sessionsCount={sessionsCount}
      kpiFinancials={kpiFinancials}
      safePayments={safePayments}
      safeTodaySessions={safeTodaySessions}
      priorityOutreachLeads={priorityOutreachLeads}
      recentLeadsPreview={recentLeadsPreview}
      upcomingBookingsPreview={upcomingBookingsPreview}
      activeRetainersCount={activeRetainersCount}
      targetMRR={milestone.currentMonthlyTarget}
      funnelStages={funnelStages}
      clientHealthData={clientHealthData}
      totalContractValue={totalContractValue}
      recentLogs={recentLogs}
    />
  )
}
