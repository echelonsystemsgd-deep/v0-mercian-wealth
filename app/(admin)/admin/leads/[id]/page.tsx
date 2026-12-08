import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { LeadWorkspaceClient } from './lead-workspace-client'

export const dynamic = 'force-dynamic'

export default async function LeadWorkspacePage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const db = supabaseAdmin || supabase

  // Fetch lead, sessions, and activity logs in parallel (1 round-trip instead of 3)
  const [leadRes, sessionsRes, activitiesRes] = await Promise.allSettled([
    db.from('leads').select('*').eq('id', id).maybeSingle(),
    db
      .from('strategy_sessions')
      .select('*')
      .eq('lead_id', id)
      .order('scheduled_at', { ascending: false }),
    db
      .from('activity_logs')
      .select('*')
      .eq('target_id', id)
      .eq('target_table', 'leads')
      .order('created_at', { ascending: false })
      .limit(50),
  ])

  const lead = leadRes.status === 'fulfilled' ? leadRes.value.data : null
  if (!lead) redirect('/admin/leads')

  const sessions = sessionsRes.status === 'fulfilled' ? (sessionsRes.value.data || []) : []
  const activities = activitiesRes.status === 'fulfilled' ? (activitiesRes.value.data || []) : []

  return (
    <LeadWorkspaceClient
      lead={lead}
      sessions={sessions}
      activities={activities}
    />
  )
}
