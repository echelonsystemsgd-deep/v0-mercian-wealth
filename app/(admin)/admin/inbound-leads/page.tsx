import { supabaseAdmin } from '@/lib/supabase/admin'
import { InboundLeadsClient, type ClosingDeskLead } from './inbound-leads-client'

export const dynamic = 'force-dynamic'
export const revalidate = 0

function isWebsiteBookingLead(source: string | null | undefined, hasSession: boolean): boolean {
  if (hasSession) return true
  const s = String(source || '').toLowerCase().trim()
  if (!s) return false
  return (
    s === 'website' ||
    s === 'frontend' ||
    s === 'audit_survey' ||
    s === 'website_review' ||
    s.includes('book') ||
    s.includes('contact') ||
    s.includes('inbound') ||
    s.includes('consultation') ||
    s.includes('qualify')
  )
}

const CLOSING_STATUSES = new Set(['Replied', 'Call Booked', 'Proposal Sent', 'Won'])

export default async function InboundWebsiteLeadsPage() {
  if (!supabaseAdmin) {
    return <InboundLeadsClient initialLeads={[]} initialError="Supabase admin client unavailable." />
  }

  const [{ data: rawLeads, error: leadsErr }, { data: rawSessions }] = await Promise.all([
    supabaseAdmin
      .from('leads')
      .select(
        'id, name, business_name, email, phone, website, status, source, tier, service_interested, notes, primary_pain_point_label, scraped_metadata, created_at, updated_at'
      )
      .eq('is_archived', false)
      .neq('status', 'Spam')
      .neq('status', 'Lost')
      .order('updated_at', { ascending: false })
      .limit(500),
    supabaseAdmin
      .from('strategy_sessions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100),
  ])

  if (leadsErr) {
    return <InboundLeadsClient initialLeads={[]} initialError={leadsErr.message} />
  }

  const sessionByEmail = new Map<string, any>()
  const sessionByLeadId = new Map<string, any>()
  for (const s of rawSessions || []) {
    if (s.lead_id && !sessionByLeadId.has(s.lead_id)) sessionByLeadId.set(s.lead_id, s)
    const em = String(s.email || s.client_email || '').toLowerCase().trim()
    if (em && !sessionByEmail.has(em)) sessionByEmail.set(em, s)
  }

  const closingLeads: ClosingDeskLead[] = (rawLeads || [])
    .filter((l: any) => {
      const hasSession =
        sessionByLeadId.has(l.id) ||
        (l.email ? sessionByEmail.has(String(l.email).toLowerCase().trim()) : false)
      return isWebsiteBookingLead(l.source, hasSession) || CLOSING_STATUSES.has(String(l.status || ''))
    })
    .map((l: any) => {
      const session =
        sessionByLeadId.get(l.id) ||
        (l.email ? sessionByEmail.get(String(l.email).toLowerCase().trim()) : null)
      const meta = (l.scraped_metadata || {}) as Record<string, any>
      const isWeb = isWebsiteBookingLead(l.source, Boolean(session))
      const scheduledAt = session?.scheduled_at || session?.session_date || null
      const category: ClosingDeskLead['category'] =
        l.status === 'Call Booked' || Boolean(scheduledAt)
          ? 'call_booked'
          : !isWeb
          ? 'warm_reply'
          : 'website_enquiry'

      return {
        id: String(l.id),
        name: l.name || l.business_name || 'Website Visitor',
        business_name: l.business_name || '',
        email: l.email || '',
        phone: l.phone || '',
        website: l.website || '',
        status: l.status || 'New',
        source: l.source || (session ? 'booking_form' : 'website'),
        category,
        tier: l.tier || meta.pricing_short_label || null,
        estimated_value_gbp: Number(meta.estimated_value_gbp || 0),
        audit_friction: l.primary_pain_point_label || meta.observable_problem || null,
        service_interested: l.service_interested || session?.service_type || null,
        notes: l.notes || session?.notes || '',
        created_at: l.created_at,
        updated_at: l.updated_at || l.created_at,
        scheduled_at: scheduledAt,
      }
    })

  return <InboundLeadsClient initialLeads={closingLeads} />
}
