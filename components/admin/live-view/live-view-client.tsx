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
  Sparkles,
  UserCheck,
  Volume2,
  VolumeX,
  Upload,
  Receipt,
  CheckCircle2,
  ArrowUpRight,
  Plus,
  X,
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
import { HalftoneGlobe, type GlobePin, type ProspectPing } from './halftone-globe'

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
  monthlyRecurringGbp: number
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
  prospectPings: ProspectPing[]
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
  if (diffMin < 60) return `${diffMin} min${diffMin === 1 ? '' : 's'}`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr}h ago`
  return `${Math.floor(diffHr / 24)}d ago`
}

function useRollingNumber(target: number, durationMs = 650): number {
  const [display, setDisplay] = useState(target)
  const fromRef = useRef(target)

  useEffect(() => {
    const startVal = fromRef.current
    const diff = target - startVal
    if (Math.abs(diff) < 0.001) {
      setDisplay(target)
      return
    }
    const startTime = performance.now()
    let raf = 0
    const step = (now: number) => {
      const t = Math.min(1, (now - startTime) / durationMs)
      const eased = 1 - Math.pow(1 - t, 3)
      const cur = startVal + diff * eased
      fromRef.current = cur
      setDisplay(cur)
      if (t < 1) raf = requestAnimationFrame(step)
      else {
        fromRef.current = target
        setDisplay(target)
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [target, durationMs])

  return display
}

export function LiveViewClient({ initial }: { initial: LiveViewInitialData }) {
  const rootRef = useRef<HTMLDivElement | null>(null)
  const [heroMode, setHeroMode] = useState<'revenue' | 'pipeline'>('pipeline')
  const [heroFlash, setHeroFlash] = useState(false)
  const [revenueGbp, setRevenueGbp] = useState(initial.totalRevenueGbp)
  const [mrrGbp, setMrrGbp] = useState(initial.monthlyRecurringGbp)
  const [pipelineGbp, setPipelineGbp] = useState(initial.pipelineValueGbp)
  const [latestDelta, setLatestDelta] = useState({
    amount: initial.latestDealAmountGbp,
    label: initial.latestDealLabel,
  })
  const [activeProspects, setActiveProspects] = useState(initial.activeProspectsCount)
  const [websiteLeads, setWebsiteLeads] = useState(initial.websiteLeadsCount)
  const [bookedCalls, setBookedCalls] = useState(initial.bookedCallsCount)
  const [feed, setFeed] = useState<LiveFeedEvent[]>(initial.initialFeed)
  const [prospectPings, setProspectPings] = useState<ProspectPing[]>(initial.prospectPings)
  const [velocityPoints, setVelocityPoints] = useState(initial.velocityPoints)
  const [clusters, setClusters] = useState<ClusterBlock[]>(initial.clusters)
  const knownPingIdsRef = useRef<Set<string>>(new Set(initial.prospectPings.map((p) => p.id)))
  const knownRevRef = useRef<number>(initial.totalRevenueGbp)
  const activeProspectsRef = useRef<number>(initial.activeProspectsCount)
  activeProspectsRef.current = activeProspects
  const replayingRef = useRef<boolean>(false)
  const inFlightRef = useRef<boolean>(false)
  const lastSigRef = useRef<string>(
    `${initial.activeProspectsCount}|${initial.pipelineValueGbp}|${initial.totalRevenueGbp}|${initial.websiteLeadsCount}|${initial.bookedCallsCount}|${initial.prospectPings[0]?.id || ''}`
  )
  const bannerTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const [focusTarget, setFocusTarget] = useState<{ lat: number; lng: number; nonce: number } | null>(null)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [desktopNotifs, setDesktopNotifs] = useState(true)
  const [privacyMode, setPrivacyMode] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [cssFullscreen, setCssFullscreen] = useState(false)
  const [banner, setBanner] = useState<{ title: string; sub: string; href?: string } | null>(null)
  const [hoveredCluster, setHoveredCluster] = useState<ClusterBlock | null>(null)
  const [saleModalOpen, setSaleModalOpen] = useState(false)
  const [saleForm, setSaleForm] = useState({
    clientName: '',
    city: 'London, UK',
    amount: '1495',
    saleType: 'One-Off Build',
  })
  const [savingSale, setSavingSale] = useState(false)
  const [monthLabel, setMonthLabel] = useState(initial.monthLabel)
  const [, setTick] = useState(0)

  const soundRef = useRef(soundEnabled)
  soundRef.current = soundEnabled
  const notifRef = useRef(desktopNotifs)
  notifRef.current = desktopNotifs

  // Persist Alerts & Sound preferences in localStorage and auto-unlock audio on first interaction
  useEffect(() => {
    try {
      const savedSound = localStorage.getItem('mw_live_sound')
      if (savedSound === 'false') setSoundEnabled(false)
      const savedAlerts = localStorage.getItem('mw_live_alerts')
      if (savedAlerts === 'false') {
        setDesktopNotifs(false)
      } else if (typeof window !== 'undefined' && 'Notification' in window) {
        if (Notification.permission === 'default') {
          Notification.requestPermission().then((p) => {
            setDesktopNotifs(p === 'granted')
          }).catch(() => {})
        } else if (Notification.permission === 'denied') {
          setDesktopNotifs(false)
        }
      }
    } catch {}

    const unlockOnce = () => {
      if (soundRef.current) unlockLiveViewAudio()
    }
    window.addEventListener('pointerdown', unlockOnce, { once: true })
    window.addEventListener('touchend', unlockOnce, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlockOnce)
      window.removeEventListener('touchend', unlockOnce)
    }
  }, [])

  useEffect(() => {
    const id = setInterval(() => {
      setTick((t) => t + 1)
      setMonthLabel(new Date().toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }))
    }, 30000)
    return () => clearInterval(id)
  }, [])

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
    if (bannerTimerRef.current) clearTimeout(bannerTimerRef.current)
    bannerTimerRef.current = setTimeout(() => setBanner(null), 5500)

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

  // Real-time Supabase WebSocket subscriptions (Won/Replied updates, bookings, invoices)
  // Note: New prospect INSERTs are driven atomically by the 3-second server-verified syncLive
  // queue below so Pipeline £, Prospects count, 3D Globe rotation, Pin Ripple & Banner stay 100% frame-synced!
  useEffect(() => {
    const supabase = createClient()
    const channel = supabase
      .channel('mercian-live-view-stream')
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'leads' },
        (payload: any) => {
          const row = payload.new || {}
          const old = payload.old || {}
          if (row.status === 'Won' && old.status !== 'Won') {
            const amt = Number(row.scraped_metadata?.estimated_value_gbp || 1495)
            setRevenueGbp((r) => r + amt)
            setLatestDelta({ amount: amt, label: 'prospect marked Won' })
            const geo = resolveGeoPoint({
              text: `${row.business_name || ''} ${row.notes || ''}`,
              country: row.scraped_metadata?.country,
              phone: row.phone,
              seed: row.id,
            })
            notifyEvent({
              id: `won-${row.id}-${Date.now()}`,
              kind: 'payment',
              title: row.business_name || row.name || 'Won Mandate',
              maskedTitle: 'Client Mandate Won',
              city: geo.city,
              country: geo.country,
              lat: geo.lat,
              lng: geo.lng,
              amountGbp: amt,
              badgeText: `+${formatGbp(amt)}`,
              timestamp: new Date().toISOString(),
              href: `/admin/leads/${row.id}`,
            })
          } else if (row.status === 'Replied' && old.status !== 'Replied') {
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
              maskedTitle: 'Prospect Reply',
              city: geo.city,
              country: geo.country,
              lat: geo.lat,
              lng: geo.lng,
              badgeText: 'Reply',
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
          const amt = Number(row.total_amount ?? row.amount ?? 0)
          if (amt > 0) {
            setRevenueGbp((r) => r + amt)
            setLatestDelta({ amount: amt, label: row.payment_terms || 'latest mandate' })
          }
          const geo = resolveGeoPoint({
            text: `${row.client_address || ''} ${row.client_business || ''} ${row.client_name || 'London'}`,
            seed: row.id,
          })
          notifyEvent({
            id: `inv-${row.id}-${Date.now()}`,
            kind: 'payment',
            title: row.client_business || row.client_name || 'Paid Mandate',
            maskedTitle: 'Client Mandate Paid',
            city: geo.city,
            country: geo.country,
            lat: geo.lat,
            lng: geo.lng,
            amountGbp: amt,
            badgeText: amt > 0 ? `+${formatGbp(amt)}` : 'Paid',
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
    try { localStorage.setItem('mw_live_sound', String(next)) } catch {}
    setSoundEnabled(next)
  }

  const handleToggleDesktopNotifs = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return
    if (desktopNotifs) {
      try { localStorage.setItem('mw_live_alerts', 'false') } catch {}
      setDesktopNotifs(false)
      return
    }
    if (Notification.permission === 'granted') {
      try { localStorage.setItem('mw_live_alerts', 'true') } catch {}
      setDesktopNotifs(true)
    } else {
      const perm = await Notification.requestPermission()
      if (perm === 'granted') {
        try { localStorage.setItem('mw_live_alerts', 'true') } catch {}
        setDesktopNotifs(true)
      }
    }
  }

  const handleToggleFullscreen = async () => {
    const el = rootRef.current as any
    const isCurrentlyFs = Boolean(document.fullscreenElement) || cssFullscreen
    if (!isCurrentlyFs) {
      // Native Fullscreen API on Desktop/Android; clean CSS Full-Viewport fallback on iOS Safari (prevents Sentry TypeError!)
      if (el && typeof el.requestFullscreen === 'function') {
        try {
          await el.requestFullscreen()
          return
        } catch {}
      } else if (el && typeof el.webkitRequestFullscreen === 'function') {
        try {
          el.webkitRequestFullscreen()
          return
        } catch {}
      }
      setCssFullscreen(true)
      setIsFullscreen(true)
    } else {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        try {
          await document.exitFullscreen()
        } catch {}
      } else if ((document as any).webkitFullscreenElement && typeof (document as any).webkitExitFullscreen === 'function') {
        try {
          (document as any).webkitExitFullscreen()
        } catch {}
      }
      setCssFullscreen(false)
      setIsFullscreen(false)
    }
  }

  const handleRecordSale = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = Number(saleForm.amount)
    if (!saleForm.clientName.trim() || !Number.isFinite(amount) || amount <= 0) return
    setSavingSale(true)
    try {
      const res = await fetch('/api/admin/record-sale', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          client_name: saleForm.clientName.trim(),
          city: saleForm.city.trim() || 'London, UK',
          amount,
          sale_type: saleForm.saleType,
        }),
      })
      const json = await res.json()
      if (json.ok) {
        setSaleModalOpen(false)
        setSaleForm({ clientName: '', city: 'London, UK', amount: '1495', saleType: 'One-Off Build' })
        // Trigger immediate zero-delay sync so counter, globe & banner fire instantly!
        void syncLiveRef.current?.()
      }
    } finally {
      setSavingSale(false)
    }
  }

  const [uploadingCsv, setUploadingCsv] = useState(false)
  const csvInputRef = useRef<HTMLInputElement>(null)
  const syncLiveRef = useRef<(() => Promise<void>) | null>(null)

  const handleCsvFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    unlockLiveViewAudio()
    setUploadingCsv(true)
    try {
      const form = new FormData()
      form.append('file', file)
      const res = await fetch('/api/admin/leads/upload-csv', {
        method: 'POST',
        body: form,
      })
      const json = await res.json().catch(() => ({}))
      if (res.ok && json.ok) {
        if (json.imported > 0) {
          // Zero-delay immediate sync: globe, counters, banner & chimes fire in lockstep right away!
          void syncLiveRef.current?.()
        } else {
          setBanner({
            title: 'All rows already in CRM',
            sub: `${json.skipped || 0} duplicates skipped`,
            href: '/admin/leads',
          })
          setTimeout(() => setBanner(null), 4000)
        }
      } else {
        setBanner({
          title: 'CSV upload failed',
          sub: json.error || 'Check file format and try again',
        })
        setTimeout(() => setBanner(null), 5000)
      }
    } finally {
      setUploadingCsv(false)
    }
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
        tone: ev.kind === 'payment' ? 'emerald' : ev.kind === 'booking' || ev.kind === 'lead' ? 'gold' : 'emerald',
        pulse: result.length < 3,
      })
      if (result.length >= 6) break
    }
    return result
  }, [feed])

  // Server-verified atomic live sync every 3 seconds + immediate trigger on CSV/Sale (zero flicker!)
  useEffect(() => {
    let active = true
    const syncLive = async () => {
      if (replayingRef.current || inFlightRef.current) return
      inFlightRef.current = true
      try {
        const res = await fetch('/api/admin/live-view/sync', { cache: 'no-store' })
        if (!res.ok) return
        const json = await res.json()
        const d: LiveViewInitialData | undefined = json?.data
        if (!active || !d) return

        // Zero-Drop Guard: never wipe known IDs or flash to 0 on a transient empty response
        if (knownPingIdsRef.current.size > 5 && d.activeProspectsCount === 0) {
          return
        }

        const sig = `${d.activeProspectsCount}|${d.pipelineValueGbp}|${d.totalRevenueGbp}|${d.websiteLeadsCount}|${d.bookedCallsCount}|${d.prospectPings[0]?.id || ''}`
        const newPings = d.prospectPings.filter((p) => !knownPingIdsRef.current.has(p.id))
        const revDelta = d.totalRevenueGbp - knownRevRef.current

        // If nothing changed at all, skip React state updates completely (0 flicker!)
        if (sig === lastSigRef.current && newPings.length === 0 && revDelta <= 0.01) {
          return
        }
        lastSigRef.current = sig

        setMrrGbp(d.monthlyRecurringGbp)
        setWebsiteLeads(d.websiteLeadsCount)
        setBookedCalls(d.bookedCallsCount)
        setClusters(d.clusters)
        setMonthLabel(d.monthLabel)

        d.prospectPings.forEach((p) => knownPingIdsRef.current.add(p.id))
        knownRevRef.current = d.totalRevenueGbp

        if (revDelta > 0.01) {
          setRevenueGbp(d.totalRevenueGbp)
          setPipelineGbp(d.pipelineValueGbp)
          setActiveProspects(d.activeProspectsCount)
          setProspectPings(d.prospectPings)
          setVelocityPoints(d.velocityPoints)
          setLatestDelta({ amount: revDelta, label: 'new paid mandate' })
          setHeroFlash(true)
          setTimeout(() => setHeroFlash(false), 1100)
          const latestPay = d.initialFeed.find((f) => f.kind === 'payment')
          if (latestPay) {
            notifyEvent({ ...latestPay, id: `sync-pay-${Date.now()}` })
          }
        } else if (newPings.length > 0 && d.activeProspectsCount > activeProspectsRef.current) {
          // Only animate sequential pings when active count genuinely increased!
          replayingRef.current = true
          const toReplay = [...newPings].reverse().slice(0, 20)
          const STEP_MS = 950
          const addedTotalGbp = toReplay.reduce((s, p) => s + Number(p.estimatedValueGbp || 0), 0)
          const baseCount = Math.max(0, d.activeProspectsCount - toReplay.length)
          const basePipe = Math.max(0, d.pipelineValueGbp - addedTotalGbp)
          let runningGbp = 0

          toReplay.forEach((ping, idx) => {
            const valGbp = Number(ping.estimatedValueGbp || 0)
            runningGbp += valGbp
            const stepPipe = basePipe + runningGbp
            const stepCount = baseCount + idx + 1

            setTimeout(() => {
              if (!active) return
              setActiveProspects(stepCount)
              setPipelineGbp(stepPipe)
              if (valGbp > 0) {
                setLatestDelta({
                  amount: valGbp,
                  label: `${ping.city}, ${ping.country} · ${ping.businessName}`,
                })
                setHeroFlash(true)
                setTimeout(() => setHeroFlash(false), 750)
              } else {
                setLatestDelta({
                  amount: 0,
                  label: `${ping.city}, ${ping.country} · ${ping.businessName} (Hold)`,
                })
              }
              setProspectPings((prev) =>
                prev.some((x) => x.id === ping.id) ? prev : [ping, ...prev]
              )
              setVelocityPoints((prev) =>
                prev.map((pt, i) => (i === prev.length - 1 ? { ...pt, value: pt.value + 1 } : pt))
              )
              notifyEvent({
                id: `lead-${ping.id}`,
                kind: ping.status === 'Replied' ? 'reply' : 'audit',
                title: ping.businessName,
                maskedTitle: `Wealth Practice · ${ping.city}`,
                city: ping.city,
                country: ping.country,
                lat: ping.lat,
                lng: ping.lng,
                amountGbp: valGbp > 0 ? valGbp : null,
                badgeText: valGbp > 0 ? `+${formatGbp(valGbp)}` : ping.grade ? `Grade ${ping.grade}` : 'Audited',
                timestamp: new Date().toISOString(),
                href: ping.href,
              })
            }, idx * STEP_MS)
          })

          setTimeout(() => {
            replayingRef.current = false
            if (!active) return
            setRevenueGbp(d.totalRevenueGbp)
            setPipelineGbp(d.pipelineValueGbp)
            setActiveProspects(d.activeProspectsCount)
            setProspectPings(d.prospectPings)
            setVelocityPoints(d.velocityPoints)
          }, toReplay.length * STEP_MS + 300)
        } else {
          // Steady-state update (e.g. deletion or metadata edit) without wiping knownPingIdsRef
          setRevenueGbp(d.totalRevenueGbp)
          setPipelineGbp(d.pipelineValueGbp)
          setActiveProspects(d.activeProspectsCount)
          setProspectPings(d.prospectPings)
          setVelocityPoints(d.velocityPoints)
          setFeed(d.initialFeed)
        }
      } catch {
      } finally {
        inFlightRef.current = false
      }
    }

    syncLiveRef.current = syncLive
    const interval = setInterval(syncLive, 10000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncLive()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      active = false
      syncLiveRef.current = null
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [notifyEvent])

  const spark = useMemo(() => {
    const pts =
      velocityPoints.length > 1
        ? velocityPoints
        : [
            { label: '14d ago', value: 0 },
            { label: 'Now', value: 1 },
          ]
    const maxV = Math.max(10, ...pts.map((p) => p.value))
    const w = 310
    const h = 88
    const coords = pts.map((p, i) => ({
      x: (i / (pts.length - 1)) * w,
      y: h - (p.value / maxV) * (h - 14) - 6,
    }))
    const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
    const areaPath = `${linePath} L ${w} ${h} L 0 ${h} Z`
    return { linePath, areaPath, maxV, w, h }
  }, [velocityPoints])

  const heroTarget = heroMode === 'revenue' ? revenueGbp : pipelineGbp
  const heroValue = useRollingNumber(heroTarget, 280)
  const animatedProspects = Math.round(useRollingNumber(activeProspects, 280))

  return (
    <div
      ref={rootRef}
      className={
        cssFullscreen
          ? 'fixed inset-0 z-[9999] w-screen h-[100dvh] overflow-y-auto overscroll-y-contain bg-[radial-gradient(ellipse_at_50%_46%,#131D30_0%,#0B101C_48%,#06080F_100%)] px-3.5 sm:px-7 pt-[calc(0.875rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))] flex flex-col justify-between select-none'
          : 'relative min-h-[calc(100dvh-5rem)] w-full max-w-full rounded-2xl overflow-hidden bg-[radial-gradient(ellipse_at_50%_46%,#131D30_0%,#0B101C_48%,#06080F_100%)] border border-white/[0.08] p-3.5 sm:p-7 flex flex-col justify-between select-none'
      }
    >
      {/* FULL-BLEED CENTER 3D HALFTONE GLOBE LAYER (Exact Shopify Live View depth!) */}
      <div className="hidden lg:block absolute inset-0 z-0">
        <HalftoneGlobe
          pins={globePins}
          prospectPings={prospectPings}
          privacyMode={privacyMode}
          focusTarget={focusTarget}
        />
      </div>

      {/* Floating Live Event Banner (positioned cleanly below the top controls pill with zero overlap) */}
      {banner && (
        <div className="fixed top-[calc(4.75rem+env(safe-area-inset-top))] left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-2 rounded-full bg-[#0F1524]/95 border border-[#DAA640]/50 shadow-[0_0_32px_rgba(218,166,64,0.25)] backdrop-blur-xl max-w-[92vw]">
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

      {/* TOP HEADER BAR — Clean mobile 2-row & desktop 1-row structure */}
      <header className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex items-center justify-between gap-2">
          {/* Left Brand Mark */}
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-[#DAA640]/15 border border-[#DAA640]/40 flex items-center justify-center text-[#F5D68E] font-serif font-bold text-xs shrink-0">
              MW
            </div>
            <span className="font-serif text-base sm:text-xl font-bold tracking-[0.06em] text-white uppercase truncate">
              MERCIAN WEALTH
            </span>
            <span className="text-white/20 text-base font-light">|</span>
            <span className="text-xs sm:text-base font-medium text-zinc-200 whitespace-nowrap">Live View</span>
          </div>

          {/* Mobile-only LIVE pill */}
          <div className="flex lg:hidden items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[10px] font-bold tracking-wider text-emerald-300 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>LIVE</span>
          </div>
        </div>

        {/* Center Compact Floating Controls Pill (touch-friendly on mobile!) */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar px-2 py-1.5 rounded-full bg-[#0D1322]/85 border border-white/[0.08] backdrop-blur-md max-w-full">
          <button
            type="button"
            onClick={handleToggleSound}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              soundEnabled
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-zinc-400 hover:text-white'
            }`}
            title="Toggle synthesized chimes"
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>{soundEnabled ? 'Sound' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleDesktopNotifs}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              desktopNotifs
                ? 'bg-emerald-500/20 text-emerald-300'
                : 'text-zinc-400 hover:text-white'
            }`}
            title="Toggle OS Desktop Alerts"
          >
            {desktopNotifs ? <Bell className="w-3.5 h-3.5" /> : <BellOff className="w-3.5 h-3.5" />}
            <span>Alerts</span>
          </button>

          <button
            type="button"
            onClick={() => setPrivacyMode((p) => !p)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
              privacyMode
                ? 'bg-[#DAA640]/20 text-[#F5D68E]'
                : 'text-zinc-400 hover:text-white'
            }`}
            title="Mask firm/client names for filming Reels or VSLs"
          >
            {privacyMode ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            <span>VSL</span>
          </button>

          <button
            type="button"
            onClick={() => setSaleModalOpen(true)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-full bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/35 text-[11px] font-semibold text-emerald-300 whitespace-nowrap shrink-0 transition-colors"
            title="Log a new sale (auto-feeds Realtime counter, 3D globe & Telegram)"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Sale</span>
          </button>

          <input
            ref={csvInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleCsvFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadingCsv}
            onClick={() => csvInputRef.current?.click()}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-full text-[11px] font-medium text-zinc-200 hover:text-[#F5D68E] disabled:opacity-60 whitespace-nowrap shrink-0 transition-colors"
            title="Upload Prospect Drop CSV directly into CRM & Live View"
          >
            <Upload className={`w-3.5 h-3.5 text-[#DAA640] ${uploadingCsv ? 'animate-pulse' : ''}`} />
            <span>{uploadingCsv ? 'Uploading...' : 'Upload CSV'}</span>
          </button>

          <button
            type="button"
            onClick={handleToggleFullscreen}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 sm:py-1 rounded-full bg-white/[0.08] hover:bg-white/[0.14] text-[11px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors"
            title="Full-Screen TV / Mobile Mode"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isFullscreen ? 'Exit' : 'TV'}</span>
          </button>
        </div>

        {/* Desktop Right LIVE Pill + Month */}
        <div className="hidden lg:flex items-center gap-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-[11px] font-bold tracking-wider text-emerald-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>LIVE</span>
          </div>
          <span className="text-xs font-medium text-zinc-400">{monthLabel}</span>
        </div>
      </header>

      {/* MAIN FLOATING LEFT & RIGHT COLUMNS OVER THE MASSIVE 3D GLOBE */}
      <div className="relative z-10 flex flex-col lg:flex-row items-stretch justify-between gap-6 my-auto py-4 pointer-events-none">
        {/* LEFT COLUMN (~355px fixed executive stack — exact Shopify proportions!) */}
        <div className="w-full lg:w-[355px] xl:w-[385px] flex flex-col gap-3.5 pointer-events-auto">
          {/* Oversized Hero Figure directly on dark backdrop (no heavy border!) */}
          <div className="px-1 pt-1">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-zinc-300">
                {heroMode === 'revenue' ? 'Total revenue & retainers' : 'Active pipeline value'}
              </span>
              <button
                type="button"
                onClick={() => setHeroMode((m) => (m === 'revenue' ? 'pipeline' : 'revenue'))}
                className="text-[10px] font-mono text-zinc-400 hover:text-white underline underline-offset-2"
              >
                {heroMode === 'revenue' ? 'View pipeline' : 'View revenue'}
              </button>
            </div>
            <div
              className={`mt-1 font-sans text-3xl sm:text-[44px] xl:text-[52px] font-bold tracking-tight tabular-nums leading-[1.06] transition-colors duration-300 ${
                heroFlash ? 'text-emerald-300' : 'text-white'
              }`}
            >
              {formatGbp(heroValue)}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
              <span className="font-semibold text-emerald-400 tabular-nums">
                +{formatGbp(latestDelta.amount)}
              </span>
              <span className="text-zinc-400">{latestDelta.label}</span>
              {mrrGbp > 0 && (
                <span className="text-[#F5D68E] font-mono text-[11px]">
                  · {formatGbp(mrrGbp)}/mo MRR
                </span>
              )}
            </div>
          </div>

          {/* 2-Up Stat Cards */}
          <div className="grid grid-cols-2 gap-3">
            <Link
              href="/admin/leads"
              className="rounded-xl bg-[#111827]/65 hover:bg-[#151F32]/75 backdrop-blur-md border border-white/[0.09] px-4 py-3.5 transition-colors"
            >
              <div className="text-xs text-zinc-400">Prospects</div>
              <div className="mt-1 text-2xl font-bold text-white tabular-nums">{animatedProspects}</div>
            </Link>
            <Link
              href="/admin/inbound-leads"
              className="rounded-xl bg-[#111827]/65 hover:bg-[#151F32]/75 backdrop-blur-md border border-white/[0.09] px-4 py-3.5 transition-colors"
            >
              <div className="text-xs text-zinc-400">Leads &amp; calls</div>
              <div className="mt-1 text-2xl font-bold text-white tabular-nums">
                {websiteLeads + bookedCalls}
              </div>
            </Link>
          </div>

          {/* Single-Row 24-Bar Activity Strip (Exact Shopify 27-store bar geometry!) */}
          <div className="rounded-xl bg-[#111827]/65 backdrop-blur-md border border-white/[0.09] px-4 py-3.5">
            <div className="text-[13px] font-semibold text-white">
              {clusters.length} connected Wealth nodes
            </div>
            <div className="text-[11px] text-zinc-400 mt-0.5">
              {hoveredCluster
                ? `${hoveredCluster.label} · ${hoveredCluster.count} active`
                : 'Engine & market activity'}
            </div>

            <div className="mt-3 flex items-center gap-[4px]">
              {clusters.map((blk) => (
                <button
                  key={blk.id}
                  type="button"
                  onMouseEnter={() => setHoveredCluster(blk)}
                  onMouseLeave={() => setHoveredCluster(null)}
                  className={`flex-1 h-5 rounded-[3px] transition-all hover:scale-y-125 ${
                    blk.state === 'hot'
                      ? 'bg-[#EAB308] shadow-[0_0_8px_rgba(234,179,8,0.65)]'
                      : blk.state === 'active'
                      ? 'bg-[#22C55E]/80 hover:bg-[#4ADE80]'
                      : 'bg-[#166534]/55'
                  }`}
                  title={`${blk.label}: ${blk.count}`}
                />
              ))}
            </div>
          </div>

          {/* Rolling Sparkline Card */}
          <div className="rounded-xl bg-[#111827]/65 backdrop-blur-md border border-white/[0.09] px-4 py-3.5">
            <div className="text-[13px] font-semibold text-white mb-2">
              Pipeline velocity (14 days)
            </div>

            <div className="relative flex items-end gap-2.5">
              <svg
                viewBox={`0 0 ${spark.w} ${spark.h}`}
                className="w-full h-[88px] overflow-visible"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="mwShopifyGreen" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#22C55E" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#22C55E" stopOpacity="0.0" />
                  </linearGradient>
                </defs>
                {[0.2, 0.5, 0.8].map((r) => (
                  <line
                    key={r}
                    x1={0}
                    x2={spark.w}
                    y1={spark.h * r}
                    y2={spark.h * r}
                    stroke="rgba(255,255,255,0.06)"
                  />
                ))}
                <path d={spark.areaPath} fill="url(#mwShopifyGreen)" />
                <path
                  d={spark.linePath}
                  fill="none"
                  stroke="#4ADE80"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <div className="flex flex-col justify-between h-[88px] text-[10px] font-mono text-zinc-400 text-right shrink-0">
                <span>{spark.maxV}</span>
                <span>{Math.round(spark.maxV / 2)}</span>
                <span>0</span>
              </div>
            </div>

            <div className="mt-2 flex items-center justify-between text-[10px] text-zinc-400">
              <span>{velocityPoints[0]?.label || '14d ago'}</span>
              <span>Now</span>
            </div>
          </div>
        </div>

        {/* Mobile-Only Globe Fallback */}
        <div className="lg:hidden w-full h-[340px] pointer-events-auto">
          <HalftoneGlobe
            pins={globePins}
            prospectPings={prospectPings}
            privacyMode={privacyMode}
            focusTarget={focusTarget}
          />
        </div>

        {/* RIGHT COLUMN (~340px fixed streaming feed — exact Shopify Recent Orders!) */}
        <div className="w-full lg:w-[335px] xl:w-[360px] rounded-xl bg-[#101624]/70 backdrop-blur-md border border-white/[0.09] p-4 flex flex-col pointer-events-auto">
          <div className="flex items-center justify-between pb-3">
            <h2 className="text-[14px] font-semibold text-white">Recent mandates</h2>
            <span className="text-[10px] font-mono text-zinc-400">{feed.length} live</span>
          </div>

          <div className="space-y-2 lg:overflow-y-auto lg:max-h-[520px] pr-0.5">
            {feed.map((ev, idx) => {
              const isWarmHighlight = idx < 2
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

              const row = (
                <div
                  className={`rounded-lg px-3 py-2.5 border transition-all flex items-center justify-between gap-2.5 ${
                    isWarmHighlight
                      ? 'bg-gradient-to-r from-[#B45309]/28 via-[#D97706]/16 to-[#141C2E]/60 border-[#DAA640]/40'
                      : 'bg-white/[0.03] hover:bg-white/[0.06] border-white/[0.06]'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 ${
                        ev.kind === 'payment'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : isWarmHighlight
                          ? 'bg-[#DAA640]/20 text-[#F5D68E]'
                          : 'bg-white/[0.06] text-zinc-300'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <div className="text-[12px] font-semibold text-white truncate">
                        {displayTitle}
                      </div>
                      <div className="text-[10.5px] text-zinc-400 truncate">
                        {ev.city}, {ev.country}
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <div
                      className={`text-[12px] font-bold tabular-nums ${
                        ev.kind === 'payment'
                          ? 'text-emerald-400'
                          : isWarmHighlight
                          ? 'text-white'
                          : 'text-zinc-200'
                      }`}
                    >
                      {ev.amountGbp ? formatGbp(ev.amountGbp) : ev.badgeText}
                    </div>
                    <div className="text-[10px] text-zinc-400">
                      {formatRelativeTime(ev.timestamp)}
                    </div>
                  </div>
                </div>
              )

              return ev.href ? (
                <Link key={ev.id} href={ev.href} className="block">
                  {row}
                </Link>
              ) : (
                <div key={ev.id}>{row}</div>
              )
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM-RIGHT CURRENCY FOOTER (Exact Shopify placement!) */}
      <footer className="relative z-10 flex items-center justify-end text-[11px] text-zinc-500">
        <span>All amounts in GBP</span>
      </footer>

      {/* QUICK + LOG SALE MODAL (Saves to public.invoices -> triggers live Cha-Ching & Globe Ripple!) */}
      {saleModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleRecordSale}
            className="w-full max-w-md rounded-2xl bg-[#0D111C] border border-[#DAA640]/40 p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-white">Record New Sale</h3>
                <p className="text-xs text-zinc-400">
                  Saves permanently to Supabase &amp; fires Live View chime + 3D globe ping.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSaleModalOpen(false)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Client / Firm Name
                </label>
                <input
                  required
                  value={saleForm.clientName}
                  onChange={(e) => setSaleForm((f) => ({ ...f, clientName: e.target.value }))}
                  placeholder="e.g. UWM Accountants Leeds"
                  className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-white/15 text-sm text-white outline-none focus:border-[#DAA640]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                    Amount (£ GBP)
                  </label>
                  <input
                    required
                    type="number"
                    step="0.01"
                    min="1"
                    value={saleForm.amount}
                    onChange={(e) => setSaleForm((f) => ({ ...f, amount: e.target.value }))}
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-white/15 text-sm text-white outline-none focus:border-[#DAA640]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                    City, Country
                  </label>
                  <input
                    required
                    value={saleForm.city}
                    onChange={(e) => setSaleForm((f) => ({ ...f, city: e.target.value }))}
                    placeholder="London, UK"
                    className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-white/15 text-sm text-white outline-none focus:border-[#DAA640]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-mono uppercase text-zinc-400 mb-1">
                  Sale Type
                </label>
                <select
                  value={saleForm.saleType}
                  onChange={(e) => setSaleForm((f) => ({ ...f, saleType: e.target.value }))}
                  className="w-full px-3 py-2 rounded-xl bg-[#07090F] border border-white/15 text-sm text-white outline-none focus:border-[#DAA640]"
                >
                  <option value="One-Off Build">One-Off Website / System Build</option>
                  <option value="Monthly Retainer">Monthly Care / Hosting Retainer (MRR)</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSaleModalOpen(false)}
                className="px-4 py-2 rounded-xl bg-white/5 hover:bg-white/10 text-xs font-medium text-zinc-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingSale}
                className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-xs font-bold text-black disabled:opacity-50"
              >
                {savingSale ? 'Recording…' : 'Record Paid Sale'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
