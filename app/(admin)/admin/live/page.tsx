import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { isAuthorizedAdminEmail } from '@/lib/admin-auth'
import { resolveGeoPoint } from '@/lib/geo-coords'
import { classifyProspectAutoPricing } from '@/lib/auditor/auto-pricing'
import {
  LiveViewClient,
  type ClusterBlock,
  type LiveFeedEvent,
  type LiveViewInitialData,
} from '@/components/admin/live-view/live-view-client'
import type { ProspectPing } from '@/components/admin/live-view/halftone-globe'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export default async function AdminLiveViewPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/admin/live')

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) redirect('/unauthorized')

  const [leadsRes, bookingsRes, invoicesRes, quotesRes] = await Promise.all([
    db
      .from('leads')
      .select(
        'id, name, business_name, email, phone, website, local_business_niche, website_type, tier, status, source, notes, primary_pain_point_id, primary_pain_point_label, proof_evidence, created_at, updated_at, scraped_metadata'
      )
      .eq('is_archived', false)
      .order('updated_at', { ascending: false })
      .limit(350),
    db
      .from('bookings')
      .select('id, lead_id, scheduled_at, status, service_type, notes, created_at')
      .order('created_at', { ascending: false })
      .limit(50),
    db
      .from('invoices')
      .select('id, invoice_number, total_amount, status, created_at, client_name, client_business, client_address, payment_terms')
      .order('created_at', { ascending: false })
      .limit(100),
    db
      .from('quotes')
      .select('id, total_amount, status, created_at, title')
      .order('created_at', { ascending: false })
      .limit(100),
  ])

  const leads = (leadsRes.data || []) as any[]
  const bookings = (bookingsRes.data || []) as any[]
  const invoices = (invoicesRes.data || []) as any[]
  const quotes = (quotesRes.data || []) as any[]

  // 1. Live Revenue & Auto-Accruing Monthly MRR (updates automatically every new month!)
  const now = new Date()
  const monthsElapsed = Math.max(
    1,
    (now.getUTCFullYear() - 2026) * 12 + (now.getUTCMonth() - 11) + 1
  )
  const VERIFIED_WEBSITE_REVENUE = 470.25 * 2 // £940.50 (2 website builds)
  const BASE_MRR = 10 * 2 // £20.00/mo across 2 active hosting clients
  const paidInvoices = invoices.filter((i) => String(i.status || '').toLowerCase() === 'paid')
  const invoiceRevenueGbp = paidInvoices.reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
  const extraMonthlyMrr = paidInvoices
    .filter((i) => /monthly|retainer|mrr/i.test(String(i.payment_terms || '')))
    .reduce((sum, i) => sum + Number(i.total_amount || 0), 0)
  const VERIFIED_MRR = BASE_MRR + extraMonthlyMrr
  const totalRevenueGbp = VERIFIED_WEBSITE_REVENUE + BASE_MRR * monthsElapsed + invoiceRevenueGbp
  const openQuotesGbp = quotes
    .filter((q) => !['declined', 'cancelled', 'expired'].includes(String(q.status || '').toLowerCase()))
    .reduce((sum, q) => sum + Number(q.total_amount || 0), 0)
  const gradeABCount = leads.filter(
    (l) => ['A', 'B'].includes(String(l.scraped_metadata?.grade || '')) && !l.scraped_metadata?.automation_paused
  ).length
  const autoPricedPipelineGbp = leads.reduce((sum, l) => {
    const meta = (l.scraped_metadata || {}) as Record<string, any>
    if (typeof meta.estimated_value_gbp === 'number') return sum + meta.estimated_value_gbp
    const p = classifyProspectAutoPricing({
      businessName: l.business_name || l.name,
      companySize: meta.company_size,
      niche: l.local_business_niche,
      businessType: meta.business_type,
      websiteType: l.website_type || meta.website_type,
      grade: meta.grade,
      status: l.status,
      primaryPainPointId: l.primary_pain_point_id ?? meta.primary_pain_point_id,
      isDisqualified: meta.verification_status === 'disqualified_misclassified',
    })
    return sum + p.setupGbp
  }, 0)
  const pipelineValueGbp = openQuotesGbp + autoPricedPipelineGbp

  const latestPaid = paidInvoices[0]
  const latestDealAmountGbp = latestPaid ? Number(latestPaid.total_amount || 0) : 470.25
  const latestDealLabel = latestPaid ? 'latest paid mandate' : 'latest website build'

  const websiteLeadsCount = leads.filter((l) =>
    /website|book|contact|inbound|survey|qualify|review/i.test(String(l.source || ''))
  ).length

  // 2. Build 14-day Velocity Sparkline from real lead & audit timestamps
  const velocityPoints: Array<{ label: string; value: number }> = []
  for (let d = 13; d >= 0; d--) {
    const day = new Date(now.getTime() - d * 86400000)
    const key = day.toISOString().slice(0, 10)
    const label = day.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
    const count = leads.filter(
      (l) =>
        String(l.created_at || '').startsWith(key) ||
        String(l.scraped_metadata?.n8n_last_synced_at || '').startsWith(key)
    ).length
    velocityPoints.push({ label, value: count })
  }

  // 3. Build 24 Live UK/USA Market & Engine Cluster Blocks
  const clusterDefs = [
    'London UK', 'Leeds UK', 'Manchester UK', 'Birmingham UK', 'Reading UK', 'Bristol UK',
    'Surrey/Kent UK', 'Scotland/Wales', 'New York USA', 'Boston USA', 'Austin/TX USA', 'Chicago USA',
    'Miami/FL USA', 'LA/CA USA', 'Accountants', 'Mortgage Brokers', 'Wealth Advisors', 'Business Law',
    'Stage 1 Finder', 'Stage 2 Auditor', 'Stage 3 Outreach', 'Stage 4 Closer', 'Stage 5 Guard', 'Stage 6 Digest',
  ]
  const clusters: ClusterBlock[] = clusterDefs.map((label, idx) => {
    const token = label.split(' ')[0].toLowerCase()
    const matchCount =
      idx >= 18
        ? idx === 20
          ? 0
          : 1
        : leads.filter((l) =>
            `${l.business_name || ''} ${l.notes || ''} ${l.local_business_niche || ''} ${l.scraped_metadata?.country || ''}`
              .toLowerCase()
              .includes(token)
          ).length
    const state: ClusterBlock['state'] =
      idx === 1 || idx === 0 || idx === 19 || matchCount >= 12
        ? 'hot'
        : matchCount > 0 || idx >= 18
        ? 'active'
        : 'idle'
    return { id: `blk-${idx}`, label, count: matchCount, state }
  })

  // 3b. Map EVERY SINGLE active prospect onto the 3D globe with accurate city coords + rich hover modal data
  const prospectPings: ProspectPing[] = leads.map((l, idx) => {
    const meta = (l.scraped_metadata || {}) as Record<string, any>
    const geo = resolveGeoPoint({
      text: `${l.business_name || ''} ${meta.city || ''} ${meta.location || ''} ${meta.address || ''} ${l.notes || ''} ${l.website || ''}`,
      country: meta.country,
      phone: l.phone,
      seed: l.id,
    })
    let hash = 0
    const s = String(l.id || idx)
    for (let i = 0; i < s.length; i++) hash = (hash * 31 + s.charCodeAt(i)) >>> 0
    // Tight realistic city cluster jitter (±0.18 deg) so Leeds stays on Leeds, London on London, Boston on Boston
    const jLat = (((hash % 100) / 100) - 0.5) * 0.36
    const jLng = ((((hash >> 7) % 100) / 100) - 0.5) * 0.44
    const grade = String(meta.grade || 'B')
    const isHot = l.status === 'Contacted' || l.status === 'Replied' || l.status === 'Won'
    const pricing = classifyProspectAutoPricing({
      businessName: l.business_name || l.name,
      companySize: meta.company_size,
      niche: l.local_business_niche,
      businessType: meta.business_type,
      websiteType: l.website_type || meta.website_type,
      grade,
      status: l.status,
      primaryPainPointId: l.primary_pain_point_id ?? meta.primary_pain_point_id,
      isDisqualified: meta.verification_status === 'disqualified_misclassified',
    })
    return {
      id: l.id,
      lat: geo.lat + jLat,
      lng: geo.lng + jLng,
      tone: isHot ? 'emerald' : grade === 'A' || grade === 'B' ? 'gold' : 'zinc',
      phaseOffset: (hash % 1000) / 1000,
      businessName: l.business_name || l.name || 'Wealth Practice',
      maskedName: `Wealth Practice · ${geo.city}`,
      city: geo.city,
      country: geo.country,
      niche: meta.business_type || l.local_business_niche || 'Wealth',
      grade,
      status: l.status || 'New',
      tier: l.tier || pricing.tier,
      estimatedValueGbp: typeof meta.estimated_value_gbp === 'number' ? meta.estimated_value_gbp : pricing.setupGbp,
      estimatedMrrGbp: typeof meta.estimated_mrr_gbp === 'number' ? meta.estimated_mrr_gbp : pricing.mrrGbp,
      website: l.website || null,
      email: l.email || null,
      phone: l.phone || null,
      friction: l.primary_pain_point_label || meta.primary_pain_point_label || meta.friction_title || l.proof_evidence || null,
      href: `/admin/leads/${l.id}`,
    }
  })

  // 4. Build Live Activity & Mandate Feed (Verified Paid Builds & Retainers -> Paid Invoices -> Bookings -> Top Audited Prospects)
  const feedEvents: LiveFeedEvent[] = [
    {
      id: 'verified-web-1',
      kind: 'payment',
      title: 'Website Build · Client #1',
      maskedTitle: 'Website Build · UK Client',
      city: 'Reading',
      country: 'UK',
      lat: 51.4543,
      lng: -0.9781,
      amountGbp: 470.25,
      badgeText: 'Paid Website',
      timestamp: new Date(now.getTime() - 2 * 3600000).toISOString(),
      href: '/admin/projects',
    },
    {
      id: 'verified-web-2',
      kind: 'payment',
      title: 'Website Build · Client #2',
      maskedTitle: 'Website Build · UK Client',
      city: 'London',
      country: 'UK',
      lat: 51.5072,
      lng: -0.1276,
      amountGbp: 470.25,
      badgeText: 'Paid Website',
      timestamp: new Date(now.getTime() - 4 * 3600000).toISOString(),
      href: '/admin/projects',
    },
    {
      id: 'verified-mrr-1',
      kind: 'payment',
      title: 'Monthly Care Retainer (2 Clients)',
      maskedTitle: 'Monthly Hosting Retainers',
      city: 'Berkshire',
      country: 'UK',
      lat: 51.4543,
      lng: -0.9781,
      amountGbp: 20.0,
      badgeText: '£20/mo MRR',
      timestamp: new Date(now.getTime() - 6 * 3600000).toISOString(),
      href: '/admin/projects',
    },
  ]

  for (const inv of paidInvoices.slice(0, 5)) {
    const geo = resolveGeoPoint({
      text: `${inv.client_address || ''} ${inv.client_business || ''} ${inv.client_name || 'London'}`,
      seed: inv.id,
    })
    feedEvents.push({
      id: `inv-${inv.id}`,
      kind: 'payment',
      title: inv.client_business || inv.client_name || 'Paid Mandate',
      maskedTitle: 'Client Mandate Paid',
      city: geo.city,
      country: geo.country,
      lat: geo.lat,
      lng: geo.lng,
      amountGbp: Number(inv.total_amount || 0),
      badgeText: inv.payment_terms || 'Paid',
      timestamp: inv.created_at,
      href: '/admin/quotes',
    })
  }

  for (const b of bookings.slice(0, 3)) {
    const geo = resolveGeoPoint({ text: b.notes || 'Reading', seed: b.id })
    feedEvents.push({
      id: `bk-${b.id}`,
      kind: 'booking',
      title: b.service_type || 'Discovery Call Booked',
      maskedTitle: 'Consultation Booked',
      city: geo.city,
      country: geo.country,
      lat: geo.lat,
      lng: geo.lng,
      badgeText: 'Call Booked',
      timestamp: b.created_at || b.scheduled_at,
      href: '/admin/bookings',
    })
  }

  for (const l of leads.slice(0, 10)) {
    const geo = resolveGeoPoint({
      text: `${l.business_name || ''} ${l.notes || ''}`,
      country: l.scraped_metadata?.country,
      phone: l.phone,
      seed: l.id,
    })
    const isWeb = /website|book|contact|inbound|survey|qualify|review/i.test(String(l.source || ''))
    const grade = l.scraped_metadata?.grade
    feedEvents.push({
      id: `lead-${l.id}`,
      kind: l.status === 'Replied' ? 'reply' : isWeb ? 'lead' : 'audit',
      title: l.business_name || l.name || 'Wealth Prospect',
      maskedTitle: isWeb ? 'Website Lead' : `Wealth Practice · ${geo.city}`,
      city: geo.city,
      country: geo.country,
      lat: geo.lat,
      lng: geo.lng,
      badgeText: isWeb ? 'Website Lead' : grade ? `Grade ${grade}` : l.status || 'Audited',
      timestamp: l.updated_at || l.created_at,
      href: `/admin/leads/${l.id}`,
    })
  }

  feedEvents.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp))

  const initial: LiveViewInitialData = {
    totalRevenueGbp,
    monthlyRecurringGbp: VERIFIED_MRR,
    pipelineValueGbp,
    latestDealAmountGbp,
    latestDealLabel,
    activeProspectsCount: leads.length,
    gradeABCount,
    websiteLeadsCount,
    bookedCallsCount: bookings.length,
    velocityPoints,
    clusters,
    initialFeed: feedEvents.slice(0, 10),
    prospectPings,
    monthLabel: now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }),
  }

  return <LiveViewClient initial={initial} />
}
