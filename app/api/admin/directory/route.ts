import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'

function isAuthorizedAdminEmail(email?: string | null): boolean {
  if (!email) return false
  const normalized = email.toLowerCase()
  return (
    normalized === 'deepgurtej28@gmail.com' ||
    normalized === 'gslegacywealth@gmail.com' ||
    normalized.endsWith('@mercianwealth.com')
  )
}

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { data: callerProfile } = await supabase
      .from('profiles')
      .select('role, is_suspended')
      .eq('id', user.id)
      .maybeSingle()

    const isAdmin = callerProfile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
    if (!isAdmin || callerProfile?.is_suspended) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const db = supabaseAdmin || supabase

    const [profilesRes, projectsRes, sessionsRes, leadsRes, messagesRes, actionsRes] =
      await Promise.allSettled([
        db.from('profiles').select('*').order('created_at', { ascending: false }),
        db.from('projects').select('*'),
        db.from('strategy_sessions').select(`
          id, client_id, lead_id, scheduled_at, status, notes,
          session_categories(name)
        `),
        db.from('leads').select('*'),
        db.from('messages').select('id, project_id, sender_id, created_at, is_read'),
        db
          .from('project_action_requests')
          .select('id, project_id, title, description, status, client_response, submitted_at, created_at'),
      ])

    const extract = (res: PromiseSettledResult<any>) =>
      res.status === 'fulfilled' && !res.value.error ? res.value.data ?? [] : []

    return NextResponse.json({
      currentUserId: user.id,
      profiles: extract(profilesRes),
      projects: extract(projectsRes),
      sessions: extract(sessionsRes),
      leads: extract(leadsRes),
      messages: extract(messagesRes),
      actionRequests: extract(actionsRes),
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load directory' },
      { status: 500 }
    )
  }
}
