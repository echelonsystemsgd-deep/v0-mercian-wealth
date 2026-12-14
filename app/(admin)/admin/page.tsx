import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { CommandCenterCockpit } from '@/components/admin/command-center-cockpit'
import { calculateWealthMilestone } from '@/lib/wealth-milestones'
import { getHistoricalLeadStatusBaseline } from '@/lib/historical-lead-metrics'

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
  ] = await Promise.allSettled([
    db
      .from('leads')
      .select('id, status, created_at')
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

  // Derived lead & session counts + lifetime historical baseline from activity_logs
  const historicalBaseline = await getHistoricalLeadStatusBaseline(
    db,
    funnelLeads.map((l: any) => String(l.id))
  )
  const leadsCount = funnelLeads.length
  const sessionsCount = allScheduledSessions.length
  const freshLeadsCount = funnelLeads.filter((l) => l.status === 'New').length
  const contactedCount =
    funnelLeads.filter((l) => l.status === 'Contacted').length + (historicalBaseline.Contacted || 0)
  const activeCallBookedLeads = funnelLeads.filter((l) => l.status === 'Call Booked').length
  const bookedCount = Math.max(sessionsCount, activeCallBookedLeads)
  const proposalCount = funnelLeads.filter((l) => l.status === 'Proposal Sent').length
  const coldLeadsCount = funnelLeads.filter(
    (l) => l.status === 'New' && l.created_at && l.created_at < fortyEightHoursAgo
  ).length
  const imminentSessionCount = allScheduledSessions.filter(
    (s) => s.scheduled_at && s.scheduled_at >= now.toISOString() && s.scheduled_at <= oneHourFromNow
  ).length

  const wonCount =
    Math.max(
      funnelLeads.filter((l) => l.status === 'Won').length + (historicalBaseline.Won || 0),
      projectsFinancials.length
    )
  const totalOutreachPipeline = Math.max(freshLeadsCount + contactedCount + bookedCount + proposalCount + wonCount, 1)

  const funnelStages = [
    { label: 'Fresh Leads', shortLabel: 'Leads', count: totalOutreachPipeline, color: '#A1A1AA' },
    { label: 'WhatsApp Contacted', shortLabel: 'Contacted', count: contactedCount + bookedCount + proposalCount + wonCount, color: '#F59E0B' },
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

  const priorityOutreachLeads = rawFreshLeads
    .sort((a, b) => {
      const aClean = (a.phone || '').replace(/[^0-9]/g, '')
      const bClean = (b.phone || '').replace(/[^0-9]/g, '')
      const aMob = aClean.startsWith('447') || aClean.startsWith('07') ? 1 : 0
      const bMob = bClean.startsWith('447') || bClean.startsWith('07') ? 1 : 0
      if (aMob !== bMob) return bMob - aMob
      return 0
    })
    .slice(0, 4)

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
  const hasAlerts = totalUnreadMessages > 0 || totalSubmittedActionRequests > 0 || coldLeadsCount > 0 || imminentSessionCount > 0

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
      coldLeadsCount={coldLeadsCount}
      imminentSessionCount={imminentSessionCount}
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
