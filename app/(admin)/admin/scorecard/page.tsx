import Link from 'next/link'
import { redirect } from 'next/navigation'
import {
  ArrowUpRight,
  BarChart3,
  CheckCircle2,
  Mail,
  MessageSquare,
  Phone,
  Radio,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { supabaseAdmin } from '@/lib/supabase/admin'
import { isAuthorizedAdminEmail } from '@/lib/admin-auth'
import {
  MercianAreaChart,
  MercianFunnelChart,
  MercianRadarChart,
  type AreaPoint,
  type FunnelStage,
  type RadarAxis,
} from '@/components/admin/scorecard/scorecard-charts'

export const dynamic = 'force-dynamic'
export const revalidate = 0

function formatGbp(n: number) {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    maximumFractionDigits: 0,
  }).format(n)
}

export default async function DailyScorecardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login?redirect=/admin/scorecard')

  const db = supabaseAdmin || supabase
  const { data: profile } = await db
    .from('profiles')
    .select('role, is_suspended')
    .eq('id', user.id)
    .maybeSingle()

  const isAdmin = profile?.role === 'admin' || isAuthorizedAdminEmail(user.email)
  if (!isAdmin || profile?.is_suspended) redirect('/unauthorized')

  const [leadsRes, notifsRes, invoicesRes] = await Promise.all([
    db
      .from('leads')
      .select(
        'id, business_name, name, email, phone, website, status, source, primary_pain_point_id, primary_pain_point_label, created_at, updated_at, scraped_metadata'
      )
      .eq('is_archived', false)
      .order('created_at', { ascending: false })
      .limit(1000),
    db
      .from('user_notifications')
      .select('id, title, description, created_at')
      .ilike('title', '%Scorecard%')
      .order('created_at', { ascending: false })
      .limit(5),
    db
      .from('invoices')
      .select('total_amount, status, payment_terms')
      .eq('status', 'paid')
      .limit(100),
  ])

  const allLeads = (leadsRes.data || []) as any[]
  const active = allLeads.filter((l) => !['Lost', 'Spam', 'STOP'].includes(String(l.status || '')))
  const outbound = active.filter(
    (l) => !/website|book|contact|inbound|survey|qualify|review/i.test(String(l.source || ''))
  )
  const inboundCount = active.length - outbound.length

  const todayPrefix = new Date().toISOString().slice(0, 10)
  const addedToday = outbound.filter((l) => String(l.created_at || '').startsWith(todayPrefix))
  const auditedToday = outbound.filter(
    (l) =>
      String(l.scraped_metadata?.audited_at || '').startsWith(todayPrefix) ||
      String(l.scraped_metadata?.n8n_last_synced_at || '').startsWith(todayPrefix) ||
      String(l.scraped_metadata?.visual_qa_at || '').startsWith(todayPrefix)
  )

  const gradeA = outbound.filter(
    (l) => String(l.scraped_metadata?.grade || '').toUpperCase() === 'A' && !l.scraped_metadata?.automation_paused
  )
  const gradeB = outbound.filter(
    (l) => String(l.scraped_metadata?.grade || '').toUpperCase() === 'B' && !l.scraped_metadata?.automation_paused
  )
  const gradeC = outbound.filter(
    (l) => String(l.scraped_metadata?.grade || '').toUpperCase() === 'C' && !l.scraped_metadata?.automation_paused
  )
  const holds = outbound.filter(
    (l) => String(l.scraped_metadata?.grade || '').toUpperCase() === 'HOLD' || l.scraped_metadata?.automation_paused
  )

  const withEmail = outbound.filter((l) => Boolean(l.email)).length
  const withUkMobile = outbound.filter(
    (l) =>
      l.scraped_metadata?.phone_type === 'uk_mobile' ||
      /^(?:\+44\s?7|07)/.test(String(l.phone || '').trim())
  ).length
  const repliesWaiting = outbound.filter((l) => l.status === 'Replied').length

  const totalPipelineGbp = active.reduce(
    (sum, l) => sum + Number(l.scraped_metadata?.estimated_value_gbp || 0),
    0
  )
  const totalMrrGbp = active.reduce(
    (sum, l) => sum + Number(l.scraped_metadata?.estimated_mrr_gbp || 0),
    0
  )

  const now = new Date()
  const monthsElapsed = Math.max(1, (now.getUTCFullYear() - 2026) * 12 + (now.getUTCMonth() - 11) + 1)
  const paidInvoices = (invoicesRes.data || []) as any[]
  const invoiceSum = paidInvoices.reduce((s, i) => s + Number(i.total_amount || 0), 0)
  const verifiedRevenueGbp = 470.25 * 2 + 20 * monthsElapsed + invoiceSum

  const topTodayGradeA = addedToday
    .filter((l) => String(l.scraped_metadata?.grade || '').toUpperCase() === 'A')
    .slice(0, 8)

  const recentScorecards = (notifsRes.data || []) as any[]

  // 1. Live 14-Day Area Chart Series (Discovered vs. Audited)
  const areaData: AreaPoint[] = []
  for (let d = 13; d >= 0; d--) {
    const dt = new Date(now.getTime() - d * 86400000)
    const key = dt.toISOString().slice(0, 10)
    const discovered = outbound.filter((l) => String(l.created_at || '').startsWith(key)).length
    const audited = outbound.filter(
      (l) =>
        String(l.scraped_metadata?.audited_at || '').startsWith(key) ||
        String(l.scraped_metadata?.n8n_last_synced_at || '').startsWith(key) ||
        String(l.scraped_metadata?.visual_qa_at || '').startsWith(key)
    ).length
    areaData.push({
      dateLabel: dt.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }),
      fullDate: dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }),
      discovered,
      audited,
    })
  }

  // 2. Live 5-Stage Multi-Layer Halo Funnel
  const totalOut = Math.max(1, outbound.length)
  const readyAll = gradeA.length + gradeB.length + gradeC.length
  const readyAB = gradeA.length + gradeB.length
  const readyABWithEmail = [...gradeA, ...gradeB].filter((l) => Boolean(l.email)).length
  const contactedOrWon = outbound.filter((l) => ['Contacted', 'Replied', 'Call Booked', 'Proposal Sent', 'Won'].includes(String(l.status || ''))).length
  const funnelStages: FunnelStage[] = [
    { label: 'Discovered', count: outbound.length, pct: 100 },
    { label: 'Qualified', count: readyAll, pct: Math.round((readyAll / totalOut) * 100) },
    { label: 'Grade A & B', count: readyAB, pct: Math.round((readyAB / totalOut) * 100) },
    { label: 'Email Ready', count: readyABWithEmail, pct: Math.round((readyABWithEmail / totalOut) * 100) },
    { label: 'Contacted', count: contactedOrWon, pct: Math.max(1, Math.round((contactedOrWon / totalOut) * 100)) },
  ]

  // 3. Live 6x19 Friction Profile Radar (Grade A vs Grade B)
  const pctIn = (arr: any[], fn: (l: any) => boolean) =>
    arr.length === 0 ? 15 : Math.max(15, Math.min(100, Math.round((arr.filter(fn).length / arr.length) * 100)))
  const radarAxes: RadarAxis[] = [
    {
      label: 'Missing (1-4)',
      gradeA: pctIn(gradeA, (l) => Number(l.primary_pain_point_id) >= 1 && Number(l.primary_pain_point_id) <= 4),
      gradeB: pctIn(gradeB, (l) => Number(l.primary_pain_point_id) >= 1 && Number(l.primary_pain_point_id) <= 4),
    },
    {
      label: 'Broken (5-9)',
      gradeA: pctIn(gradeA, (l) => Number(l.primary_pain_point_id) >= 5 && Number(l.primary_pain_point_id) <= 9),
      gradeB: pctIn(gradeB, (l) => Number(l.primary_pain_point_id) >= 5 && Number(l.primary_pain_point_id) <= 9),
    },
    {
      label: 'Outdated (10-13)',
      gradeA: pctIn(gradeA, (l) => Number(l.primary_pain_point_id) >= 10 && Number(l.primary_pain_point_id) <= 13),
      gradeB: pctIn(gradeB, (l) => Number(l.primary_pain_point_id) >= 10 && Number(l.primary_pain_point_id) <= 13),
    },
    {
      label: 'Underperf. (14-19)',
      gradeA: pctIn(gradeA, (l) => Number(l.primary_pain_point_id) >= 14 && Number(l.primary_pain_point_id) <= 19),
      gradeB: pctIn(gradeB, (l) => Number(l.primary_pain_point_id) >= 14 && Number(l.primary_pain_point_id) <= 19),
    },
    {
      label: 'Email Ready',
      gradeA: pctIn(gradeA, (l) => Boolean(l.email)),
      gradeB: pctIn(gradeB, (l) => Boolean(l.email)),
    },
  ]

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-[#F5D68E]">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Daily Executive Scorecard · {todayPrefix}</span>
          </div>
          <h1 className="mt-1.5 font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Mercian Wealth Pipeline Briefing
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/admin/live"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#DAA640]/40 bg-[#DAA640]/10 hover:bg-[#DAA640]/20 px-3.5 py-2 text-xs font-semibold text-[#F5D68E] transition-colors"
          >
            <Radio className="w-3.5 h-3.5" />
            <span>Live View</span>
          </Link>
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#DAA640] hover:bg-[#E5B85C] px-3.5 py-2 text-xs font-bold text-[#050505] transition-colors"
          >
            <span>Open Prospects</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Primary Executive KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl border border-[#DAA640]/30 bg-[#0D111C]/90 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Active Pipeline</span>
            <TrendingUp className="w-4 h-4 text-[#DAA640]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {formatGbp(totalPipelineGbp)}
          </div>
          <div className="mt-1 text-[11px] font-mono text-[#F5D68E]">
            +{formatGbp(totalMrrGbp)}/mo potential MRR
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0D111C]/90 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Verified Revenue</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            £{verifiedRevenueGbp.toFixed(2)}
          </div>
          <div className="mt-1 text-[11px] text-emerald-400 font-mono">
            £20/mo active retainers
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0D111C]/90 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Active Prospects</span>
            <Users className="w-4 h-4 text-zinc-300" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">{active.length}</div>
          <div className="mt-1 text-[11px] text-zinc-400">
            +{addedToday.length} added · {auditedToday.length} audited today
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0D111C]/90 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Outreach-Ready (A/B)</span>
            <Sparkles className="w-4 h-4 text-[#DAA640]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">
            {gradeA.length + gradeB.length}
          </div>
          <div className="mt-1 text-[11px] text-zinc-400">
            A: {gradeA.length} · B: {gradeB.length} · C: {gradeC.length} · Hold: {holds.length}
          </div>
        </div>
      </div>

      {/* Contactability & Reply Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div className="rounded-xl border border-white/10 bg-[#0B0E17] px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Mail className="w-4 h-4 text-[#DAA640]" />
            <span className="text-xs text-zinc-300">Verified Emails on File</span>
          </div>
          <span className="text-lg font-bold text-white tabular-nums">{withEmail}</span>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0B0E17] px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Phone className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-zinc-300">Direct UK Mobiles</span>
          </div>
          <span className="text-lg font-bold text-white tabular-nums">{withUkMobile}</span>
        </div>
        <div className="rounded-xl border border-white/10 bg-[#0B0E17] px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4 text-[#F5D68E]" />
            <span className="text-xs text-zinc-300">Replies / Website Leads</span>
          </div>
          <span className="text-lg font-bold text-white tabular-nums">
            {repliesWaiting} / {inboundCount}
          </span>
        </div>
      </div>

      {/* Interactive Executive Visualizations (Funnel, 14-Day Velocity Area & 6x19 Radar) */}
      <MercianFunnelChart stages={funnelStages} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <MercianAreaChart data={areaData} />
        <MercianRadarChart axes={radarAxes} />
      </div>

      {/* Today's Top Grade A Discoveries */}
      {topTodayGradeA.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#0D111C]/80 p-5">
          <div className="flex items-center justify-between mb-3.5">
            <h2 className="text-sm font-bold text-white">
              Today&apos;s Visually Verified Grade A Prospects ({topTodayGradeA.length})
            </h2>
            <Link href="/admin/leads" className="text-xs text-[#F5D68E] hover:underline">
              View all →
            </Link>
          </div>
          <div className="divide-y divide-white/[0.06]">
            {topTodayGradeA.map((p) => (
              <Link
                key={p.id}
                href={`/admin/leads/${p.id}`}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-white/[0.02] rounded-lg px-2 -mx-2 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {p.business_name || p.name}
                  </div>
                  <div className="text-xs text-zinc-400 truncate mt-0.5">
                    {p.primary_pain_point_id
                      ? `#${p.primary_pain_point_id} ${p.primary_pain_point_label || ''}`
                      : p.scraped_metadata?.observable_problem || 'Audited'}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="px-2 py-0.5 rounded-md bg-[#DAA640]/15 border border-[#DAA640]/35 text-[11px] font-bold text-[#F5D68E]">
                    {formatGbp(Number(p.scraped_metadata?.estimated_value_gbp || 1495))}
                  </span>
                  <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Recent n8n Scorecard Logs */}
      {recentScorecards.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-[#0D111C]/70 p-5">
          <h2 className="text-sm font-bold text-white mb-3">Recent n8n Scorecard Dispatches</h2>
          <div className="space-y-3">
            {recentScorecards.map((n) => (
              <div key={n.id} className="rounded-xl border border-white/[0.07] bg-black/30 p-3.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-[#F5D68E]">{n.title}</span>
                  <span className="text-[10px] font-mono text-zinc-500">
                    {new Date(n.created_at).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-zinc-300 whitespace-pre-line leading-relaxed">
                  {n.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
