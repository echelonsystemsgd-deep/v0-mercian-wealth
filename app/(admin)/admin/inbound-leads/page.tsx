import { supabaseAdmin } from '@/lib/supabase/admin'
import { InboundLeadsClient, type WebsiteBookingLead } from './inbound-leads-client'

export const dynamic = 'force-dynamic'

function isWebsiteBookingLead(source: string | null | undefined, hasBooking: boolean): boolean {
  if (hasBooking) return true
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

export default async function InboundWebsiteLeadsPage() {
  if (!supabaseAdmin) {
    return <InboundLeadsClient initialLeads={[]} initialError="Supabase admin client unavailable." />
  }

  const [{ data: rawLeads, error: leadsErr }, { data: rawBookings }] = await Promise.all([
    supabaseAdmin
      .from('leads')
      .select('id, name, business_name, email, phone, website, status, source, tier, service_interested, notes, created_at, updated_at')
      .eq('is_archived', false)
      .order('created_at', { ascending: false })
      .limit(400),
    supabaseAdmin
      .from('bookings')
      .select('id, lead_id, scheduled_at, status, service_type, notes, created_at')
      .order('scheduled_at', { ascending: false })
      .limit(200),
  ])

  if (leadsErr) {
    return <InboundLeadsClient initialLeads={[]} initialError={leadsErr.message} />
  }

  const bookingByLeadId = new Map<string, any>()
  for (const b of rawBookings || []) {
    if (b.lead_id && !bookingByLeadId.has(b.lead_id)) {
      bookingByLeadId.set(b.lead_id, b)
    }
  }

  const websiteLeads: WebsiteBookingLead[] = (rawLeads || [])
    .filter((l: any) => isWebsiteBookingLead(l.source, bookingByLeadId.has(l.id)))
    .map((l: any) => {
      const booking = bookingByLeadId.get(l.id)
      return {
        id: l.id,
        name: l.name || 'Website Visitor',
        business_name: l.business_name || '',
        email: l.email || '',
        phone: l.phone || '',
        website: l.website || '',
        status: l.status || 'New',
        source: l.source || (booking ? 'website_booking' : 'website'),
        tier: l.tier || null,
        service_interested: l.service_interested || booking?.service_type || null,
        notes: l.notes || booking?.notes || null,
        created_at: l.created_at,
        booking_id: booking?.id || null,
        scheduled_at: booking?.scheduled_at || null,
        booking_status: booking?.status || null,
      }
    })

  return <InboundLeadsClient initialLeads={websiteLeads} />
}
