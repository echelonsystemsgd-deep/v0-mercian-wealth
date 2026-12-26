'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Link from 'next/link'
import {
  Bell,
  BellOff,
  Calendar,
  Eye,
  EyeOff,
  Maximize2,
  Minimize2,
  Radio,
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
  Zap,
  Receipt,
  CheckCircle2,
  ArrowUpRight,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  playAuditTick,
  playLeadTriad,
  playPaymentChime,
  playReplyPing,
  unlockLiveViewAudio,
} from '@/lib/live-view-audio'
import { resolveGeoPoint } from '@/lib/geo-coords'
import { HalftoneGlobe, type GlobePin } from './halftone-globe'

export interface LiveFeedEvent {
  id: string
  kind: 'payment' | 'booking' | 'lead' | 'reply' | 'audit'
  title: string
  maskedTitle: string
  city: string
  country: string
  lat: number
  lng: number
  amountGbp?: number | null
  badgeText: string
  timestamp: string
  href?: string
  isTest?: boolean
}

export interface ClusterBlock {
  id: string
  label: string
  count: number
  state: 'idle' | 'active' | 'hot'
}

export interface LiveViewInitialData {
  totalRevenueGbp: number
  pipelineValueGbp: number
  latestDealAmountGbp: number
  latestDealLabel: string
  activeProspectsCount: number
  gradeABCount: number
  websiteLeadsCount: number
  bookedCallsCount: number
  velocityPoints: Array<{ label: string; value: number }>
  clusters: ClusterBlock[]
  initialFeed: LiveFeedEvent[]
  monthLabel: string
}

function formatGbp(amount: number): string {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - Date.parse(iso)) / 1000))
  if (diffSec < 60) return `${diffSec}s ago`
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin}m ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  return `${Math.floor(diffHr / 24)}d ago`
}

export function LiveViewClient({ initial }: { initial: LiveViewInitialData }) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [heroMode, setHeroMode] = useState<'revenue' | 'pipeline'>('revenue')
  const [revenueGbp, setRevenueGbp] = useState(initial.totalRevenueGbp)
  const [pipelineGbp, setPipelineGbp] = useState(initial.pipelineValueGbp)
  const [latestDelta, setLatestDelta] = useState({
    amount: initial.latestDealAmountGbp,
    label: initial.latestDealLabel,
  })
  const [activeProspects, setActiveProspects] = useState(initial.activeProspectsCount)
  const [websiteLeads, setWebsiteLeads] = useState(initial.websiteLeadsCount)
  const [bookedCalls, setBookedCalls] = useState(initial.bookedCallsCount)
  const [feed, setFeed] = useState<LiveFeedEvent[]>(initial.initialFeed)
  const [focusTarget, setFocusTarget] = useState<{ lat: number; lng: number; nonce: number } | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [desktopNotifs, setDesktopNotifs] = useState(false)
  const [privacyMode, setPrivacyMode] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [banner, setBanner] = useState<{ title: string; sub: string; href?: string } | null>(null)
  const [hoveredCluster, setHoveredCluster] = useState<ClusterBlock | null>(null)
  const [, setTick] = useState(0)

  const soundRef = useRef(soundEnabled)
  soundRef.current = soundEnabled
  const notifRef = useRef(desktopNotifs)
  notifRef.current = desktopNotifs

  // Keep relative timestamps fresh every 30s
  useEffect(() => {
    const id = setInterval(() => setTick((t) => t + 1), 30000)
    return () => clearInterval(id)
  }, [])

  // Track browser fullscreen changes
  useEffect(() => {
    const onFs = () => setIsFullscreen(Boolean(document.fullscreenElement))
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const notifyEvent = useCallback((ev: LiveFeedEvent) => {
    setFeed((prev) => [ev, ...prev.filter((p) => p.id !== ev.id)].slice(0, 12))
    setFocusTarget({ lat: ev.lat, lng: ev.lng, nonce: Date.now() })
    setBanner({
      title: ev.isTest ? `[TEST PULSE] ${ev.title}` : ev.title,
      sub: `${ev.city}, ${ev.country} · ${ev.badgeText}`,
      href: ev.href,
    })
    setTimeout(() => setBanner(null), 5500)

    if (soundRef.current) {
      if (ev.kind === 'payment') playPaymentChime()
      else if (ev.kind === 'booking' || ev.kind === 'lead') playLeadTriad()
      else if (ev.kind === 'reply') playReplyPing()
      else playAuditTick()
    }

    if (
      notifRef.current &&
      typeof window !== 'undefined' &&
      'Notification' in window &&
      Notification.permission === 'granted' &&
      ev.kind !== 'audit'
    ) {
      new Notification(`Mercian Wealth · ${ev.badgeText}`, {
        body: `${ev.title} (${ev.city}, ${ev.country})`,
        icon: '/icon-192.png',
      })
    }
  }, [])

  // Real-time Supabase WebSocket subscriptions (leads, bookings, invoices)
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('mercian-live-view-stream')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'leads' },
        (payload: any) => {
          const row = payload.new || {}
          const geo = resolveGeoPoint({
            text: `${row.business_name || ''} ${row.notes || ''}`,
            country: row.scraped_metadata?.country,
            phone: row.phone,
            seed: row.id,
          })
          const src = String(row.source || '').toLowerCase()
          const isWeb = /website|book|contact|inbound|survey|qualify|review/.test(src)
          if (isWeb) setWebsiteLeads((c) => c + 1)
          else setActiveProspects((c) => c + 1)

          notifyEvent({
            id: `lead-${row.id}-${Date.now()}`,
            kind: isWeb ? 'lead' : 'audit',
            title: row.business_name || row.name || 'New Prospect',
            maskedTitle: isWeb ? 'New Website Lead' : 'UK/US Wealth Firm',
            city: geo.city,
            country: geo.country,
            lat: geo.lat,
            lng: geo.lng,
            badgeText: isWeb ? 'Website Lead' : 'Discovered',
            timestamp: row.created_at || new Date().toISOString(),
            href: `/admin/leads/${row.id}`,
          })
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'leads' },
        (payload: any) => {
          const row = payload.new || {}
          const old = payload.old || {}
          if (row.status === 'Replied' && old.status !== 'Replied') {
            const geo = resolveGeoPoint({
              text: `${row.business_name || ''} ${row.notes || ''}`,
              country: row.scraped_metadata?.country,
              phone: row.phone,
              seed: row.id,
            })
            notifyEvent({
              id: `reply-${row.id}-${Date.now()}`,
              kind: 'reply',
              title: row.business_name || row.name || 'Prospect Replied',
              maskedTitle: 'Wealth Prospect Reply',
              city: geo.city,
              country: geo.country,
              lat: geo.lat,
              lng: geo.lng,
              badgeText: 'Reply Received',
              timestamp: new Date().toISOString(),
              href: `/admin/leads/${row.id}`,
            })
          }
        }
      )
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'bookings' },
        (payload: any) => {
          const row = payload.new || {}
          setBookedCalls((c) => c + 1)
          const geo = resolveGeoPoint({ text: row.notes || 'London', seed: row.id })
          notifyEvent({
            id: `booking-${row.id}`,
            kind: 'booking',
            title: row.service_type || 'Consultation Booked',
            maskedTitle: 'Consultation Booked',
            city: geo.city,
            country: geo.country,
            lat: geo.lat,
            lng: geo.lng,
            badgeText: 'Call Booked',
            timestamp: row.created_at || new Date().toISOString(),
            href: '/admin/bookings',
          })
        }
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'invoices' },
        (payload: any) => {
          const row = payload.new || {}
          const old = payload.old || {}
          const becamePaid =
            String(row.status || '').toLowerCase() === 'paid' &&
            String(old.status || '').toLowerCase() !== 'paid'
          if (!becamePaid) return
          const amt = Number(row.amount || row.total_amount || 0)
          if (amt > 0) {
            setRevenueGbp((r) => r + amt)
            setLatestDelta({ amount: amt, label: 'latest mandate paid' })
          }
          const geo = resolveGeoPoint({ text: row.client_name || 'London', seed: row.id })
          notifyEvent({
            id: `inv-${row.id}-${Date.now()}`,
            kind: 'payment',
            title: row.client_name || row.title || 'Paid Mandate',
            maskedTitle: 'Client Mandate Paid',
            city: geo.city,
            country: geo.country,
            lat: geo.lat,
            lng: geo.lng,
            amountGbp: amt,
            badgeText: amt > 0 ? `+${formatGbp(amt)}` : 'Invoice Paid',
            timestamp: new Date().toISOString(),
            href: '/admin/quotes',
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [notifyEvent])

  const handleToggleSound = () => {
    const next = !soundEnabled
    if (next) {
      unlockLiveViewAudio()
      playReplyPing()
    }
    setSoundEnabled(next)
  }

  const handleToggleDesktopNotifs = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    if (desktopNotifs) {
      setDesktopNotifs(false)
      return
    }
    if (Notification.permission === 'granted') {
      setDesktopNotifs(true)
    } else {
      const perm = await Notification.requestPermission()
      if (perm === 'granted') setDesktopNotifs(true)
    }
  }

  const handleToggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await rootRef.current?.requestFullscreen().catch(() => {})
    } else {
      await document.exitFullscreen().catch(() => {})
    }
  }

  const handleTestPulse = () => {
    unlockLiveViewAudio()
    playPaymentChime()
    const sampleCities = [
      { city: 'London', country: 'UK', lat: 51.5072, lng: -0.1276 },
      { city: 'Boston', country: 'USA', lat: 42.3601, lng: -71.0589 },
      { city: 'Leeds', country: 'UK', lat: 53.8008, lng: -1.5491 },
      { city: 'Austin', country: 'USA', lat: 30.2672, lng: -97.7431 },
    ]
    const pick = sampleCities[Math.floor(Math.random() * sampleCities.length)]
    notifyEvent({
      id: `test-${Date.now()}`,
      kind: 'payment',
      title: 'Test Mandate Chime',
      maskedTitle: 'Test Mandate Chime',
      city: pick.city,
      country: pick.country,
      lat: pick.lat,
      lng: pick.lng,
      amountGbp: 1495,
      badgeText: 'TEST PULSE · £1,495',
      timestamp: new Date().toISOString(),
      isTest: true,
    })
  }

  const globePins: GlobePin[] = useMemo(() => {
    const seen = new Set<string>()
    const result: GlobePin[] = []
    for (const ev of feed) {
      const key = `${ev.city}-${ev.country}`
      if (seen.has(key)) continue
      seen.add(key)
      result.push({
        id: ev.id,
        city: ev.city,
        country: ev.country,
        lat: ev.lat,
        lng: ev.lng,
        label: ev.badgeText,
        valueText: ev.amountGbp ? `+${formatGbp(ev.amountGbp)}` : ev.badgeText,
        tone: ev.kind === 'payment' ? 'emerald' : ev.kind === 'booking' || ev.kind === 'lead' ? 'gold' : 'zinc',
        pulse: result.length < 3,
      })
      if (result.length >= 6) break
    }
    return result
  }, [feed])

  // Sparkline SVG path calculation
  const spark = useMemo(() => {
    const pts = initial.velocityPoints.length > 1 ? initial.velocityPoints : [{ label: 'Start', value: 0 }, { label: 'Now', value: 1 }]
    const maxV = Math.max(10, ...pts.map((p) => p.value))
    const w = 320
    const h = 92
    const coords = pts.map((p, i) => ({
      x: (i / (pts.length - 1)) * w,
      y: h - (p.value / maxV) * (h - 14) - 6,
    }))
    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
    const areaPath = `${linePath} L ${w} ${h} L 0 ${h} Z`
    return { linePath, areaPath, maxV, w, h }
  }, [initial.velocityPoints])

  const heroValue = heroMode === 'revenue' ? revenueGbp : pipelineGbp

  return (
    <div
      ref={rootRef}
      className="relative min-h-[calc(100vh-5rem)] rounded-2xl overflow-hidden bg-[radial-gradient(ellipse_at_50%_45%,rgba(20,27,42,0.95)_0%,rgba(8,9,14,0.98)_55%,#05060A_100%)] border border-white/10 p-4 sm:p-6 flex flex-col justify-between gap-5"
    >
      {/* Floating Live Event Banner */}
      {banner && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2.5 rounded-full bg-[#11131A]/95 border border-[#DAA640]/50 shadow-[0_0_30px_rgba(218,166,64,0.22)] backdrop-blur-xl">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping" />
          <div className="text-xs">
            <span className="font-semibold text-white">{banner.title}</span>
            <span className="text-zinc-400 ml-2">{banner.sub}</span>
          </div>
          {banner.href && (
            <Link
              href={banner.href}
              className="text-[11px] font-semibold text-[#F5D68E] hover:underline inline-flex items-center gap-0.5"
            >
              Open <ArrowUpRight className="w-3 h-3" />
            </Link>
          )}
        </div>
      )}

      {/* TOP COMMAND BAR */}
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-[#DAA640]/15 border border-[#DAA640]/40 flex items-center justify-center text-[#F5D68E] font-serif font-bold text-xs">
            MW
          </div>
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif text-base sm:text-lg font-bold tracking-wide text-white">
              MERCIAN WEALTH
            </span>
            <span className="text-zinc-600">|</span>
            <span className="text-sm font-medium text-zinc-300">Live View</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-[11px] font-mono font-semibold text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>LIVE</span>
            <span className="text-zinc-400 font-normal">· {initial.monthLabel}</span>
          </div>

          <button
            type="button"
            onClick={handleToggleSound}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              soundEnabled
                ? 'bg-[#DAA640]/15 border-[#DAA640]/45 text-[#F5D68E]'
                : 'bg-white/[0.04] border-white/10 text-zinc-400 hover:text-white'
            }`}
            title="Toggle synthesized chimes for leads, bookings & payments"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleDesktopNotifs}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              desktopNotifs
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                : 'bg-white/[0.04] border-white/10 text-zinc-400 hover:text-white'
            }`}
            title="Enable native OS notifications when tab is in background"
          >
            {desktopNotifs ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{desktopNotifs ? 'Alerts On' : 'Alerts'}</span>
          </button>

          <button
            type="button"
            onClick={() => setPrivacyMode((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              privacyMode
                ? 'bg-[#DAA640]/15 border-[#DAA640]/45 text-[#F5D68E]'
                : 'bg-white/[0.04] border-white/10 text-zinc-400 hover:text-white'
            }`}
            title="Mask client & firm names for filming Reels / VSLs"
          >
            {privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span className="hidden md:inline">{privacyMode ? 'VSL Mask On' : 'VSL Mask'}</span>
          </button>

          <button
            type="button"
            onClick={handleTestPulse}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-zinc-300 transition-colors"
            title="Test chime & globe ripple without touching database"
          >
            <Zap className="w-3.5 h-3.5 text-[#DAA640]" />
            <span className="hidden md:inline">Test Pulse</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DAA640]/15 hover:bg-[#DAA640]/25 border border-[#DAA640]/40 text-xs font-semibold text-[#F5D68E] transition-colors"
            title="Full-Screen Wall TV Mode"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span className="hidden sm:inline">{isFullscreen ? 'Exit TV' : 'TV Mode'}</span>
          </button>
        </div>
      </header>

      {/* 3-COLUMN ASYMMETRIC SHOPIFY LIVE VIEW GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch flex-1">
        {/* LEFT COLUMN (~30% = 4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-4">
          {/* Oversized Hero Metric */}
          <div className="rounded-xl bg-[#0F1118]/75 backdrop-blur-md border border-white/[0.08] p-5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-zinc-400">
                {heroMode === 'revenue' ? 'Total revenue & retainers' : 'Active pipeline value'}
              </span>
              <button
                type="button"
                onClick={() => setHeroMode((m) => (m === 'revenue' ? 'pipeline' : 'revenue'))}
                className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[#F5D68E] border border-white/10"
              >
                Switch to {heroMode === 'revenue' ? 'Pipeline' : 'Revenue'}
              </button>
            </div>
            <div className="mt-2 font-sans text-4xl sm:text-[42px] font-bold tracking-tight text-white tabular-nums leading-none">
              {formatGbp(heroValue)}
            </div>
            <div className="mt-2.5 flex items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-emerald-400 tabular-nums">
                +{formatGbp(latestDelta.amount)}
              </span>
              <span className="text-zinc-500">{latestDelta.label}</span>
            </div>
          </div>

          {/* 2-Up Stat Cards */}
          <div className="grid grid-cols-2 gap-3.5">
            <Link
              href="/admin/leads"
              className="rounded-xl bg-[#0F1118]/75 hover:border-[#DAA640]/35 backdrop-blur-md border border-white/[0.08] p-4 transition-colors"
            >
              <div className="text-xs text-zinc-400">Active prospects</div>
              <div className="mt-1.5 text-2xl font-bold text-white tabular-nums">{activeProspects}</div>
              <div className="mt-1 text-[11px] font-mono text-[#F5D68E]">
                {initial.gradeABCount} Grade A/B
              </div>
            </Link>
            <Link
              href="/admin/inbound-leads"
              className="rounded-xl bg-[#0F1118]/75 hover:border-[#DAA640]/35 backdrop-blur-md border border-white/[0.08] p-4 transition-colors"
            >
              <div className="text-xs text-zinc-400">Website leads &amp; calls</div>
              <div className="mt-1.5 text-2xl font-bold text-white tabular-nums">
                {websiteLeads + bookedCalls}
              </div>
              <div className="mt-1 text-[11px] font-mono text-emerald-400">
                {bookedCalls} booked · {websiteLeads} web
              </div>
            </Link>
          </div>

          {/* 24-Block Live Engine & Market Activity Strip */}
          <div className="rounded-xl bg-[#0F1118]/75 backdrop-blur-md border border-white/[0.08] p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-semibold text-white">
                  {initial.clusters.length} live market &amp; engine nodes
                </div>
                <div className="text-[11px] text-zinc-500">
                  {hoveredCluster
                    ? `${hoveredCluster.label}: ${hoveredCluster.count} active`
                    : 'UK + USA Wealth clusters & n8n V3.2 activity'}
                </div>
              </div>
              <Radio className="w-4 h-4 text-emerald-400" />
            </div>

            <div className="mt-3.5 grid grid-cols-12 gap-1.5">
              {initial.clusters.map((blk) => (
                <button
                  key={blk.id}
                  type="button"
                  onMouseEnter={() => setHoveredCluster(blk)}
                  onMouseLeave={() => setHoveredCluster(null)}
                  className={`h-6 rounded-[4px] transition-all hover:scale-110 ${
                    blk.state === 'hot'
                      ? 'bg-[#DAA640] shadow-[0_0_10px_rgba(218,166,64,0.55)]'
                      : blk.state === 'active'
                      ? 'bg-emerald-500/75 hover:bg-emerald-400'
                      : 'bg-emerald-950/70 border border-emerald-500/20'
                  }`}
                  title={`${blk.label}: ${blk.count}`}
                />
              ))}
            </div>
          </div>

          {/* Rolling Velocity Sparkline */}
          <div className="rounded-xl bg-[#0F1118]/75 backdrop-blur-md border border-white/[0.08] p-4 flex-1 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div className="text-sm font-semibold text-white">Pipeline &amp; audit velocity</div>
              <span className="text-[10px] font-mono text-zinc-500">Last 14 days</span>
            </div>

            <div className="relative flex items-end gap-3">
              <svg
                viewBox={`0 0 ${spark.w} ${spark.h}`}
                className="w-full h-24 overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="mwLiveGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#10B981" stopOpacity="0.32" />
                    <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {[0.25, 0.5, 0.75].map((r) => (
                  <line
                    key={r}
                    x1={0}
                    x2={spark.w}
                    y1={spark.h * r}
                    y2={spark.h * r}
                    stroke="rgba(255,255,255,0.06)"
                    strokeDasharray="3 3"
                  />
                ))}
                <path d={spark.areaPath} fill="url(#mwLiveGrad)" />
                <path
                  d={spark.linePath}
                  fill="none"
                  stroke="#34D399"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex flex-col justify-between h-24 text-[10px] font-mono text-zinc-500 text-right shrink-0">
                <span>{spark.maxV}</span>
                <span>{Math.round(spark.maxV / 2)}</span>
                <span>0</span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-[10px] font-mono text-zinc-500">
              <span>{initial.velocityPoints[0]?.label || '14d ago'}</span>
              <span className="text-emerald-400">Now</span>
            </div>
          </div>
        </div>

        {/* CENTER COLUMN (~40% = 4 cols) — 3D ROTATING HALFTONE GLOBE */}
        <div className="lg:col-span-4 flex flex-col items-center justify-center min-h-[380px]">
          <HalftoneGlobe pins={globePins} focusTarget={focusTarget} />
        </div>

        {/* RIGHT COLUMN (~30% = 4 cols) — STREAMING LIVE FEED */}
        <div className="lg:col-span-4 rounded-xl bg-[#0F1118]/75 backdrop-blur-md border border-white/[0.08] p-4 flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
            <div>
              <h2 className="text-sm font-semibold text-white">Recent mandates &amp; activity</h2>
              <p className="text-[11px] text-zinc-500">Real-time Supabase + n8n V3.2 stream</p>
            </div>
            <span className="text-[10px] font-mono uppercase tracking-wider text-[#F5D68E]">
              {feed.length} events
            </span>
          </div>

          <div className="mt-3 space-y-2 overflow-y-auto max-h-[540px] pr-1">
            {feed.length === 0 ? (
              <div className="py-12 text-center text-xs text-zinc-500">
                Waiting for live events…
              </div>
            ) : (
              feed.map((ev, idx) => {
                const isNewestHighlight = idx < 2
                const Icon =
                  ev.kind === 'payment'
                    ? Receipt
                    : ev.kind === 'booking'
                    ? Calendar
                    : ev.kind === 'lead'
                    ? UserCheck
                    : ev.kind === 'reply'
                    ? CheckCircle2
                    : Sparkles

                const displayTitle = privacyMode ? ev.maskedTitle : ev.title

                const rowContent = (
                  <div
                    className={`rounded-xl px-3.5 py-3 border transition-all flex items-center justify-between gap-3 ${
                      isNewestHighlight
                        ? 'bg-gradient-to-r from-[#DAA640]/18 via-[#DAA640]/10 to-transparent border-[#DAA640]/40'
                        : 'bg-white/[0.025] hover:bg-white/[0.05] border-white/[0.06]'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${
                          ev.kind === 'payment'
                            ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-400'
                            : isNewestHighlight
                            ? 'bg-[#DAA640]/20 border-[#DAA640]/45 text-[#F5D68E]'
                            : 'bg-white/5 border-white/10 text-zinc-300'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white truncate">
                          {displayTitle}
                        </div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {ev.city}, {ev.country}
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div
                        className={`text-xs font-mono font-bold tabular-nums ${
                          ev.kind === 'payment'
                            ? 'text-emerald-400'
                            : isNewestHighlight
                            ? 'text-[#F5D68E]'
                            : 'text-zinc-200'
                        }`}
                      >
                        {ev.amountGbp ? formatGbp(ev.amountGbp) : ev.badgeText}
                      </div>
                      <div className="text-[10px] font-mono text-zinc-500">
                        {formatRelativeTime(ev.timestamp)}
                      </div>
                    </div>
                  </div>
                )

                return ev.href ? (
                  <Link key={ev.id} href={ev.href} className="block">
                    {rowContent}
                  </Link>
                ) : (
                  <div key={ev.id}>{rowContent}</div>
                )
              })
            )}
          </div>
        </div>
      </div>

      {/* SUBTLE FOOTER */}
      <footer className="flex items-center justify-between text-[11px] font-mono text-zinc-500 pt-2 border-t border-white/[0.05]">
        <span>Mercian Wealth V3.2 · Live Supabase Realtime Telemetry</span>
        <span>All amounts in GBP</span>
      </footer>
    </div>
  )
}
