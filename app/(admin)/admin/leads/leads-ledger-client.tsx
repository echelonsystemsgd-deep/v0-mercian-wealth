'use client'

import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import Link from 'next/link'
import { useRouter, useSearchParams, usePathname } from 'next/navigation'
import { motion } from 'framer-motion'
import { createClient } from '@/lib/supabase/client'
import {
  Search,
  Filter,
  Plus,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Copy,
  Mail,
  Archive,
  X,
  Ban,
  Trash2,
  Inbox,
  CheckCircle2,
  XCircle,
  Clock,
  LayoutGrid,
  List,
  Columns,
  Info,
  Sparkles,
  AlertTriangle,
  MessageSquare,
  Phone,
  Globe,
  Star,
  ExternalLink,
  Send,
  MapPin,
  Check,
  FileSpreadsheet,
  MoreHorizontal,
  Trophy,
  Calendar,
  ArrowUpRight,
  Zap,
  ArrowUpDown,
  CheckCheck,
  RefreshCw,
  SlidersHorizontal,
  UploadCloud,
  ShieldCheck,
  Building2,
  Wand2,
} from 'lucide-react'
import { classifyPhoneNumber, buildTelUrl } from '@/lib/phone-classifier'
import {
  getLeadOutreachPack,
  cleanBusinessNicheLabel,
  buildMailtoHref,
} from '@/lib/outreach-sequences'
import {
  getLeadFollowUpCadence,
  buildRestartLoopMetadata,
  MAX_WEEK2_COLD_CALLS,
  type FollowUpCadenceState,
  type FollowUpSubFilter,
} from '@/lib/outreach-cadence'
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu'
import { useInspector } from '@/hooks/use-inspector'
import { OutreachModal, OutreachLead } from '@/components/admin/outreach-modal'
import { OutreachSprintRunner } from '@/components/admin/outreach-sprint-runner'
import { CallingCockpit } from '@/components/admin/outreach/calling-cockpit'
import { AntigravityPromptModal } from '@/components/admin/antigravity-prompt-modal'
import { GoogleSheetSyncModal } from '@/components/admin/google-sheet-sync-modal'
import { OutreachAutomationModal } from '@/components/admin/outreach-automation-modal'
import { V3ApprovalQueueModal } from '@/components/admin/v3-approval-queue-modal'

export type Lead = OutreachLead

const STATUS_DOT_COLORS: Record<string, string> = {
  New: 'bg-zinc-400',
  'Review requested': 'bg-cyan-400',
  Contacted: 'bg-amber-400',
  'Call Booked': 'bg-amber-400',
  'Proposal Sent': 'bg-amber-400',
  Won: 'bg-emerald-400',
  Lost: 'bg-rose-500',
  Spam: 'bg-zinc-600',
  STOP: 'bg-purple-500',
}

const ALL_STATUSES = ['New', 'Review requested', 'Contacted', 'Call Booked', 'Proposal Sent', 'Won', 'Lost', 'Spam', 'STOP']

function StatusBadge({ status }: { status: string }) {
  const dotColor = STATUS_DOT_COLORS[status] || 'bg-zinc-400'
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#141417] text-zinc-300 border border-white/10 shrink-0">
      <span className={`w-1.5 h-1.5 rounded-full ${dotColor}`} />
      <span>{status}</span>
    </span>
  )
}

function getInitials(name: string): string {
  const clean = (name || '').replace(/[^a-zA-Z0-9\s]/g, '').trim()
  const parts = clean.split(/\s+/)
  if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
  return (clean || 'MW').slice(0, 2).toUpperCase()
}

export function getLeadPathway(lead: Lead): 'HAS_WEBSITE' | 'NO_WEBSITE' | 'NEEDS_REVIEW' {
  if (lead.outreach_category === 'needs_review') return 'NEEDS_REVIEW'
  if (lead.outreach_category === 'has_website') return 'HAS_WEBSITE'
  if (lead.outreach_category === 'no_website') return 'NO_WEBSITE'

  const rawName = (lead.business_name || lead.name || '').trim()
  const rawWeb = (lead.website || '').trim()
  const isWeb = Boolean(rawWeb && rawWeb !== 'None' && rawWeb !== 'NO WEBSITE' && !rawWeb.toLowerCase().includes('facebook.com') && !rawWeb.toLowerCase().includes('instagram.com'))
  const cleanPhone = (lead.phone || '').replace(/[^0-9]/g, '')

  if (!rawName || (!cleanPhone && !isWeb)) {
    return 'NEEDS_REVIEW'
  }
  if (isWeb) {
    return 'HAS_WEBSITE'
  }
  return 'NO_WEBSITE'
}

export function getLeadFollowUps(lead: Lead) {
  const pack = getLeadOutreachPack(lead)
  return {
    day1EmailSubject: pack.emailSequence.day1_subject,
    day1EmailBody: pack.emailSequence.day1_body,
    day1Wa: pack.whatsappSequence.day1,
    fu1: pack.emailSequence.day3_body,
    fu1Subject: pack.emailSequence.day3_subject,
    fu1Wa: pack.whatsappSequence.day3,
    fu2: pack.emailSequence.day5_body,
    fu2Subject: pack.emailSequence.day5_subject,
    fu2Wa: pack.whatsappSequence.day5,
    fu3: pack.emailSequence.day7_body,
    fu3Subject: pack.emailSequence.day7_subject,
    fu3Wa: pack.whatsappSequence.day7,
  }
}

export { getLeadFollowUpCadence, type FollowUpCadenceState }

type ActionQueue = 'todays_queue' | 'ready_to_whatsapp' | 'due_followup' | 'active_pipeline' | 'needs_review' | 'all'

function isInboundLead(lead: Lead): boolean {
  const src = (lead.source || '').toLowerCase()
  return (
    src === 'website' ||
    src.includes('contact') ||
    src.includes('book') ||
    src.includes('inbound') ||
    src === 'manual'
  )
}

export interface LeadsLedgerClientProps {
  initialLeads?: Lead[]
  initialError?: string | null
  historicalStatusCounts?: Record<string, number>
}

export function LeadsLedgerClient({
  initialLeads = [],
  initialError = null,
  historicalStatusCounts = {},
}: LeadsLedgerClientProps) {
  const supabase = useMemo(() => createClient(), [])
  const router = useRouter()
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const { setIsOpen: setInspectorOpen } = useInspector()
  const hasHydratedActiveTabRef = useRef(initialLeads.length > 0)

  const [leads, setLeads] = useState<Lead[]>(initialLeads)
  const [loading, setLoading] = useState(false)
  const [loadError, setLoadError] = useState<string | null>(initialError)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string[]>([])
  const [serviceFilter, setServiceFilter] = useState('All')
  const [sourceFilter, setSourceFilter] = useState('All')
  const [activeTab, setActiveTab] = useState<'active' | 'archived' | 'spam'>('active')
  const [selectedIds, setSelectedIds] = useState<string[]>([])
  const [toast, setToast] = useState<string | null>(null)

  // Default to full active CRM view so zero leads are ever hidden unexpectedly
  const [queueFilter, setQueueFilter] = useState<ActionQueue>('all')
  const [wonDeal, setWonDeal] = useState<{ businessName: string } | null>(null)

  // In-Session Retention State: keeps contacted leads visible in view until user refreshes
  const [contactedInSessionIds, setContactedInSessionIds] = useState<Set<string>>(new Set())

  // Master Stream & Direct 1-Click Quick Filter
  const [masterStream, setMasterStream] = useState<'all' | 'inbound' | 'strike_list' | 'follow_up' | 'scraper_inbox'>('all')
  const [quickFilter, setQuickFilter] = useState<'all' | 'inbound' | 'new' | 'follow_up' | 'contacted' | 'pipeline' | 'landlines' | 'needs_review'>('all')
  // Dedicated 2-Week Loop Cadence Sub-Filter
  const [followUpSubFilter, setFollowUpSubFilter] = useState<FollowUpSubFilter>('all')

  // Live auto-refresh clock: re-evaluates 44h cadence timers every 60s + on window focus/visibility
  const [nowTick, setNowTick] = useState<number>(() => Date.now())
  useEffect(() => {
    const tick = () => setNowTick(Date.now())
    const interval = setInterval(tick, 60_000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') tick()
    }
    window.addEventListener('focus', tick)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(interval)
      window.removeEventListener('focus', tick)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [])

  // Sub-Category / Niche filter
  const [tradeFilter, setTradeFilter] = useState<string>('All')

  // Sorting controls: 'created_at' (latest to last) | 'rating' | 'reviews' | 'name' | 'trade'
  const [sortBy, setSortBy] = useState<'created_at' | 'rating' | 'reviews' | 'name' | 'trade'>('created_at')
  const [sortDirection, setSortDirection] = useState<'desc' | 'asc'>('desc')

  // Views: 'cards' (Deal Cards Grid), 'table' (Dense Table), 'kanban' (Pipeline Columns)
  const [viewMode, setViewMode] = useState<'cards' | 'table' | 'kanban'>('cards')

  // Pipeline counts derived directly from loaded leads (0ms latency, zero extra DB queries)
  const statusCounts = useMemo(() => {
    return leads.reduce((acc: Record<string, number>, curr) => {
      acc[curr.status] = (acc[curr.status] || 0) + 1
      return acc
    }, {})
  }, [leads])

  // Dedicated Outreach Cockpit Modal State
  const [outreachLead, setOutreachLead] = useState<Lead | null>(null)
  const [isOutreachOpen, setIsOutreachOpen] = useState(false)
  const [isSprintOpen, setIsSprintOpen] = useState(false)
  const [isCallingCockpitOpen, setIsCallingCockpitOpen] = useState(false)
  const [callingCockpitIndex, setCallingCockpitIndex] = useState(0)

  // Dedicated Antigravity Prompt Modal State
  const [promptLead, setPromptLead] = useState<Lead | null>(null)
  const [isPromptOpen, setIsPromptOpen] = useState(false)

  // Dedicated Google Sheets / CSV Sync Modal & Auto-Audit Batch Runner State
  const [isSheetSyncOpen, setIsSheetSyncOpen] = useState(false)
  const [isAutopilotOpen, setIsAutopilotOpen] = useState(false)
  const [isV3QueueOpen, setIsV3QueueOpen] = useState(false)
  const [autopilotEnabled, setAutopilotEnabled] = useState<boolean | null>(null)
  const [autopilotTodayDay1, setAutopilotTodayDay1] = useState<{ sent: number; cap: number }>({ sent: 0, cap: 10 })

  useEffect(() => {
    if (searchParams.get('autopilot') === '1') {
      setIsAutopilotOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    const loadAutopilotBadge = async () => {
      try {
        const res = await fetch('/api/admin/outreach/automation', { cache: 'no-store', credentials: 'same-origin' })
        if (!res.ok) return
        const json = await res.json().catch(() => null)
        if (!json?.settings) return
        setAutopilotEnabled(Boolean(json.settings.is_enabled))
        setAutopilotTodayDay1({
          sent: Number(json.todayDay1Sent || 0),
          cap: Number(json.settings.daily_day1_cap || 10),
        })
      } catch {}
    }
    loadAutopilotBadge()
    window.addEventListener('mercian-autopilot-changed', loadAutopilotBadge)
    return () => window.removeEventListener('mercian-autopilot-changed', loadAutopilotBadge)
  }, [])
  const [liveDripState, setLiveDripState] = useState<{ running: boolean; sent: number; countdown: number; stop: () => void }>({
    running: false,
    sent: 0,
    countdown: 0,
    stop: () => {},
  })
  const [isBatchAuditing, setIsBatchAuditing] = useState(false)
  const [batchAuditProgress, setBatchAuditProgress] = useState<{ done: number; total: number } | null>(null)
  const [isTestingTelegram, setIsTestingTelegram] = useState(false)

  const handleTestTelegram = async () => {
    setIsTestingTelegram(true)
    try {
      const res = await fetch('/api/admin/telegram/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'test' }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.success) {
        triggerToast(`Telegram alert failed: ${data?.error || 'Check TELEGRAM_BOT_TOKEN & TELEGRAM_CHAT_ID in Vercel'}`)
      } else {
        triggerToast('Telegram ping sent! Check @mercian_lead_alert_bot.')
      }
    } catch (err: any) {
      triggerToast(`Telegram test error: ${err?.message || 'Network error'}`)
    } finally {
      setIsTestingTelegram(false)
    }
  }

  const unauditedLeads = useMemo(
    () =>
      leads.filter((l) => {
        const web = (l.website || '').trim()
        const hasWeb = web !== '' && web !== 'None' && web !== 'NO WEBSITE'
        return hasWeb && !(l.scraped_metadata as any)?.audited_at
      }),
    [leads]
  )

  const handleBatchAutoAudit = async () => {
    const targets = selectedIds.length > 0
      ? leads.filter((l) => selectedIds.includes(l.id) && l.website)
      : unauditedLeads
    if (targets.length === 0) {
      triggerToast('All leads with websites are already audited!')
      return
    }
    setIsBatchAuditing(true)
    setBatchAuditProgress({ done: 0, total: targets.length })
    let okCount = 0
    const auditHighlights: Array<{ businessName: string; grade?: string | null; shortIssue?: string | null }> = []
    try {
      const CONCURRENCY = 3
      for (let i = 0; i < targets.length; i += CONCURRENCY) {
        const slice = targets.slice(i, i + CONCURRENCY)
        await Promise.all(
          slice.map(async (lead) => {
            try {
              const res = await fetch('/api/audit', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify({ leadId: lead.id, url: lead.website, notifyTelegram: false }),
              })
              if (res.ok) {
                okCount++
                const auditJson = await res.json().catch(() => null)
                const meta = auditJson?.lead?.scraped_metadata || {}
                auditHighlights.push({
                  businessName: lead.business_name || lead.name,
                  grade: meta.grade || auditJson?.report?.grade || 'B',
                  shortIssue: meta.friction_title || meta.observable_problem || null,
                })
              }
            } catch {
              // continue batch
            } finally {
              setBatchAuditProgress((prev) =>
                prev ? { ...prev, done: Math.min(prev.total, prev.done + 1) } : null
              )
            }
          })
        )
      }
      if (okCount > 0) {
        fetch('/api/admin/telegram/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            action: 'batch_audit_summary',
            audited_count: okCount,
            total_count: targets.length,
            source: 'CRM Batch Auto-Audit',
            highlights: auditHighlights,
          }),
        }).catch(() => {})
      }
      await fetchLeads()
      triggerToast(`✓ Auto-audited ${okCount}/${targets.length} live sites & updated 1-week sequences!`)
    } finally {
      setIsBatchAuditing(false)
      setBatchAuditProgress(null)
    }
  }

  const handleOpenPrompt = (lead: Lead) => {
    setPromptLead(lead)
    setIsPromptOpen(true)
  }

  // Manual Lead creation modal states
  const [showNewModal, setShowNewModal] = useState(false)
  const [leadForm, setLeadForm] = useState({
    name: '',
    business_name: '',
    email: '',
    phone: '',
    website: '',
    service_interested: '',
    source: 'manual',
    status: 'New',
    notes: ''
  })
  const [savingLead, setSavingLead] = useState(false)

  // Dedicated state for expanded follow-ups drawer & copy state
  const [expandedFollowUpIds, setExpandedFollowUpIds] = useState<Set<string>>(new Set())
  const [followUpChannelByLead, setFollowUpChannelByLead] = useState<Record<string, 'email' | 'whatsapp'>>({})
  const [copiedFollowUpId, setCopiedFollowUpId] = useState<string | null>(null)

  const toggleFollowUpExpanded = (leadId: string) => {
    setExpandedFollowUpIds((prev) => {
      const next = new Set(prev)
      if (next.has(leadId)) {
        next.delete(leadId)
      } else {
        next.add(leadId)
      }
      return next
    })
  }

  const handleCopyFollowUp = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedFollowUpId(id)
      triggerToast('✓ Copied tailored follow-up to clipboard!')
      setTimeout(() => setCopiedFollowUpId(null), 2000)
    } catch (err) {
      console.error('Failed to copy follow-up text:', err)
    }
  }

  const handleMarkFollowUpSent = async (leadId: string, stage: 1 | 2 | 3) => {
    const nowIso = new Date().toISOString()
    const targetLead = leads.find((l) => l.id === leadId)
    if (!targetLead) return

    const currentMeta = (targetLead.scraped_metadata || {}) as Record<string, any>
    const stagePatch =
      stage === 1
        ? { follow_up_1_sent_at: nowIso }
        : stage === 2
        ? { follow_up_2_sent_at: nowIso }
        : { follow_up_3_sent_at: nowIso, follow_up_final_sent_at: nowIso }

    const updatedMeta = {
      ...currentMeta,
      contacted_at: currentMeta.contacted_at || nowIso,
      cadence_cycle: Number(currentMeta.cadence_cycle || 1),
      ...stagePatch,
    }

    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? ({ ...l, scraped_metadata: updatedMeta as any } as OutreachLead) : l))
    )

    const label =
      stage === 1
        ? 'Day 3 Follow-Up sent — Day 5 unlocks automatically in 44h.'
        : stage === 2
        ? 'Day 5 Follow-Up sent — Day 7 Final unlocks automatically in 44h.'
        : 'Day 7 Final sent — Week 2 Cold Calling unlocks automatically in 44h.'
    triggerToast(`✓ ${label}`)

    try {
      const { error } = await supabase
        .from('leads')
        .update({ scraped_metadata: updatedMeta })
        .eq('id', leadId)
      if (error) throw error

      // Lock manual follow-up receipt in Postgres so Email Autopilot NEVER resends this step
      if (targetLead.email) {
        const stepKey = stage === 1 ? 'day3' : stage === 2 ? 'day5' : 'day7'
        const pack = getLeadOutreachPack(targetLead)
        const subj =
          stepKey === 'day3'
            ? pack.emailSequence.day3_subject
            : stepKey === 'day5'
            ? pack.emailSequence.day5_subject
            : pack.emailSequence.day7_subject
        await supabase
          .from('outreach_send_receipts')
          .upsert(
            {
              lead_id: leadId,
              recipient_email: targetLead.email.trim().toLowerCase(),
              cycle: Number(updatedMeta.cadence_cycle || 1),
              step_key: stepKey,
              status: 'sent',
              subject: subj,
              claimed_at: nowIso,
              sent_at: nowIso,
            },
            { onConflict: 'lead_id,cycle,step_key', ignoreDuplicates: true }
          )
          .then(() => {})
      }

      fetch('/api/admin/telegram/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'lead_status',
          status: stage === 1 ? 'Day 3 Follow-Up Sent' : stage === 2 ? 'Day 5 Follow-Up Sent' : 'Day 7 Final Sent (Entering Week 2 Cold Calls)',
          business_name: targetLead.business_name || targetLead.name,
          contact_name: targetLead.name,
          email: targetLead.email,
          phone: targetLead.phone,
        }),
      }).catch(() => {})
    } catch (err: any) {
      triggerToast(`Update failed: ${err.message}`)
      fetchLeads()
    }
  }

  const handleLogColdCallAttempt = async (leadId: string, outcome = 'No Answer / Voicemail') => {
    const nowIso = new Date().toISOString()
    const targetLead = leads.find((l) => l.id === leadId)
    if (!targetLead) return

    const currentMeta = (targetLead.scraped_metadata || {}) as Record<string, any>
    const nextAttempts = Math.max(0, Number(currentMeta.cold_call_attempts || 0)) + 1
    const updatedMeta = {
      ...currentMeta,
      contacted_at: currentMeta.contacted_at || nowIso,
      follow_up_3_sent_at: currentMeta.follow_up_3_sent_at || currentMeta.follow_up_final_sent_at || nowIso,
      cold_call_attempts: nextAttempts,
      last_cold_call_at: nowIso,
      last_cold_call_outcome: outcome,
    }

    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? ({ ...l, scraped_metadata: updatedMeta as any } as OutreachLead) : l))
    )

    triggerToast(
      nextAttempts >= MAX_WEEK2_COLD_CALLS
        ? `✓ Week 2 Call #${nextAttempts}/${MAX_WEEK2_COLD_CALLS} logged — lead enters 14-day rest before Cycle ${Number(currentMeta.cadence_cycle || 1) + 1} loop.`
        : `✓ Week 2 Call #${nextAttempts}/${MAX_WEEK2_COLD_CALLS} logged — Call #${nextAttempts + 1} unlocks automatically in 44h.`
    )

    try {
      const { error } = await supabase
        .from('leads')
        .update({ scraped_metadata: updatedMeta })
        .eq('id', leadId)
      if (error) throw error

      fetch('/api/admin/telegram/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'lead_status',
          status: `Week 2 Cold Call #${nextAttempts}/${MAX_WEEK2_COLD_CALLS}`,
          business_name: targetLead.business_name || targetLead.name,
          contact_name: targetLead.name,
          email: targetLead.email,
          phone: targetLead.phone,
          notes: outcome,
        }),
      }).catch(() => {})
    } catch (err: any) {
      triggerToast(`Update failed: ${err.message}`)
      fetchLeads()
    }
  }

  const handleRestartCadenceLoop = async (leadId: string) => {
    const nowIso = new Date().toISOString()
    const targetLead = leads.find((l) => l.id === leadId)
    if (!targetLead) return

    const currentMeta = (targetLead.scraped_metadata || {}) as Record<string, any>
    const updatedMeta = buildRestartLoopMetadata(currentMeta, nowIso)

    setLeads((prev) =>
      prev.map((l) => (l.id === leadId ? ({ ...l, status: 'Contacted', scraped_metadata: updatedMeta as any } as OutreachLead) : l))
    )

    triggerToast(`✓ Restarted Loop -> Cycle ${updatedMeta.cadence_cycle} (Day 3 unlocks automatically in 44h).`)

    try {
      const { error } = await supabase
        .from('leads')
        .update({ status: 'Contacted', scraped_metadata: updatedMeta })
        .eq('id', leadId)
      if (error) throw error

      fetch('/api/admin/telegram/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'lead_status',
          status: `Loop Restarted (Cycle ${updatedMeta.cadence_cycle})`,
          business_name: targetLead.business_name || targetLead.name,
          contact_name: targetLead.name,
          email: targetLead.email,
          phone: targetLead.phone,
        }),
      }).catch(() => {})
    } catch (err: any) {
      triggerToast(`Update failed: ${err.message}`)
      fetchLeads()
    }
  }



  const triggerToast = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }

  const handleInspectLead = (leadId: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('leadId', leadId)
    params.delete('projectId')
    params.delete('clientId')
    router.push(`${pathname}?${params.toString()}`)
    setInspectorOpen(true)
  }

  const handleOpenOutreach = (lead: Lead) => {
    const idx = displayedLeads.findIndex(l => l.id === lead.id)
    setCallingCockpitIndex(idx >= 0 ? idx : 0)
    setIsCallingCockpitOpen(true)
    setOutreachLead(lead)
  }

  const handleOpenSequenceModal = (lead: Lead) => {
    setOutreachLead(lead)
    setIsOutreachOpen(true)
  }

  // OPTIMISTIC Status Update (0ms UI latency) with immutable contacted_at timestamping
  const handleUpdateLeadStatus = async (id: string, status: string, retainInCurrentView = false) => {
    const targetLead = leads.find(l => l.id === id)
    const nowIso = new Date().toISOString()
    const currentMeta = ((targetLead?.scraped_metadata || {}) as Record<string, any>)
    const shouldStampContacted = status === 'Contacted' && !currentMeta.contacted_at
    const nextMeta = shouldStampContacted
      ? {
          ...currentMeta,
          contacted_at: nowIso,
          cadence_cycle: Number(currentMeta.cadence_cycle || 1),
          cold_call_attempts: Number(currentMeta.cold_call_attempts || 0),
        }
      : currentMeta

    // 1. Instant local update
    setLeads(prev =>
      prev.map(l =>
        l.id === id
          ? ({ ...l, status, ...(shouldStampContacted ? { scraped_metadata: nextMeta as any } : {}) } as OutreachLead)
          : l
      )
    )
    if (outreachLead?.id === id) {
      setOutreachLead(prev =>
        prev ? ({ ...prev, status, ...(shouldStampContacted ? { scraped_metadata: nextMeta as any } : {}) } as Lead) : null
      )
    }

    // If retaining in session (e.g. after outreach launch), record ID so lead doesn't vanish
    if (retainInCurrentView || status === 'Contacted') {
      setContactedInSessionIds(prev => {
        const next = new Set(prev)
        next.add(id)
        return next
      })
    }

    // 2. Feedback message & Gamified Revenue Won Modal
    if (status === 'Won') {
      triggerToast('🟢 Deal marked as WON! Revenue & Retainer unlocked.')
      setWonDeal({ businessName: targetLead?.business_name || targetLead?.name || 'New Client' })
    } else if (status === 'Lost') {
      triggerToast('🔴 Lead marked as Lost.')
    } else if (status === 'Contacted') {
      triggerToast('🟡 Marked Contacted & time-marked! Day 3 follow-up auto-unlocks in 44h.')
    } else {
      triggerToast(`Status updated to ${status}.`)
    }

    // 3. Background DB persistence
    try {
      const updatePayload: Record<string, any> = { status }
      if (shouldStampContacted) {
        updatePayload.scraped_metadata = nextMeta
        updatePayload.outreach_stage = 'contacted'
      }
      const { error } = await supabase
        .from('leads')
        .update(updatePayload)
        .eq('id', id)
      if (error) throw error

      // Lock manual Day-1 receipt in Postgres so Email Autopilot NEVER resends Day 1
      if (status === 'Contacted' && targetLead?.email) {
        const pack = getLeadOutreachPack(targetLead)
        await supabase
          .from('outreach_send_receipts')
          .upsert(
            {
              lead_id: id,
              recipient_email: targetLead.email.trim().toLowerCase(),
              cycle: Number(nextMeta.cadence_cycle || 1),
              step_key: 'day1',
              status: 'sent',
              subject: pack.emailSequence.day1_subject,
              claimed_at: nextMeta.contacted_at || nowIso,
              sent_at: nextMeta.contacted_at || nowIso,
            },
            { onConflict: 'lead_id,cycle,step_key', ignoreDuplicates: true }
          )
          .then(() => {})
      }

      // 2-way sync with strategy_sessions so /admin Booked Calls & /admin/bookings auto-reflect immediately
      if (status === 'Call Booked' && targetLead) {
        try {
          const { data: existingSession } = await supabase
            .from('strategy_sessions')
            .select('id')
            .eq('lead_id', id)
            .eq('status', 'Scheduled')
            .maybeSingle()

          if (!existingSession) {
            const defaultSlot = new Date()
            defaultSlot.setDate(defaultSlot.getDate() + 1)
            defaultSlot.setHours(10, 0, 0, 0)
            await supabase.from('strategy_sessions').insert({
              lead_id: id,
              scheduled_at: defaultSlot.toISOString(),
              status: 'Scheduled',
              notes: `Booked from Lead Outreach Ledger for ${targetLead.business_name || targetLead.name}. Amend exact date, time, and agenda in Bookings.`,
            })
          }
        } catch {
          // non-blocking sync fallback
        }
      } else if (targetLead?.status === 'Call Booked' && status !== 'Call Booked') {
        try {
          const nextSessionStatus = ['Proposal Sent', 'Won'].includes(status) ? 'Completed' : 'Canceled'
          await supabase
            .from('strategy_sessions')
            .update({ status: nextSessionStatus })
            .eq('lead_id', id)
            .eq('status', 'Scheduled')
        } catch {
          // non-blocking sync fallback
        }
      }

      if (targetLead) {
        fetch('/api/admin/telegram/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            action: 'lead_status',
            status,
            previous_status: targetLead.status || null,
            business_name: targetLead.business_name || targetLead.name,
            contact_name: targetLead.name,
            email: targetLead.email,
            phone: targetLead.phone,
          }),
        }).catch(() => {})
      }

      router.refresh()

      if (status === 'STOP' && targetLead?.phone) {
        try {
          await supabase
            .from('suppressed_contacts')
            .upsert({
              phone: targetLead.phone.trim(),
              reason: 'Requested STOP / opt-out in admin',
              source: 'admin_leads_status_change',
            })
        } catch {
          // ignore if table migration pending
        }
      }
    } catch (err: any) {
      triggerToast(`Update failed: ${err.message}`)
      fetchLeads()
    }
  }

  // 1-Click Refresh that flushes in-session retained leads into the contacted ledger
  const handleManualRefresh = async () => {
    setContactedInSessionIds(new Set())
    await fetchLeads()
    triggerToast('🔄 Dashboard refreshed. Contacted leads moved to ledger.')
  }

  // Direct 1-Click WhatsApp action (Deterministic Phone Verification + Tailored Verified Message)
  const handleQuickWhatsApp = (lead: Lead) => {
    const phoneInfo = classifyPhoneNumber(lead.phone)
    if (!phoneInfo.isWhatsAppViable || !phoneInfo.cleanDigits) {
      triggerToast(`☎️ Office Landline (${phoneInfo.displayNational}). Use Email or Call Office.`)
      return
    }

    const pack = getLeadOutreachPack(lead)
    const waUrl = `https://wa.me/${phoneInfo.cleanDigits}?text=${encodeURIComponent(pack.whatsappSequence.day1)}`
    window.open(waUrl, '_blank')

    if (lead.status === 'New') {
      // Crucial: retain in current view so operator can inspect site!
      handleUpdateLeadStatus(lead.id, 'Contacted', true)
    }
  }

  const handleDeleteLead = async (id: string) => {
    const leadToDelete = leads.find(l => l.id === id)
    setLeads(prev => prev.filter(l => l.id !== id))
    triggerToast('Lead removed.')

    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id)
      if (error) throw error

      if (leadToDelete) {
        fetch('/api/admin/telegram/notify', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'same-origin',
          body: JSON.stringify({
            action: 'lead_deleted',
            previous_status: leadToDelete.status || null,
            business_name: leadToDelete.business_name || leadToDelete.name,
            contact_name: leadToDelete.name,
            email: leadToDelete.email,
            phone: leadToDelete.phone,
          }),
        }).catch(() => {})
      }

      // 2-Way Sync: notify Google Sheets webhook to delete the corresponding row
      if (leadToDelete && (leadToDelete.phone || leadToDelete.business_name)) {
        try {
          fetch('https://script.google.com/macros/s/AKfycbw4WM9582vBCmlU7sIkG48tHAQTb8uLWc-ASvtztR_s2yKuu4Ms6huGMyeMmryIFKwkPQ/exec', {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'delete_row',
              phone: leadToDelete.phone,
              business_name: leadToDelete.business_name
            })
          }).catch(() => {})
        } catch (syncErr) {
          console.warn('Google Sheets delete sync notice:', syncErr)
        }
      }
    } catch (err: any) {
      triggerToast(`Deletion failed: ${err.message}`)
      fetchLeads()
    }
  }

  const handleCreateLead = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!leadForm.name || !leadForm.email) {
      triggerToast('Name and Email are required.')
      return
    }
    setSavingLead(true)
    try {
      const { data: createdLead, error } = await supabase
        .from('leads')
        .insert({
          name: leadForm.name,
          business_name: leadForm.business_name || 'N/A',
          email: leadForm.email,
          phone: leadForm.phone || null,
          website: leadForm.website || null,
          service_interested: leadForm.service_interested || null,
          source: leadForm.source,
          status: leadForm.status,
          notes: leadForm.notes || null
        })
        .select('id')
        .single()

      if (error) throw error
      fetch('/api/admin/telegram/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'new_lead',
          id: createdLead?.id || null,
          name: leadForm.name,
          business_name: leadForm.business_name || leadForm.name,
          email: leadForm.email,
          phone: leadForm.phone || null,
          website: leadForm.website || null,
          is_mobile: classifyPhoneNumber(leadForm.phone).isWhatsAppViable,
        }),
      }).catch(() => {})
      triggerToast('Lead created successfully.')
      setShowNewModal(false)
      fetchLeads()
    } catch (err: any) {
      triggerToast(`Creation failed: ${err.message}`)
    } finally {
      setSavingLead(false)
    }
  }

  const fetchLeads = useCallback(async (tabOverride?: 'active' | 'archived' | 'spam') => {
    const targetTab = tabOverride || activeTab
    setLoading(true)
    setLoadError(null)
    try {
      const params = new URLSearchParams()
      params.set('tab', targetTab)

      const res = await fetch(`/api/admin/leads?${params.toString()}`, {
        cache: 'no-store',
        credentials: 'same-origin',
      })
      if (res.ok) {
        const payload = await res.json()
        setLeads(payload.leads ?? [])
        return
      }

      // Fallback to direct browser Supabase query if API route returns non-200
      let fallbackQuery = supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false })

      if (targetTab === 'active') {
        fallbackQuery = fallbackQuery.eq('is_archived', false).neq('status', 'Spam')
      } else if (targetTab === 'archived') {
        fallbackQuery = fallbackQuery.eq('is_archived', true).neq('status', 'Spam')
      } else if (targetTab === 'spam') {
        fallbackQuery = fallbackQuery.eq('status', 'Spam')
      }

      const { data: fallbackData, error: fallbackError } = await fallbackQuery
      if (fallbackError) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || fallbackError.message || `Request failed (${res.status})`)
      }
      setLeads((fallbackData as Lead[]) ?? [])
    } catch (err: any) {
      const msg = err?.message || 'Unable to load leads'
      setLoadError(msg)
      triggerToast(`Fetch error: ${msg}`)
    } finally {
      setLoading(false)
    }
  }, [activeTab, supabase])

  useEffect(() => {
    const statusParam = searchParams.get('status')
    if (statusParam) {
      setStatusFilter([statusParam])
      setQueueFilter('all')
      setQuickFilter('all')
      setMasterStream('all')
    }
    const queueParam = searchParams.get('queue')
    if (
      queueParam &&
      ['todays_queue', 'ready_to_whatsapp', 'due_followup', 'active_pipeline', 'needs_review', 'all'].includes(queueParam)
    ) {
      if (queueParam === 'due_followup') {
        setQuickFilter('follow_up')
        setFollowUpSubFilter('due_now')
        setQueueFilter('all')
      } else {
        setQueueFilter(queueParam as ActionQueue)
        setQuickFilter('all')
      }
      setStatusFilter([])
      setMasterStream('all')
    }
    if (searchParams.get('create') === 'true' || searchParams.get('action') === 'new') {
      setLeadForm({ name: '', business_name: '', email: '', phone: '', website: '', service_interested: '', source: 'manual', status: 'New', notes: '' })
      setShowNewModal(true)
    }
    if (searchParams.get('cockpit') === 'true') {
      setIsCallingCockpitOpen(true)
    }
  }, [searchParams])

  useEffect(() => {
    setSelectedIds([])
  }, [activeTab, search, statusFilter, serviceFilter, sourceFilter, queueFilter, quickFilter, masterStream])

  useEffect(() => {
    // Skip redundant mount fetch when SSR already hydrated active leads
    if (activeTab === 'active' && hasHydratedActiveTabRef.current) {
      hasHydratedActiveTabRef.current = false
      return
    }
    fetchLeads(activeTab)
  }, [activeTab, fetchLeads])

  // Extract clean distinct sub-categories / niches from the loaded dataset
  const availableTrades = useMemo(() => {
    const counts: Record<string, number> = {}
    leads.forEach((l) => {
      const clean = cleanBusinessNicheLabel(
        l.local_business_niche || (l.scraped_metadata as any)?.business_type || l.scraped_metadata?.trade
      )
      counts[clean] = (counts[clean] || 0) + 1
    })
    return Object.entries(counts).sort((a, b) => b[1] - a[1])
  }, [leads])

  // Queue & Quick Filter Counts Computation
  const filterCounts = useMemo(() => {
    let inbound = 0
    let freshNew = 0
    let contacted = 0
    let readyToWhatsApp = 0
    let landlines = 0
    let activePipeline = 0
    let needsReview = 0
    let dueFollowUpNow = 0
    let dueDay3 = 0
    let dueDay5 = 0
    let dueDay7 = 0
    let dueColdCall = 0
    let dueReloop = 0
    let coolingDown = 0

    leads.forEach((l) => {
      const phoneInfo = classifyPhoneNumber(l.phone)
      const pathway = getLeadPathway(l)
      const cadence = getLeadFollowUpCadence(l, nowTick)

      if (isInboundLead(l)) {
        inbound++
      }
      if (l.status === 'New') {
        freshNew++
        if (phoneInfo.isWhatsAppViable) readyToWhatsApp++
      }
      if (l.status === 'Contacted') {
        contacted++
        const meta = (l.scraped_metadata || {}) as Record<string, any>
        const pausedFromCadence = Boolean(
          meta.replied_at ||
            meta.bounced_at ||
            meta.grade === 'Hold' ||
            meta.verification_status === 'disqualified_misclassified'
        )
        if (!pausedFromCadence) {
          if (cadence.isDueNow) dueFollowUpNow++
          if (cadence.stage === 'due_day3') dueDay3++
          if (cadence.stage === 'due_day5') dueDay5++
          if (cadence.stage === 'due_day7') dueDay7++
          if (cadence.stage === 'due_cold_call') dueColdCall++
          if (cadence.stage === 'due_reloop') dueReloop++
          if (cadence.isCooling) coolingDown++
        }
      }
      if (phoneInfo.type === 'uk_landline') {
        landlines++
      }
      if (['Call Booked', 'Proposal Sent', 'Won'].includes(l.status)) {
        activePipeline++
      }
      if (pathway === 'NEEDS_REVIEW' || phoneInfo.type === 'invalid' || (!l.phone && !l.website)) {
        needsReview++
      }
    })

    const todaysQueueCount = Math.min(
      10,
      leads.filter((l) => {
        if (l.status !== 'New' && l.status !== 'Review requested') return false
        const meta = (l.scraped_metadata || {}) as Record<string, any>
        return meta.verification_status !== 'disqualified_misclassified' && meta.grade !== 'Hold' && meta.grade !== 'C'
      }).length
    )

    return {
      total: leads.length,
      inbound,
      todaysQueue: todaysQueueCount,
      freshNew,
      contacted,
      readyToWhatsApp,
      landlines,
      activePipeline,
      needsReview,
      dueFollowUpNow,
      dueDay3,
      dueDay5,
      dueDay7,
      dueColdCall,
      dueReloop,
      coolingDown,
    }
  }, [leads, nowTick])

  // Filtered Leads by Search, Service, Source, Action Queue, Quick Filter, Sub-category, and Directional Sorting
  const displayedLeads = useMemo(() => {
    let list = leads

    // 0. Instant 0ms client-side search & service/source filters
    if (serviceFilter !== 'All') {
      list = list.filter((l) => l.service_interested === serviceFilter)
    }
    if (sourceFilter !== 'All') {
      list = list.filter((l) => l.source === sourceFilter)
    }
    const q = search.trim().toLowerCase()
    if (q) {
      list = list.filter((l) => {
        const hay = [
          l.name,
          l.business_name,
          l.email,
          l.phone,
          l.website,
          l.local_business_niche,
          l.scraped_metadata?.trade,
          l.scraped_metadata?.address,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
    }

    if (activeTab === 'active') {
      // Status filter from Motion Stats Grid (Fresh Leads, Contacted, Won, Lost, etc.)
      if (statusFilter.length > 0) {
        list = list.filter((l) => statusFilter.includes(l.status))
      }

      // 1. Direct Quick Filter (Inbound vs New Leads vs Contacted Leads vs Pipeline)
      if (quickFilter === 'inbound') {
        list = list.filter((l) => isInboundLead(l))
      } else if (quickFilter === 'new') {
        list = list.filter((l) => l.status === 'New' || contactedInSessionIds.has(l.id))
      } else if (quickFilter === 'follow_up') {
        list = list.filter((l) => {
          if (l.status !== 'Contacted') return false
          const cadence = getLeadFollowUpCadence(l, nowTick)
          if (followUpSubFilter === 'due_day3') return cadence.stage === 'due_day3'
          if (followUpSubFilter === 'due_day5') return cadence.stage === 'due_day5'
          if (followUpSubFilter === 'due_day7') return cadence.stage === 'due_day7'
          if (followUpSubFilter === 'due_cold_call') return cadence.stage === 'due_cold_call' || cadence.stage === 'due_reloop'
          if (followUpSubFilter === 'cooling_down') return cadence.isCooling
          return cadence.isDueNow
        })
      } else if (quickFilter === 'contacted') {
        list = list.filter((l) => l.status === 'Contacted')
        if (followUpSubFilter === 'due_now') {
          list = list.filter((l) => getLeadFollowUpCadence(l, nowTick).isDueNow)
        } else if (followUpSubFilter === 'due_day3') {
          list = list.filter((l) => getLeadFollowUpCadence(l, nowTick).stage === 'due_day3')
        } else if (followUpSubFilter === 'due_day5') {
          list = list.filter((l) => getLeadFollowUpCadence(l, nowTick).stage === 'due_day5')
        } else if (followUpSubFilter === 'due_day7') {
          list = list.filter((l) => getLeadFollowUpCadence(l, nowTick).stage === 'due_day7')
        } else if (followUpSubFilter === 'due_cold_call') {
          list = list.filter((l) => {
            const st = getLeadFollowUpCadence(l, nowTick).stage
            return st === 'due_cold_call' || st === 'due_reloop'
          })
        } else if (followUpSubFilter === 'cooling_down') {
          list = list.filter((l) => getLeadFollowUpCadence(l, nowTick).isCooling)
        }
      } else if (quickFilter === 'pipeline') {
        list = list.filter((l) => ['Call Booked', 'Proposal Sent', 'Won'].includes(l.status))
      } else if (quickFilter === 'landlines') {
        list = list.filter((l) => classifyPhoneNumber(l.phone).type === 'uk_landline')
      } else if (quickFilter === 'needs_review') {
        list = list.filter((l) => {
          const pathway = getLeadPathway(l)
          const phoneInfo = classifyPhoneNumber(l.phone)
          return pathway === 'NEEDS_REVIEW' || phoneInfo.type === 'invalid' || (!l.phone && !l.website)
        })
      } else {
        // 2. Action Queue Filter (when quickFilter === 'all')
        if (queueFilter === 'todays_queue') {
          list = list
            .filter((l) => l.status === 'New' || l.status === 'Review requested' || contactedInSessionIds.has(l.id))
            .sort((a, b) => {
              const gradeOrder: Record<string, number> = { A: 1, B: 2, C: 3, 'Hold: nothing verified': 4 }
              const gradeA = (a.scraped_metadata?.grade as string) || (a.scraped_metadata?.audit_analysis?.grade as string) || 'B'
              const gradeB = (b.scraped_metadata?.grade as string) || (b.scraped_metadata?.audit_analysis?.grade as string) || 'B'
              const rankA = gradeOrder[gradeA] || 3
              const rankB = gradeOrder[gradeB] || 3
              return rankA - rankB
            })
            .slice(0, 10)
        } else if (queueFilter === 'ready_to_whatsapp') {
          list = list.filter((l) => {
            if (contactedInSessionIds.has(l.id)) return true
            const phoneInfo = classifyPhoneNumber(l.phone)
            return l.status === 'New' && phoneInfo.isWhatsAppViable
          })
        } else if (queueFilter === 'due_followup') {
          list = list.filter((l) => {
            if (l.status !== 'Contacted') return false
            const cadence = getLeadFollowUpCadence(l, nowTick)
            if (followUpSubFilter === 'due_day3') return cadence.stage === 'due_day3'
            if (followUpSubFilter === 'due_day5') return cadence.stage === 'due_day5'
            if (followUpSubFilter === 'due_day7') return cadence.stage === 'due_day7'
            if (followUpSubFilter === 'due_cold_call') return cadence.stage === 'due_cold_call' || cadence.stage === 'due_reloop'
            if (followUpSubFilter === 'cooling_down') return cadence.isCooling
            return cadence.isDueNow
          })
        } else if (queueFilter === 'active_pipeline') {
          list = list.filter((l) => ['Call Booked', 'Proposal Sent', 'Won'].includes(l.status))
        } else if (queueFilter === 'needs_review') {
          list = list.filter((l) => {
            const pathway = getLeadPathway(l)
            const phoneInfo = classifyPhoneNumber(l.phone)
            return pathway === 'NEEDS_REVIEW' || phoneInfo.type === 'invalid' || (!l.phone && !l.website)
          })
        }
      }
    }

    // 3. Sub-Category / Trade Filter
    if (tradeFilter !== 'All') {
      list = list.filter((l) => {
        const clean = cleanBusinessNicheLabel(
          l.local_business_niche || (l.scraped_metadata as any)?.business_type || l.scraped_metadata?.trade
        )
        return clean.toLowerCase() === tradeFilter.toLowerCase()
      })
    }

    // 4. Directional Sorting ("Latest to Last" / Chronological & Attributes)
    list = [...list].sort((a, b) => {
      let comparison = 0

      if (sortBy === 'created_at') {
        const dateA = new Date(a.created_at).getTime()
        const dateB = new Date(b.created_at).getTime()
        comparison = dateB - dateA
      } else if (sortBy === 'rating') {
        const ratingA = Number(a.scraped_metadata?.rating || 0)
        const ratingB = Number(b.scraped_metadata?.rating || 0)
        comparison = ratingB - ratingA
      } else if (sortBy === 'reviews') {
        const revA = Number(a.scraped_metadata?.reviews_count || (a.scraped_metadata as any)?.reviews || 0)
        const revB = Number(b.scraped_metadata?.reviews_count || (b.scraped_metadata as any)?.reviews || 0)
        comparison = revB - revA
      } else if (sortBy === 'name') {
        const nameA = (a.business_name || a.name || '').toLowerCase()
        const nameB = (b.business_name || b.name || '').toLowerCase()
        comparison = nameA.localeCompare(nameB)
      } else if (sortBy === 'trade') {
        const tradeA = (a.local_business_niche || a.scraped_metadata?.trade || '').toLowerCase()
        const tradeB = (b.local_business_niche || b.scraped_metadata?.trade || '').toLowerCase()
        comparison = tradeA.localeCompare(tradeB)
      }

      return sortDirection === 'asc' ? -comparison : comparison
    })

    return list
  }, [leads, search, serviceFilter, sourceFilter, statusFilter, queueFilter, quickFilter, followUpSubFilter, tradeFilter, sortBy, sortDirection, activeTab, contactedInSessionIds, nowTick])

  const toggleStatus = (s: string) => {
    setStatusFilter((prev) => {
      const next = prev.includes(s) ? prev.filter((x) => x !== s) : [s]
      setQueueFilter('all')
      setQuickFilter('all')
      setMasterStream('all')
      setTradeFilter('All')
      return next
    })
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedIds(displayedLeads.map((l) => l.id))
    } else {
      setSelectedIds([])
    }
  }

  const handleSelectRow = (id: string, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id])
    } else {
      setSelectedIds((prev) => prev.filter((x) => x !== id))
    }
  }

  const handleBulkStatusUpdate = async (status: string) => {
    if (selectedIds.length === 0) return
    setLoading(true)
    const nowIso = new Date().toISOString()
    try {
      if (status === 'Contacted') {
        const targets = leads.filter((l) => selectedIds.includes(l.id))
        for (const t of targets) {
          const currentMeta = (t.scraped_metadata || {}) as Record<string, any>
          const nextMeta = currentMeta.contacted_at
            ? currentMeta
            : {
                ...currentMeta,
                contacted_at: nowIso,
                cadence_cycle: Number(currentMeta.cadence_cycle || 1),
                cold_call_attempts: Number(currentMeta.cold_call_attempts || 0),
              }
          await supabase
            .from('leads')
            .update({ status: 'Contacted', outreach_stage: 'contacted', scraped_metadata: nextMeta })
            .eq('id', t.id)
        }
      } else {
        const { error } = await supabase
          .from('leads')
          .update({ status })
          .in('id', selectedIds)
        if (error) throw error
      }
      triggerToast(`Updated status to ${status} for ${selectedIds.length} leads.`)
      setSelectedIds([])
      fetchLeads()
    } catch (err: any) {
      triggerToast(`Update failed: ${err.message}`)
      setLoading(false)
    }
  }

  const handleBulkMarkFollowUp = async (stage: 1 | 2 | 3) => {
    if (selectedIds.length === 0) return
    setLoading(true)
    const nowIso = new Date().toISOString()
    try {
      const targets = leads.filter((l) => selectedIds.includes(l.id))
      for (const t of targets) {
        const currentMeta = (t.scraped_metadata || {}) as Record<string, any>
        const stagePatch =
          stage === 1
            ? { follow_up_1_sent_at: nowIso }
            : stage === 2
            ? { follow_up_2_sent_at: nowIso }
            : { follow_up_3_sent_at: nowIso, follow_up_final_sent_at: nowIso }
        const updatedMeta = {
          ...currentMeta,
          contacted_at: currentMeta.contacted_at || nowIso,
          cadence_cycle: Number(currentMeta.cadence_cycle || 1),
          ...stagePatch,
        }
        await supabase.from('leads').update({ scraped_metadata: updatedMeta }).eq('id', t.id)
      }
      const dayLabel = stage === 1 ? 'Day 3' : stage === 2 ? 'Day 5' : 'Day 7'
      triggerToast(`✓ Marked ${dayLabel} Follow-Up sent for ${selectedIds.length} leads!`)
      setSelectedIds([])
      fetchLeads()
    } catch (err: any) {
      triggerToast(`Bulk follow-up failed: ${err.message}`)
      setLoading(false)
    }
  }

  const handleBulkDelete = async () => {
    if (selectedIds.length === 0) return
    if (!confirm(`Are you sure you want to permanently delete the ${selectedIds.length} selected leads?`)) return
    setLoading(true)
    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .in('id', selectedIds)

      if (error) throw error
      triggerToast(`Permanently deleted ${selectedIds.length} leads.`)
      setSelectedIds([])
      fetchLeads()
    } catch (err: any) {
      triggerToast(`Deletion failed: ${err.message}`)
      setLoading(false)
    }
  }

  const getCardBorderClass = (status: string) => {
    if (status === 'Won') {
      return 'card-depth border-emerald-500/35 hover:border-emerald-500/55'
    }
    return 'card-depth'
  }

  const getRowHighlightClass = (status: string, isChecked: boolean, isInspected: boolean) => {
    if (isInspected) {
      return 'bg-[#141417] border-l-2 border-l-[#DAA640]'
    }
    if (isChecked) {
      return 'bg-[#141417] border-l-2 border-l-white/40'
    }
    return 'hover:bg-[#141417]/60 border-l-2 border-l-transparent transition-colors'
  }

  return (
    <div className="space-y-6 sm:space-y-8 relative">
      {/* Toast Alert */}
      {toast && (
        <div className="fixed top-4 left-4 z-50 px-4 py-3 rounded-xl bg-[#0B0B0D]/95 border border-[#DAA640]/40 text-sm font-semibold text-white shadow-2xl flex items-center gap-2 animate-fade-in backdrop-blur-md">
          <CheckCircle2 size={16} className="text-[#DAA640]" /> {toast}
        </div>
      )}

      {/* Header (Clean Executive Typography) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white tracking-tight">Lead Outreach Ledger</h1>
          <p className="text-sm text-zinc-400">
            Import verified CSV prospect drops, send tailored Email &amp; WhatsApp 1-week sequences, and convert Wealth prospects into clients.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center flex-wrap">
          <button
            onClick={() => {
              setCallingCockpitIndex(0)
              setIsCallingCockpitOpen(true)
            }}
            disabled={displayedLeads.length === 0}
            className="flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-bold rounded-xl bg-gradient-to-r from-[#DCAE53] to-[#DAA640] hover:from-[#E5B85C] hover:to-[#E5B85C] text-[#09090B] transition-all cursor-pointer shadow-lg shadow-[#DCAE53]/20 disabled:opacity-40 disabled:cursor-not-allowed active:scale-95"
            title="Launch Calling & Outreach Cockpit"
          >
            <Phone size={14} className="fill-[#09090B]" />
            <span>Calling Cockpit ({selectedIds.length > 0 ? selectedIds.length : displayedLeads.length})</span>
          </button>
          <button
            onClick={() => setIsSprintOpen(true)}
            disabled={displayedLeads.length === 0}
            className={`flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-bold rounded-xl border transition-all cursor-pointer shadow-sm disabled:opacity-40 disabled:cursor-not-allowed ${
              selectedIds.length > 0
                ? 'bg-amber-400 text-black border-amber-400 shadow-amber-400/20'
                : 'bg-amber-400/15 border-amber-400/30 text-amber-300 hover:bg-amber-400/25'
            }`}
            title="Start sequential Email & WhatsApp outreach sprint through current queue"
          >
            <Zap size={14} className={selectedIds.length > 0 ? 'text-black' : 'text-amber-400'} />
            <span>
              {selectedIds.length > 0
                ? `Sprint Selected (${selectedIds.length})`
                : `Sprint (${displayedLeads.length})`}
            </span>
          </button>
          <button
            onClick={handleBatchAutoAudit}
            disabled={isBatchAuditing || (selectedIds.length === 0 && unauditedLeads.length === 0)}
            className={`flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-xl border transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              unauditedLeads.length > 0 || selectedIds.length > 0
                ? 'bg-sky-500/15 border-sky-500/35 text-sky-300 hover:bg-sky-500/25'
                : 'bg-[#141417] border-white/10 text-zinc-400'
            }`}
            title="Run live forensic website audit and build verified 1-week Email & WhatsApp sequences"
          >
            <RefreshCw size={14} className={isBatchAuditing ? 'animate-spin text-sky-300' : 'text-sky-400'} />
            <span>
              {isBatchAuditing && batchAuditProgress
                ? `Auditing (${batchAuditProgress.done}/${batchAuditProgress.total})…`
                : selectedIds.length > 0
                ? `Audit Selected (${selectedIds.length})`
                : `Auto-Audit (${unauditedLeads.length})`}
            </span>
          </button>
          <button
            onClick={() => setIsSheetSyncOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-xl bg-[#141417] border border-emerald-500/30 text-emerald-300 hover:text-white hover:bg-emerald-500/10 transition-all cursor-pointer"
            title="Upload CSV prospect drops or reset CRM to 0"
          >
            <UploadCloud size={14} className="text-emerald-400" />
            <span>Import CSV</span>
          </button>
          <button
            onClick={() => setIsV3QueueOpen(true)}
            className="flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-bold rounded-xl bg-[#C9A227]/15 border border-[#C9A227]/40 text-[#E0B84C] hover:text-[#070709] hover:bg-[#C9A227] transition-all cursor-pointer"
            title="Review 6×19 forensic proof, open live AAA previews, and send V3 Email 1 in 1 click"
          >
            <Send size={14} />
            <span>V3 Approval Queue</span>
          </button>
          <button
            onClick={() => setIsAutopilotOpen(true)}
            className={`flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-bold rounded-xl border transition-all cursor-pointer ${
              liveDripState.running
                ? 'bg-emerald-500/25 border-emerald-400/50 text-emerald-100 animate-pulse'
                : autopilotEnabled
                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 hover:text-white hover:bg-emerald-500/25'
                : 'bg-purple-500/15 border-purple-500/35 text-purple-200 hover:text-white hover:bg-purple-500/25'
            }`}
            title="Open Email Autopilot Control Center, Dry-Run Preview & Anti-Duplicate Guard"
          >
            {liveDripState.running || autopilotEnabled ? (
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
            ) : (
              <ShieldCheck size={14} className="text-purple-300" />
            )}
            <span>
              {liveDripState.running
                ? `Drip Live (${liveDripState.sent} sent${liveDripState.countdown > 0 ? ` · ${Math.floor(liveDripState.countdown / 60)}m ${liveDripState.countdown % 60}s` : ''})`
                : autopilotEnabled
                ? `Autopilot ON (${autopilotTodayDay1.sent}/${autopilotTodayDay1.cap})`
                : autopilotEnabled === false
                ? 'Autopilot Paused'
                : 'Email Autopilot'}
            </span>
          </button>
          <button
            onClick={handleTestTelegram}
            disabled={isTestingTelegram}
            className="flex items-center gap-2 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-xl bg-[#141417] border border-sky-500/30 text-sky-300 hover:text-white hover:bg-sky-500/10 transition-all cursor-pointer disabled:opacity-50"
            title="Send a live test notification to @mercian_lead_alert_bot on Telegram"
          >
            <Send size={13} className={isTestingTelegram ? 'animate-pulse text-sky-300' : 'text-sky-400'} />
            <span>{isTestingTelegram ? 'Pinging…' : 'Test Telegram'}</span>
          </button>
          <button
            onClick={() => {
              setLeadForm({ name: '', business_name: '', email: '', phone: '', website: '', service_interested: '', source: 'manual', status: 'New', notes: '' })
              setShowNewModal(true)
            }}
            className="flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-bold rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black shadow-sm transition-all cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Lead</span>
          </button>
        </div>
      </div>

      {/* Persistent Fetch Error Banner (never silently show 0) */}
      {loadError && (
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between gap-3 text-xs text-rose-200">
          <div className="flex items-center gap-2">
            <AlertTriangle size={15} className="text-rose-400 shrink-0" />
            <span>Unable to refresh leads: {loadError}</span>
          </div>
          <button
            onClick={() => fetchLeads()}
            className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-100 font-semibold cursor-pointer shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* 4-STREAM OPERATIONAL ENGINE (High-Converting Architecture)                */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 p-1.5 rounded-2xl bg-[#0B0B0D] border border-white/10 shadow-xl">
        <button
          onClick={() => {
            setMasterStream('inbound')
            setQuickFilter('inbound')
            setQueueFilter('all')
            setStatusFilter([])
            setTradeFilter('All')
          }}
          className={`p-3.5 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
            masterStream === 'inbound'
              ? 'bg-[#141417] border border-amber-400/50 shadow-md shadow-amber-400/5'
              : 'hover:bg-white/5 border border-transparent text-zinc-400'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🔥</span>
            <div>
              <div className="text-xs font-bold text-white">Inbound Leads</div>
              <div className="text-[10px] text-zinc-400 font-mono">Website & /book</div>
            </div>
          </div>
          <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-lg bg-amber-400/15 text-amber-300 border border-amber-400/30">
            {filterCounts.inbound}
          </span>
        </button>

        <button
          onClick={() => {
            setMasterStream('strike_list')
            setQuickFilter('new')
            setQueueFilter('all')
            setStatusFilter([])
            setTradeFilter('All')
          }}
          className={`p-3.5 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
            masterStream === 'strike_list'
              ? 'bg-[#141417] border border-emerald-400/50 shadow-md shadow-emerald-400/5'
              : 'hover:bg-white/5 border border-transparent text-zinc-400'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">📞</span>
            <div>
              <div className="text-xs font-bold text-white">Call Strike List</div>
              <div className="text-[10px] text-emerald-400 font-mono">Audited & Ready</div>
            </div>
          </div>
          <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-lg bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
            {filterCounts.freshNew}
          </span>
        </button>

        <button
          onClick={() => {
            setMasterStream('follow_up')
            setQuickFilter('contacted')
            setFollowUpSubFilter('all')
            setQueueFilter('all')
            setStatusFilter([])
            setTradeFilter('All')
          }}
          className={`p-3.5 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
            masterStream === 'follow_up'
              ? 'bg-[#141417] border border-sky-400/50 shadow-md shadow-sky-400/5'
              : 'hover:bg-white/5 border border-transparent text-zinc-400'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🔄</span>
            <div>
              <div className="text-xs font-bold text-white">Follow-Up Cadence</div>
              <div className="text-[10px] text-sky-400 font-mono">All Contacted</div>
            </div>
          </div>
          <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-lg bg-sky-500/15 text-sky-300 border border-sky-500/30">
            {filterCounts.contacted}
          </span>
        </button>

        <button
          onClick={() => {
            setMasterStream('all')
            setQuickFilter('all')
            setQueueFilter('all')
            setStatusFilter([])
            setTradeFilter('All')
            setServiceFilter('All')
            setSourceFilter('All')
          }}
          className={`p-3.5 rounded-xl flex items-center justify-between text-left transition-all cursor-pointer ${
            masterStream === 'all' || masterStream === 'scraper_inbox'
              ? 'bg-[#141417] border border-white/30 shadow-md shadow-white/5'
              : 'hover:bg-white/5 border border-transparent text-zinc-400'
          }`}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">📥</span>
            <div>
              <div className="text-xs font-bold text-white">All Leads Pool</div>
              <div className="text-[10px] text-zinc-400 font-mono">Full Active CRM</div>
            </div>
          </div>
          <span className="text-xs font-bold font-mono px-2 py-0.5 rounded-lg bg-white/10 text-zinc-300 border border-white/10">
            {filterCounts.total}
          </span>
        </button>
      </div>

      {/* Motion Stats Grid */}
      <section className="grid grid-cols-2 sm:grid-cols-3 2xl:grid-cols-6 gap-3 sm:gap-4">
        {[
          { key: 'New', label: 'Fresh Leads', dot: 'bg-zinc-400', icon: Inbox, iconColor: 'text-zinc-300', iconBg: 'bg-white/5', trend: 'Uncontacted' },
          { key: 'Contacted', label: 'Contacted', dot: 'bg-amber-400', icon: MessageSquare, iconColor: 'text-amber-400', iconBg: 'bg-amber-400/10', trend: 'Outreach Sent' },
          { key: 'Call Booked', label: 'Call Booked', dot: 'bg-amber-400', icon: Calendar, iconColor: 'text-amber-400', iconBg: 'bg-amber-400/10', trend: 'Audit Set' },
          { key: 'Proposal Sent', label: 'Proposal Sent', dot: 'bg-amber-400', icon: Send, iconColor: 'text-amber-400', iconBg: 'bg-amber-400/10', trend: 'Pending Sign' },
          { key: 'Won', label: 'Won Deals', dot: 'bg-emerald-400', icon: Trophy, iconColor: 'text-emerald-400', iconBg: 'bg-emerald-400/10', trend: 'Retainer Active' },
          { key: 'Lost', label: 'Lost', dot: 'bg-rose-500', icon: XCircle, iconColor: 'text-rose-400', iconBg: 'bg-rose-500/10', trend: 'Disqualified' },
        ].map((item) => {
          const Icon = item.icon
          const activeCount = statusCounts[item.key] || 0
          const historicalCount = item.key === 'New' ? 0 : (historicalStatusCounts[item.key] || 0)
          const count = activeCount + historicalCount
          const isSelected = statusFilter.includes(item.key)
          return (
            <button
              type="button"
              key={item.key}
              onClick={() => toggleStatus(item.key)}
              className={`p-4 sm:p-5 flex flex-col justify-between text-left transition-all cursor-pointer card-depth relative group min-h-[120px] ${
                isSelected ? 'card-depth-active' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-1 w-full">
                <span className="text-[11px] font-mono uppercase tracking-wider text-zinc-400 font-medium truncate">
                  {item.label}
                </span>
                <div className={`w-7 h-7 rounded-xl ${item.iconBg} border border-white/10 flex items-center justify-center shrink-0 ${item.iconColor} group-hover:scale-105 transition-transform`}>
                  <Icon size={13} />
                </div>
              </div>
              <div className="my-1 flex items-baseline gap-2">
                <span className="text-2xl font-bold text-white font-sans tracking-tight">
                  {count}
                </span>
                {historicalCount > 0 && (
                  <span className="text-[10px] font-mono text-zinc-500">
                    ({activeCount} active)
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/5 w-full min-w-0">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-mono text-zinc-400 truncate min-w-0">
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.dot}`} />
                  <span className="truncate">{item.trend}</span>
                </span>
                <span className={`text-[10px] font-mono transition-colors flex items-center gap-0.5 shrink-0 ${
                  isSelected ? 'text-[#DAA640] font-bold' : 'text-zinc-500 group-hover:text-zinc-300'
                }`}>
                  {isSelected ? 'Active' : 'Filter'} <ArrowUpRight size={10} />
                </span>
              </div>
            </button>
          )
        })}
      </section>

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* EXECUTIVE 2-WEEK CLOSED-LOOP CADENCE HUB (Auto-refreshes live every 60s)   */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#141417] to-amber-500/5 border border-amber-500/30 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-lg backdrop-blur-sm animate-fade-in">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/40 text-amber-300 flex items-center justify-center shrink-0">
            <Clock size={20} className="text-amber-400" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm font-bold text-white tracking-wide">2-Week Outreach Loop Hub</h2>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/40 animate-pulse">
                {filterCounts.dueFollowUpNow} Due Today
              </span>
              {filterCounts.dueColdCall > 0 && (
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#DAA640]/20 text-[#F5D90A] border border-[#DAA640]/40">
                  {filterCounts.dueColdCall} Week-2 Calls
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400 mt-0.5">
              <span className="text-amber-300 font-semibold">{filterCounts.dueDay3} Day 3</span> •{' '}
              <span className="text-orange-300 font-semibold">{filterCounts.dueDay5} Day 5</span> •{' '}
              <span className="text-rose-300 font-semibold">{filterCounts.dueDay7} Day 7</span> •{' '}
              <span className="text-[#F5D90A] font-semibold">{filterCounts.dueColdCall} Week-2 Cold Calls</span> •{' '}
              <span className="text-sky-300 font-semibold">{filterCounts.coolingDown} cooling</span> · Auto-refreshes every other day (Week 1) → Week 2 Cold Calling loop.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-stretch md:self-auto flex-wrap">
          <button
            onClick={() => {
              setQuickFilter('follow_up')
              setFollowUpSubFilter('due_now')
              setStatusFilter([])
              setQueueFilter('all')
            }}
            className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer ${
              quickFilter === 'follow_up' && (followUpSubFilter === 'all' || followUpSubFilter === 'due_now')
                ? 'bg-amber-400 text-black shadow-amber-400/20'
                : 'bg-amber-400/20 hover:bg-amber-400/30 text-amber-300 border border-amber-400/40'
            }`}
          >
            <Sparkles size={13} />
            <span>Review {filterCounts.dueFollowUpNow} Due Today</span>
          </button>
          <button
            onClick={() => {
              setQuickFilter('follow_up')
              setFollowUpSubFilter('due_cold_call')
              setStatusFilter([])
              setQueueFilter('all')
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              quickFilter === 'follow_up' && followUpSubFilter === 'due_cold_call'
                ? 'bg-[#DAA640] text-black'
                : 'bg-[#DAA640]/10 hover:bg-[#DAA640]/20 text-[#F5D90A] border border-[#DAA640]/35'
            }`}
          >
            <Phone size={12} />
            <span>Week 2 Calls ({filterCounts.dueColdCall + filterCounts.dueReloop})</span>
          </button>
          <button
            onClick={() => {
              setQuickFilter('follow_up')
              setFollowUpSubFilter('cooling_down')
              setStatusFilter([])
              setQueueFilter('all')
            }}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
              quickFilter === 'follow_up' && followUpSubFilter === 'cooling_down'
                ? 'bg-white text-black font-bold'
                : 'bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10'
            }`}
          >
            <span>Cooling ({filterCounts.coolingDown})</span>
          </button>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* 1. IN-SESSION RETENTION BANNER (Keeps contacted leads accessible)          */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      {contactedInSessionIds.size > 0 && (
        <div className="p-3.5 rounded-2xl bg-amber-400/10 border border-amber-400/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-amber-200 shadow-sm animate-fade-in">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
              <Zap size={16} />
            </div>
            <div>
              <p className="font-bold text-white text-xs">
                {contactedInSessionIds.size} lead{contactedInSessionIds.size > 1 ? 's' : ''} contacted during this session
              </p>
              <p className="text-[11px] text-amber-300/80">
                Kept visible in this view so you can re-assess their site and dossier. They will cleanly move to Contacted once you refresh.
              </p>
            </div>
          </div>
          <button
            onClick={handleManualRefresh}
            className="px-3.5 py-1.5 rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-sm shrink-0 self-end sm:self-center active:scale-95"
          >
            <RefreshCw size={12} />
            <span>Refresh Dashboard</span>
          </button>
        </div>
      )}

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* 2. DEDICATED 1-CLICK QUICK FILTER BAR (New vs Contacted vs Pipeline)       */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      {activeTab === 'active' && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1 touch-pan-x">
            <button
              onClick={() => { setMasterStream('all'); setQuickFilter('all'); setQueueFilter('all'); setStatusFilter([]); setTradeFilter('All'); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                quickFilter === 'all' && statusFilter.length === 0 && queueFilter === 'all'
                  ? 'bg-white text-black font-bold shadow-md'
                  : 'bg-[#141417] text-zinc-400 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              <Inbox size={13} />
              <span>All Leads</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${quickFilter === 'all' && statusFilter.length === 0 && queueFilter === 'all' ? 'bg-black/15 text-black' : 'bg-white/5 text-zinc-400'}`}>
                {filterCounts.total}
              </span>
            </button>

            <button
              onClick={() => { setMasterStream('strike_list'); setQuickFilter('new'); setStatusFilter([]); setQueueFilter('all'); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                quickFilter === 'new'
                  ? 'bg-amber-400 text-black font-bold shadow-md shadow-amber-400/20'
                  : 'bg-[#141417] text-zinc-400 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              <Zap size={13} className={quickFilter === 'new' ? 'text-black' : 'text-amber-400'} />
              <span>New Leads</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${quickFilter === 'new' ? 'bg-black/20 text-black' : 'bg-amber-400/10 text-amber-400'}`}>
                {filterCounts.freshNew}
              </span>
            </button>

            <button
              onClick={() => { setMasterStream('follow_up'); setQuickFilter('follow_up'); setFollowUpSubFilter('all'); setStatusFilter([]); setQueueFilter('all'); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                quickFilter === 'follow_up'
                  ? 'bg-amber-400 text-black font-bold shadow-md shadow-amber-400/20'
                  : 'bg-[#141417] text-amber-300 hover:text-amber-200 border border-amber-400/30'
              }`}
            >
              <Clock size={13} className={quickFilter === 'follow_up' ? 'text-black' : 'text-amber-400'} />
              <span>Due Follow-Ups</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono font-bold ${quickFilter === 'follow_up' ? 'bg-black/20 text-black' : 'bg-amber-400/20 text-amber-300'}`}>
                {filterCounts.dueFollowUpNow} Due
              </span>
            </button>

            <button
              onClick={() => { setMasterStream('follow_up'); setQuickFilter('contacted'); setFollowUpSubFilter('all'); setStatusFilter([]); setQueueFilter('all'); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                quickFilter === 'contacted'
                  ? 'bg-amber-500 text-black font-bold shadow-md shadow-amber-500/20'
                  : 'bg-[#141417] text-zinc-400 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              <MessageSquare size={13} className={quickFilter === 'contacted' ? 'text-black' : 'text-amber-400'} />
              <span>Contacted Leads</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${quickFilter === 'contacted' ? 'bg-black/20 text-black' : 'bg-amber-400/10 text-amber-400'}`}>
                {filterCounts.contacted}
              </span>
            </button>

            <button
              onClick={() => { setMasterStream('all'); setQuickFilter('pipeline'); setStatusFilter([]); setQueueFilter('all'); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                quickFilter === 'pipeline'
                  ? 'bg-emerald-400 text-black font-bold shadow-md shadow-emerald-400/20'
                  : 'bg-[#141417] text-zinc-400 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              <Trophy size={13} className={quickFilter === 'pipeline' ? 'text-black' : 'text-emerald-400'} />
              <span>Active Pipeline</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${quickFilter === 'pipeline' ? 'bg-black/20 text-black' : 'bg-emerald-400/10 text-emerald-400'}`}>
                {filterCounts.activePipeline}
              </span>
            </button>

            <button
              onClick={() => { setMasterStream('all'); setQuickFilter('landlines'); setStatusFilter([]); setQueueFilter('all'); }}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-2 ${
                quickFilter === 'landlines'
                  ? 'bg-sky-400 text-black font-bold shadow-md shadow-sky-400/20'
                  : 'bg-[#141417] text-zinc-400 hover:text-white border border-white/10 hover:border-white/20'
              }`}
            >
              <Phone size={13} className={quickFilter === 'landlines' ? 'text-black' : 'text-sky-400'} />
              <span>Office Landlines</span>
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono ${quickFilter === 'landlines' ? 'bg-black/20 text-black' : 'bg-sky-400/10 text-sky-400'}`}>
                {filterCounts.landlines}
              </span>
            </button>
          </div>

          {/* Micro Queue Strip */}
          <div className="p-1.5 rounded-2xl bg-[#0B0B0D] border border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 overflow-x-auto scrollbar-none">
            <div className="flex items-center gap-1 flex-wrap sm:flex-nowrap">
              {[
                {
                  id: 'todays_queue',
                  label: "Today's Queue (Top 10 A/B)",
                  icon: Sparkles,
                  count: filterCounts.todaysQueue,
                  highlight: true,
                },
                {
                  id: 'ready_to_whatsapp',
                  label: 'Ready to WhatsApp',
                  icon: Zap,
                  count: filterCounts.readyToWhatsApp,
                  highlight: false,
                },
                {
                  id: 'due_followup',
                  label: 'Due Follow-Up',
                  icon: Clock,
                  count: filterCounts.dueFollowUpNow,
                  highlight: filterCounts.dueFollowUpNow > 0,
                },
                {
                  id: 'active_pipeline',
                  label: 'Booked & Proposals',
                  icon: Calendar,
                  count: filterCounts.activePipeline,
                  highlight: false,
                },
                {
                  id: 'needs_review',
                  label: 'Needs Review',
                  icon: AlertTriangle,
                  count: filterCounts.needsReview,
                  highlight: false,
                },
                {
                  id: 'all',
                  label: 'All Queue Leads',
                  icon: Inbox,
                  count: filterCounts.total,
                  highlight: false,
                },
              ].map((q) => {
                const isActive = queueFilter === q.id && statusFilter.length === 0 && quickFilter === 'all'
                const Icon = q.icon
                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setQueueFilter(q.id as ActionQueue)
                      if (q.id === 'due_followup') {
                        setFollowUpSubFilter('all')
                      }
                      setMasterStream('all')
                      setQuickFilter('all')
                      setStatusFilter([])
                    }}
                    className={`relative px-3 py-1.5 rounded-xl text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
                      isActive
                        ? q.highlight
                          ? 'text-amber-300 font-bold bg-amber-400/15 border border-amber-400/30 shadow-sm'
                          : 'text-white font-bold bg-[#141417] border border-white/20 shadow-sm'
                        : q.highlight
                        ? 'text-amber-400 hover:text-amber-300 hover:bg-white/5'
                        : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                    }`}
                  >
                    <Icon size={12} className={isActive ? (q.highlight ? 'text-amber-300' : 'text-[#DAA640]') : 'text-zinc-500'} />
                    <span>{q.label}</span>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.2 rounded-md ${
                        isActive
                          ? q.highlight
                            ? 'bg-amber-400/25 text-amber-200 font-bold'
                            : 'bg-white/10 text-white font-bold'
                          : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {q.count}
                    </span>
                  </button>
                )
              })}
            </div>

            <span className="text-[11px] text-zinc-400 font-mono px-3 hidden lg:inline shrink-0">
              {displayedLeads.length} leads in queue
            </span>
          </div>

          {/* Dedicated 2-Week Loop Cadence Sub-Filter Bar */}
          {(quickFilter === 'contacted' || quickFilter === 'follow_up' || queueFilter === 'due_followup') && (
            <div className="p-2.5 rounded-2xl bg-amber-500/[0.05] border border-amber-500/20 flex flex-wrap items-center justify-between gap-2 animate-fade-in">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-bold text-amber-400 flex items-center gap-1.5 px-2 font-mono uppercase tracking-wider">
                  <Clock size={13} /> 2-Week Loop:
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    onClick={() => {
                      setQuickFilter('contacted')
                      setFollowUpSubFilter('all')
                      setQueueFilter('all')
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      quickFilter === 'contacted' && followUpSubFilter === 'all'
                        ? 'bg-amber-400 text-black font-bold shadow-sm'
                        : 'bg-[#141417] text-zinc-400 hover:text-white border border-white/10'
                    }`}
                  >
                    All Contacted ({filterCounts.contacted})
                  </button>
                  <button
                    onClick={() => {
                      setQuickFilter('follow_up')
                      setFollowUpSubFilter('due_now')
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      (quickFilter === 'follow_up' && (followUpSubFilter === 'all' || followUpSubFilter === 'due_now')) ||
                      followUpSubFilter === 'due_now'
                        ? 'bg-amber-400 text-black font-bold shadow-sm'
                        : 'bg-[#141417] text-amber-300 hover:text-amber-200 border border-amber-400/30'
                    }`}
                  >
                    <Sparkles size={11} />
                    <span>All Due Today</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-black/20">
                      {filterCounts.dueFollowUpNow}
                    </span>
                  </button>
                  <button
                    onClick={() => setFollowUpSubFilter('due_day3')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      followUpSubFilter === 'due_day3'
                        ? 'bg-amber-400 text-black font-bold shadow-sm'
                        : 'bg-[#141417] text-amber-300 hover:text-amber-200 border border-amber-400/30'
                    }`}
                  >
                    <span>Day 3</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-amber-400/20">
                      {filterCounts.dueDay3}
                    </span>
                  </button>
                  <button
                    onClick={() => setFollowUpSubFilter('due_day5')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      followUpSubFilter === 'due_day5'
                        ? 'bg-orange-400 text-black font-bold shadow-sm'
                        : 'bg-[#141417] text-orange-300 hover:text-orange-200 border border-orange-400/30'
                    }`}
                  >
                    <span>Day 5</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-orange-400/20">
                      {filterCounts.dueDay5}
                    </span>
                  </button>
                  <button
                    onClick={() => setFollowUpSubFilter('due_day7')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      followUpSubFilter === 'due_day7'
                        ? 'bg-rose-500 text-white font-bold shadow-sm'
                        : 'bg-[#141417] text-rose-300 hover:text-rose-200 border border-rose-500/30'
                    }`}
                  >
                    <span>Day 7 Final</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-rose-500/20">
                      {filterCounts.dueDay7}
                    </span>
                  </button>
                  <button
                    onClick={() => setFollowUpSubFilter('due_cold_call')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      followUpSubFilter === 'due_cold_call'
                        ? 'bg-[#DAA640] text-black font-bold shadow-sm'
                        : 'bg-[#141417] text-[#F5D90A] hover:text-white border border-[#DAA640]/35'
                    }`}
                  >
                    <Phone size={11} />
                    <span>Week 2 Cold Calls</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-[#DAA640]/20">
                      {filterCounts.dueColdCall + filterCounts.dueReloop}
                    </span>
                  </button>
                  <button
                    onClick={() => setFollowUpSubFilter('cooling_down')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                      followUpSubFilter === 'cooling_down'
                        ? 'bg-white text-black font-bold shadow-sm'
                        : 'bg-[#141417] text-zinc-400 hover:text-white border border-white/10'
                    }`}
                  >
                    <span>Cooling</span>
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-mono bg-white/5">
                      {filterCounts.coolingDown}
                    </span>
                  </button>
                </div>
              </div>
              <div className="text-[11px] font-mono text-zinc-400 hidden xl:flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                <span>{filterCounts.dueFollowUpNow} lead{filterCounts.dueFollowUpNow === 1 ? '' : 's'} due today (auto-updates live)</span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Tabs Menu (Active / Archived / Spam) */}
      <div className="flex border-b border-white/10 overflow-x-auto scrollbar-none gap-2">
        <button
          onClick={() => setActiveTab('active')}
          className={`px-4 py-2.5 border-b-2 text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'active'
              ? 'border-[#DAA640] text-[#DAA640] bg-[#DAA640]/5'
              : 'border-transparent text-zinc-400 hover:text-white'
          }`}
        >
          <Inbox size={14} /> Active Pipeline
        </button>
        <button
          onClick={() => setActiveTab('archived')}
          className={`px-4 py-2.5 border-b-2 text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'archived'
              ? 'border-[#DAA640] text-[#DAA640] bg-[#DAA640]/5'
              : 'border-transparent text-zinc-400 hover:text-white'
          }`}
        >
          <Archive size={14} /> Archived
        </button>
        <button
          onClick={() => setActiveTab('spam')}
          className={`px-4 py-2.5 border-b-2 text-xs font-semibold flex items-center gap-2 whitespace-nowrap transition-colors cursor-pointer ${
            activeTab === 'spam'
              ? 'border-[#DAA640] text-[#DAA640] bg-[#DAA640]/5'
              : 'border-transparent text-zinc-400 hover:text-white'
          }`}
        >
          <Ban size={14} /> Spam / Disqualified
        </button>
      </div>

      {/* Toolbar & Sub-Category / Sort Controls */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Search */}
        <div className="relative flex-1 min-w-[220px]">
          <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            placeholder="Search business, contact, email, phone, niche…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full min-h-[44px] pl-9 pr-4 py-2 bg-[#0B0B0D] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl text-base sm:text-sm text-white placeholder:text-zinc-500 outline-none transition-all"
          />
          {search && (
            <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white">
              <X size={14} />
            </button>
          )}
        </div>

        {/* Sub-Category / Trade Filter Dropdown */}
        <div className="flex items-center gap-1.5">
          <select
            value={tradeFilter}
            onChange={(e) => setTradeFilter(e.target.value)}
            className="px-3 py-2 bg-[#0B0B0D] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl text-xs font-medium text-white outline-none cursor-pointer [color-scheme:dark] transition-all"
            title="Filter by Sub-Category / Trade"
          >
            <option value="All" className="bg-[#141417] text-white">All Sub-Categories ({leads.length})</option>
            {availableTrades.map(([trade, count]) => (
              <option key={trade} value={trade} className="bg-[#141417] text-white">
                {trade} ({count})
              </option>
            ))}
          </select>
        </div>

        {/* Sort Controls (Latest to Last / Direction Toggle) */}
        <div className="flex items-center gap-1 bg-[#0B0B0D] p-1 rounded-xl border border-white/10">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-transparent text-xs text-zinc-300 font-medium px-2 py-1 outline-none cursor-pointer [color-scheme:dark]"
            title="Sort leads by attribute"
          >
            <option value="created_at" className="bg-[#141417] text-white">Date Added</option>
            <option value="rating" className="bg-[#141417] text-white">Rating</option>
            <option value="reviews" className="bg-[#141417] text-white">Reviews</option>
            <option value="name" className="bg-[#141417] text-white">Name</option>
            <option value="trade" className="bg-[#141417] text-white">Sub-Category</option>
          </select>

          <button
            onClick={() => setSortDirection(prev => prev === 'desc' ? 'asc' : 'desc')}
            className="px-2.5 py-1 text-xs font-semibold rounded-lg bg-white/5 hover:bg-white/10 text-zinc-200 border border-white/10 flex items-center gap-1 transition-all cursor-pointer"
            title={sortDirection === 'desc' ? 'Currently sorting Latest First. Click for Oldest First (FIFO).' : 'Currently sorting Oldest First. Click for Latest First.'}
          >
            <ArrowUpDown size={12} className="text-[#DAA640]" />
            <span className="hidden sm:inline">{sortDirection === 'desc' ? 'Latest to Last' : 'Oldest to Latest'}</span>
            <span className="sm:hidden">{sortDirection === 'desc' ? 'Latest' : 'Oldest'}</span>
          </button>
        </div>

        {/* View Toggle */}
        {activeTab === 'active' && (
          <div className="flex items-center gap-1 bg-[#0B0B0D] p-1 rounded-xl border border-white/10 ml-auto">
            <button
              onClick={() => setViewMode('cards')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'cards'
                  ? 'bg-[#141417] text-white border border-white/15 shadow-sm'
                  : 'text-zinc-400 hover:text-white border border-transparent'
              }`}
            >
              <LayoutGrid size={13} /> Cards
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'table'
                  ? 'bg-[#141417] text-white border border-white/15 shadow-sm'
                  : 'text-zinc-400 hover:text-white border border-transparent'
              }`}
            >
              <List size={13} /> Table
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ${
                viewMode === 'kanban'
                  ? 'bg-[#141417] text-white border border-white/15 shadow-sm'
                  : 'text-zinc-400 hover:text-white border border-transparent'
              }`}
            >
              <Columns size={13} /> Board
            </button>
          </div>
        )}
      </div>

      {/* ───────────────────────────────────────────────────────────────────────── */}
      {/* VIEW 1: DEAL CARDS GRID VIEW                                              */}
      {/* ───────────────────────────────────────────────────────────────────────── */}
      {viewMode === 'cards' && activeTab === 'active' ? (
        loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 rounded-2xl bg-[#0B0B0D] border border-white/5 animate-pulse p-6" />
            ))}
          </div>
        ) : displayedLeads.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center px-6 space-y-4 max-w-md mx-auto rounded-2xl bg-[#0B0B0D] border border-white/10">
            <div className="w-12 h-12 rounded-full bg-[#141417] border border-white/10 flex items-center justify-center text-zinc-400">
              <Inbox size={22} />
            </div>
            <h3 className="font-serif text-lg font-bold text-white">No Leads in this Queue</h3>
            <p className="text-xs text-zinc-400">
              Adjust your search or select another operational queue above.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {/* ── CARD SELECTION TOOLBAR ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 px-4 rounded-2xl bg-[#0B0B0D] border border-white/10 text-xs shadow-sm">
              <label className="flex items-center gap-2.5 cursor-pointer font-medium text-zinc-300 hover:text-white select-none">
                <input
                  type="checkbox"
                  checked={selectedIds.length === displayedLeads.length && displayedLeads.length > 0}
                  onChange={(e) => handleSelectAll(e.target.checked)}
                  className="w-4 h-4 accent-[#DAA640] rounded border-white/20 bg-[#141417] text-[#DAA640] focus:ring-0 cursor-pointer"
                />
                <span>
                  {selectedIds.length === displayedLeads.length && displayedLeads.length > 0
                    ? `All ${displayedLeads.length} leads selected`
                    : `Select all ${displayedLeads.length} leads in this view`}
                </span>
              </label>

              {selectedIds.length > 0 && (
                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <span className="text-amber-400 font-mono font-bold text-[11px] bg-amber-400/10 px-2.5 py-1 rounded-lg border border-amber-400/25">
                    {selectedIds.length} of {displayedLeads.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedIds([])}
                    className="text-zinc-400 hover:text-white underline text-xs cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {displayedLeads.map((lead) => {
              const pack = getLeadOutreachPack(lead)
              const businessName = pack.businessName
              const trade = cleanBusinessNicheLabel(
                lead.local_business_niche || (lead.scraped_metadata as any)?.business_type || lead.scraped_metadata?.trade
              )
              const rawWebsite = (lead.website || '').trim()
              const hasWebsite = rawWebsite !== '' && rawWebsite !== 'None' && rawWebsite !== 'NO WEBSITE' && !rawWebsite.toLowerCase().includes('facebook.com') && !rawWebsite.toLowerCase().includes('instagram.com')
              const phoneInfo = classifyPhoneNumber(lead.phone)
              const telUrl = buildTelUrl(lead.phone)
              const mailtoDay1 = pack.email
                ? buildMailtoHref(pack.email, pack.emailSequence.day1_subject, pack.emailSequence.day1_body)
                : null
              const isRetainedInSession = contactedInSessionIds.has(lead.id)
              const address = pack.location || (lead.scraped_metadata?.address || '').trim() || 'UK / Ireland'
              const mapsUrl = lead.scraped_metadata?.google_maps_url
              const isChecked = selectedIds.includes(lead.id)
              const cadence = getLeadFollowUpCadence(lead, nowTick)
              const isDisqualified = pack.verificationStatus === 'disqualified_misclassified'
              const isEnterprise = pack.verificationStatus === 'enterprise'

              return (
                <div
                  key={lead.id}
                  className={`rounded-2xl border p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 group relative ${
                    isChecked
                      ? 'border-amber-400/70 bg-[#16161d] shadow-lg shadow-amber-400/5'
                      : isDisqualified
                      ? 'border-rose-500/35 bg-[#120d0f]'
                      : getCardBorderClass(lead.status)
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={(e) => {
                            e.stopPropagation()
                            handleSelectRow(lead.id, e.target.checked)
                          }}
                          className="w-4 h-4 accent-[#DAA640] rounded border-white/20 bg-[#141417] text-[#DAA640] focus:ring-0 cursor-pointer shrink-0"
                          title="Select lead"
                        />
                        <div className="w-10 h-10 rounded-xl bg-[#141417] border border-white/10 text-zinc-200 flex items-center justify-center font-bold text-xs tracking-wider shrink-0">
                          {getInitials(businessName)}
                        </div>

                        <div className="min-w-0">
                          <h3 className="font-sans font-semibold text-base text-white leading-tight truncate group-hover:text-[#DAA640] transition-colors">
                            {businessName}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                            <span className="text-[10px] font-medium text-zinc-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded-md max-w-[165px] truncate">
                              {trade}
                            </span>
                            {isDisqualified ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-rose-500/15 text-rose-300 border border-rose-500/35">
                                <AlertTriangle size={9} /> Flagged
                              </span>
                            ) : isEnterprise ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-sky-500/15 text-sky-300 border border-sky-500/35">
                                <Building2 size={9} /> Enterprise
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                <ShieldCheck size={9} /> Verified
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {isRetainedInSession ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-400/15 text-amber-300 border border-amber-400/30 shrink-0 shadow-sm animate-pulse">
                          <CheckCheck size={11} className="text-amber-400" />
                          <span>Contacted</span>
                        </span>
                      ) : lead.status === 'Contacted' ? (
                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                          <StatusBadge status={lead.status} />
                          {cadence.badgeText && (
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border shrink-0 ${cadence.badgeColor}`}>
                              {cadence.badgeText}
                            </span>
                          )}
                        </div>
                      ) : (
                        <StatusBadge status={lead.status} />
                      )}
                    </div>

                    {/* Misclassified CSV Warning Banner */}
                    {isDisqualified && (
                      <div className="px-3 py-2 rounded-xl bg-rose-500/10 border border-rose-500/30 text-[11px] text-rose-200 leading-snug flex items-start gap-2">
                        <AlertTriangle size={13} className="text-rose-400 shrink-0 mt-0.5" />
                        <span>{pack.verificationNote}</span>
                      </div>
                    )}

                    {/* Verified Issue & Grade */}
                    {(() => {
                      const grade = pack.grade
                      const gradeBadgeBg =
                        grade === 'A'
                          ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400'
                          : grade === 'B'
                          ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                          : grade === 'C'
                          ? 'bg-sky-500/15 border-sky-500/30 text-sky-300'
                          : 'bg-rose-500/15 border-rose-500/30 text-rose-300'

                      return (
                        <div className="p-2.5 rounded-xl bg-[#121217] border border-white/10 space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] font-mono uppercase tracking-wider text-zinc-400 flex items-center gap-1">
                              <Sparkles size={10} className="text-[#DCAE53] shrink-0" />
                              <span>Verified Site Issue</span>
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold border shrink-0 ${gradeBadgeBg}`}>
                              Grade {grade}
                            </span>
                          </div>
                          <p className="text-xs text-zinc-200 leading-snug line-clamp-2">
                            {pack.observableProblem}
                          </p>
                          <p className="text-[11px] text-amber-300/90 leading-snug line-clamp-1">
                            Cost: {pack.commercialCost}
                          </p>
                        </div>
                      )
                    })()}

                    {/* Storefront Presence */}
                    <div className="rounded-xl overflow-hidden">
                      {!hasWebsite ? (
                        <div className="px-3 py-2 rounded-xl bg-[#141417] border border-white/5 flex items-center justify-between text-xs text-zinc-400">
                          <span className="flex items-center gap-1.5">
                            <Globe size={13} className="text-zinc-500" />
                            <span>No website detected</span>
                          </span>
                          <span className="text-[10px] font-mono text-[#DAA640] uppercase tracking-wider font-medium">Opportunity</span>
                        </div>
                      ) : (
                        <div className="px-3 py-2 rounded-xl bg-[#141417] border border-white/5 flex items-center justify-between text-xs text-zinc-400 gap-2">
                          <a
                            href={rawWebsite.startsWith('http') ? rawWebsite : `https://${rawWebsite}`}
                            target="_blank"
                            rel="noreferrer"
                            className="flex items-center gap-1.5 hover:text-white transition-colors truncate min-w-0"
                          >
                            <Globe size={13} className="shrink-0 text-zinc-500" />
                            <span className="truncate">{rawWebsite.replace(/^https?:\/\//, '')}</span>
                            <ExternalLink size={10} className="shrink-0 text-zinc-500" />
                          </a>
                          <span className="text-[10px] font-mono text-zinc-500 uppercase tracking-wider shrink-0">
                            {pack.companySize}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Contact Info (Director, Direct Email, Phone/WhatsApp, Location) */}
                    <div className="space-y-1.5 text-xs text-zinc-400 pt-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs text-zinc-200 font-medium truncate">
                          {pack.contactFullName}
                        </span>
                        <span className="text-[10px] text-zinc-500 truncate flex items-center gap-1 shrink-0 max-w-[140px]">
                          <MapPin size={10} className="shrink-0 text-zinc-600" /> {address}
                        </span>
                      </div>

                      {pack.email && (
                        <div className="flex items-center justify-between gap-2">
                          <a
                            href={mailtoDay1 || `mailto:${pack.email}`}
                            className="flex items-center gap-1.5 font-mono text-[11px] text-sky-300 hover:text-sky-200 truncate min-w-0"
                            title="Open Day 1 email pre-filled in mail client"
                          >
                            <Mail size={11} className="shrink-0 text-sky-400" />
                            <span className="truncate">{pack.email}</span>
                          </a>
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="flex items-center gap-1.5 font-mono text-zinc-300 font-medium truncate">
                            <Phone size={12} className={phoneInfo.isWhatsAppViable ? 'text-emerald-400 shrink-0' : 'text-sky-400 shrink-0'} />
                            {phoneInfo.displayNational}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-mono font-medium shrink-0 ${
                              phoneInfo.isWhatsAppViable
                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                : phoneInfo.type === 'uk_landline'
                                ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                                : 'bg-white/5 text-zinc-400'
                            }`}
                          >
                            {phoneInfo.isWhatsAppViable ? 'WA Mobile' : phoneInfo.type === 'uk_landline' ? 'Landline' : 'Direct'}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {telUrl && (
                            <a
                              href={telUrl}
                              className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 text-zinc-300 text-[10px] font-medium border border-white/10 flex items-center gap-1 transition-all"
                            >
                              <Phone size={10} /> Call
                            </a>
                          )}
                          {mapsUrl && (
                            <a
                              href={mapsUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-zinc-400 hover:text-[#DAA640] flex items-center gap-1 font-medium text-[11px]"
                            >
                              <MapPin size={11} /> Maps
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="pt-3 mt-3 border-t border-white/5 flex items-center gap-2">
                    <button
                      onClick={() => handleOpenSequenceModal(lead)}
                      className="flex-1 min-h-[42px] py-2 px-3 rounded-xl bg-[#DCAE53] hover:bg-[#E5B85C] text-[#141417] font-bold text-xs flex items-center justify-center gap-1.5 transition-all shadow-sm cursor-pointer active:scale-95"
                      title="Open 1-Week Email & WhatsApp Sequence Modal"
                    >
                      <Mail size={13} />
                      <span>1-Week Seq</span>
                    </button>

                    {phoneInfo.isWhatsAppViable ? (
                      <button
                        onClick={() => handleQuickWhatsApp(lead)}
                        className="py-2 px-3 min-h-[42px] rounded-xl bg-[#25D366]/20 hover:bg-[#25D366]/30 border border-[#25D366]/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                        title="Send Day 1 Verified WhatsApp Opener"
                      >
                        <MessageSquare size={13} className="text-emerald-400" />
                        <span className="hidden sm:inline">WhatsApp</span>
                      </button>
                    ) : mailtoDay1 ? (
                      <a
                        href={mailtoDay1}
                        onClick={() => {
                          if (lead.status === 'New') handleUpdateLeadStatus(lead.id, 'Contacted', true)
                        }}
                        className="py-2 px-3 min-h-[42px] rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                        title="Open Day 1 Verified Email in Mail Client"
                      >
                        <Send size={13} className="text-sky-400" />
                        <span className="hidden sm:inline">Email</span>
                      </a>
                    ) : telUrl ? (
                      <a
                        href={telUrl}
                        className="py-2 px-3 min-h-[42px] rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-sm active:scale-95"
                        title="Direct Call to Office"
                      >
                        <Phone size={13} className="text-sky-400" />
                        <span className="hidden sm:inline">Call</span>
                      </a>
                    ) : null}

                    <button
                      onClick={() => handleOpenOutreach(lead)}
                      className="min-h-[42px] min-w-[42px] py-2 px-2.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 font-medium text-xs flex items-center justify-center gap-1 transition-all cursor-pointer"
                      title="Open Calling Cockpit"
                    >
                      <Phone size={13} />
                    </button>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <button
                          className="w-10 h-10 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
                          title="More options"
                        >
                          <MoreHorizontal size={14} />
                        </button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-52 bg-[#141417] border border-white/10 text-zinc-300">
                        <DropdownMenuItem
                          onClick={() => handleOpenSequenceModal(lead)}
                          className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white"
                        >
                          <Mail size={12} className="text-[#DAA640]" />
                          <span>1-Week Email &amp; WA Modal</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleOpenOutreach(lead)}
                          className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white"
                        >
                          <Phone size={12} className="text-zinc-400" />
                          <span>Launch Calling Cockpit</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleOpenPrompt(lead)}
                          className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white"
                        >
                          <Wand2 size={12} className="text-amber-400" />
                          <span>Prototype Build Prompt</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white">
                          <Link href={`/admin/leads/${lead.id}`}>
                            <Info size={12} className="text-zinc-400" />
                            <span>Open Full Dossier</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuItem
                          onClick={() => handleUpdateLeadStatus(lead.id, 'Contacted')}
                          className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          <span>Mark as Contacted</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleUpdateLeadStatus(lead.id, 'Call Booked')}
                          className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#DAA640]" />
                          <span>Mark as Call Booked</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleUpdateLeadStatus(lead.id, 'Won')}
                          className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          <span>Mark as Won</span>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleUpdateLeadStatus(lead.id, 'Lost')}
                          className="cursor-pointer text-xs flex items-center gap-2 focus:bg-white/10 focus:text-white"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          <span>Mark as Lost</span>
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="bg-white/10" />
                        <DropdownMenuItem
                          onClick={() => handleDeleteLead(lead.id)}
                          className="cursor-pointer text-xs flex items-center gap-2 text-rose-400 focus:bg-rose-500/10 focus:text-rose-300"
                        >
                          <Trash2 size={12} />
                          <span>Delete Lead</span>
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>

                  {/* 2-Week Closed-Loop Sequence Drawer (Week 1 Email/WA Day 1/3/5/7 -> Week 2 Cold Calling Loop) */}
                  {(() => {
                    const isExpanded =
                      expandedFollowUpIds.has(lead.id) ||
                      (lead.status === 'Contacted' &&
                        (quickFilter === 'contacted' || quickFilter === 'follow_up' || queueFilter === 'due_followup'))
                    const activeCh = followUpChannelByLead[lead.id] || (phoneInfo.isWhatsAppViable ? 'whatsapp' : 'email')
                    const steps = [
                      {
                        key: 'd1',
                        label: 'Day 1 · Initial',
                        subject: pack.emailSequence.day1_subject,
                        body: activeCh === 'email' ? pack.emailSequence.day1_body : pack.whatsappSequence.day1,
                        markStage: null as 1 | 2 | 3 | null,
                        sentAt: cadence.contactedAtIso,
                        isDueStep: false,
                      },
                      {
                        key: 'd3',
                        label: 'Day 3 · Follow-Up 1',
                        subject: pack.emailSequence.day3_subject,
                        body: activeCh === 'email' ? pack.emailSequence.day3_body : pack.whatsappSequence.day3,
                        markStage: 1 as 1 | 2 | 3 | null,
                        sentAt: cadence.fu1SentAt,
                        isDueStep: cadence.stage === 'due_day3',
                      },
                      {
                        key: 'd5',
                        label: 'Day 5 · Follow-Up 2',
                        subject: pack.emailSequence.day5_subject,
                        body: activeCh === 'email' ? pack.emailSequence.day5_body : pack.whatsappSequence.day5,
                        markStage: 2 as 1 | 2 | 3 | null,
                        sentAt: cadence.fu2SentAt,
                        isDueStep: cadence.stage === 'due_day5',
                      },
                      {
                        key: 'd7',
                        label: 'Day 7 · Yes/No Close',
                        subject: pack.emailSequence.day7_subject,
                        body: activeCh === 'email' ? pack.emailSequence.day7_body : pack.whatsappSequence.day7,
                        markStage: 3 as 1 | 2 | 3 | null,
                        sentAt: cadence.fu3SentAt,
                        isDueStep: cadence.stage === 'due_day7',
                      },
                    ]

                    return (
                      <div className="mt-3 pt-2.5 border-t border-white/10 bg-amber-500/[0.02] -mx-4 sm:-mx-5 -mb-4 sm:-mb-5 px-4 sm:px-5 py-3 rounded-b-2xl space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => toggleFollowUpExpanded(lead.id)}
                            className="flex items-center gap-1.5 text-xs font-semibold text-amber-400 hover:text-amber-300 transition-colors cursor-pointer"
                          >
                            <Clock size={12} className="text-amber-400" />
                            <span>2-Week Loop (Wk 1 Email/WA → Wk 2 Calls)</span>
                            {cadence.cycle > 1 && (
                              <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300">
                                Cycle {cadence.cycle}
                              </span>
                            )}
                            {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                          </button>

                          {isExpanded && (
                            <div className="flex items-center gap-1 bg-black/50 p-0.5 rounded-lg border border-white/10">
                              <button
                                type="button"
                                onClick={() => setFollowUpChannelByLead((p) => ({ ...p, [lead.id]: 'email' }))}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                                  activeCh === 'email' ? 'bg-sky-400 text-black' : 'text-zinc-400 hover:text-white'
                                }`}
                              >
                                Email
                              </button>
                              <button
                                type="button"
                                onClick={() => setFollowUpChannelByLead((p) => ({ ...p, [lead.id]: 'whatsapp' }))}
                                className={`px-2 py-0.5 rounded text-[10px] font-semibold cursor-pointer ${
                                  activeCh === 'whatsapp' ? 'bg-emerald-400 text-black' : 'text-zinc-400 hover:text-white'
                                }`}
                              >
                                WA
                              </button>
                            </div>
                          )}
                        </div>

                        {isExpanded && (
                          <div className="space-y-2 pt-1">
                            {steps.map((step) => {
                              const copyKey = `${step.key}-${activeCh}-${lead.id}`
                              const copyPayload = activeCh === 'email' ? `Subject: ${step.subject}\n\n${step.body}` : step.body
                              return (
                                <div
                                  key={step.key}
                                  className={`p-2.5 rounded-xl bg-black/60 border space-y-1.5 ${
                                    step.isDueStep
                                      ? 'border-amber-400/60 ring-1 ring-amber-400/30 bg-amber-400/[0.04]'
                                      : step.sentAt
                                      ? 'border-emerald-500/25 opacity-85'
                                      : 'border-white/10'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[10px] font-mono font-bold text-amber-300 uppercase">
                                        {step.label}
                                      </span>
                                      {step.isDueStep && (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-amber-400 text-black uppercase animate-pulse">
                                          Due Now
                                        </span>
                                      )}
                                      {step.sentAt && (
                                        <span className="px-1.5 py-0.5 rounded text-[9px] font-mono bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                                          ✓ Sent {new Date(step.sentAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}
                                        </span>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                      {step.markStage && !step.sentAt && (
                                        <button
                                          type="button"
                                          onClick={() => handleMarkFollowUpSent(lead.id, step.markStage!)}
                                          className={`px-2 py-0.5 rounded text-[10px] font-mono flex items-center gap-1 cursor-pointer ${
                                            step.isDueStep
                                              ? 'bg-amber-400 hover:bg-amber-300 text-black font-bold'
                                              : 'bg-amber-400/10 hover:bg-amber-400/20 border border-amber-400/30 text-amber-300'
                                          }`}
                                        >
                                          <CheckCheck size={10} /> Mark Sent
                                        </button>
                                      )}
                                      <button
                                        type="button"
                                        onClick={() => handleCopyFollowUp(copyKey, copyPayload)}
                                        className="px-2 py-0.5 rounded bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 hover:text-white text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                                      >
                                        {copiedFollowUpId === copyKey ? <Check size={10} className="text-emerald-400" /> : <Copy size={10} />}
                                        <span>{copiedFollowUpId === copyKey ? 'Copied' : 'Copy'}</span>
                                      </button>
                                      {activeCh === 'email' && pack.email && (
                                        <a
                                          href={buildMailtoHref(pack.email, step.subject, step.body)}
                                          onClick={() => {
                                            if (step.markStage && !step.sentAt) {
                                              handleMarkFollowUpSent(lead.id, step.markStage)
                                            }
                                          }}
                                          className="px-2 py-0.5 rounded bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-[10px] font-semibold flex items-center gap-1"
                                        >
                                          <Mail size={10} /> Open
                                        </a>
                                      )}
                                      {activeCh === 'whatsapp' && phoneInfo.isWhatsAppViable && phoneInfo.cleanDigits && (
                                        <a
                                          href={`https://wa.me/${phoneInfo.cleanDigits}?text=${encodeURIComponent(step.body)}`}
                                          target="_blank"
                                          rel="noreferrer"
                                          onClick={() => {
                                            if (step.markStage && !step.sentAt) {
                                              handleMarkFollowUpSent(lead.id, step.markStage)
                                            }
                                          }}
                                          className="px-2 py-0.5 rounded bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold flex items-center gap-1"
                                        >
                                          <MessageSquare size={10} /> Open WA
                                        </a>
                                      )}
                                    </div>
                                  </div>
                                  {activeCh === 'email' && (
                                    <p className="text-[11px] font-mono text-zinc-400 truncate">
                                      Subject: <span className="text-zinc-200">{step.subject}</span>
                                    </p>
                                  )}
                                  <p className="text-xs text-zinc-300 font-sans leading-relaxed whitespace-pre-wrap">
                                    {step.body}
                                  </p>
                                </div>
                              )
                            })}

                            {/* Week 2 · Cold Calling Phase + Continuous Loop Controls */}
                            <div
                              className={`p-2.5 rounded-xl border space-y-2 ${
                                cadence.stage === 'due_cold_call'
                                  ? 'bg-[#DAA640]/10 border-[#DAA640]/50 ring-1 ring-[#DAA640]/30'
                                  : cadence.stage === 'due_reloop'
                                  ? 'bg-purple-500/10 border-purple-500/40'
                                  : 'bg-black/60 border-white/10'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-2 flex-wrap">
                                <div className="flex items-center gap-1.5">
                                  <Phone size={11} className="text-[#DAA640]" />
                                  <span className="text-[10px] font-mono font-bold text-[#F5D90A] uppercase">
                                    Week 2 · Cold Calling ({cadence.coldCallsLogged}/{MAX_WEEK2_COLD_CALLS} Calls)
                                  </span>
                                  {cadence.stage === 'due_cold_call' && (
                                    <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-[#DAA640] text-black uppercase animate-pulse">
                                      Call #{cadence.coldCallAttempt} Due
                                    </span>
                                  )}
                                </div>
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <button
                                    type="button"
                                    onClick={() => handleOpenOutreach(lead)}
                                    className="px-2.5 py-1 rounded bg-[#DAA640] hover:bg-[#F5D90A] text-black text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                  >
                                    <Phone size={10} /> Calling Cockpit
                                  </button>
                                  {cadence.coldCallsLogged < MAX_WEEK2_COLD_CALLS && (
                                    <button
                                      type="button"
                                      onClick={() => handleLogColdCallAttempt(lead.id)}
                                      className="px-2 py-1 rounded bg-white/10 hover:bg-white/15 border border-white/15 text-white text-[10px] font-mono flex items-center gap-1 cursor-pointer"
                                    >
                                      <CheckCheck size={10} /> Log Call #{cadence.coldCallsLogged + 1}
                                    </button>
                                  )}
                                  {(cadence.coldCallsLogged >= MAX_WEEK2_COLD_CALLS || cadence.stage === 'due_reloop') && (
                                    <button
                                      type="button"
                                      onClick={() => handleRestartCadenceLoop(lead.id)}
                                      className="px-2.5 py-1 rounded bg-purple-500/20 hover:bg-purple-500/30 border border-purple-500/40 text-purple-200 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                                    >
                                      <RefreshCw size={10} /> Restart Loop (Cycle {cadence.cycle + 1})
                                    </button>
                                  )}
                                </div>
                              </div>
                              <p className="text-[11px] text-zinc-400">
                                {cadence.fu3SentAt
                                  ? cadence.coldCallsLogged >= MAX_WEEK2_COLD_CALLS
                                    ? `All ${MAX_WEEK2_COLD_CALLS} Week-2 calls logged. Auto-reopens into Cycle ${cadence.cycle + 1} after 14-day rest (or restart anytime).`
                                    : `Week 1 finished. Every-other-day cold call loop active (${cadence.badgeText}).`
                                  : 'Unlocks automatically 44h after Day 7 Final is marked sent — or launch Calling Cockpit anytime.'}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    )
                  })()}

                </div>
              )
            })}
            </div>
          </div>
        )
      ) : viewMode === 'kanban' && activeTab === 'active' ? (
        /* ───────────────────────────────────────────────────────────────────────── */
        /* VIEW 2: KANBAN BOARD VIEW (Now Action-Equipped)                           */
        /* ───────────────────────────────────────────────────────────────────────── */
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 items-start">
            {['New', 'Contacted', 'Call Booked', 'Proposal Sent', 'Won', 'Lost'].map((columnStatus) => {
              const columnLeads = displayedLeads.filter((l) => l.status === columnStatus)
              return (
                <div key={columnStatus} className="rounded-2xl border border-white/10 p-3.5 space-y-3 flex flex-col min-h-[450px] bg-[#0B0B0D]">
                  <div className="flex items-center justify-between pb-2 border-b border-white/5">
                    <div className="flex items-center gap-1.5">
                      <span className={`w-1.5 h-1.5 rounded-full ${STATUS_DOT_COLORS[columnStatus] || 'bg-zinc-400'}`} />
                      <h3 className="font-semibold text-xs text-white uppercase tracking-wider">{columnStatus}</h3>
                    </div>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] font-mono text-zinc-400 font-medium">
                      {columnLeads.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1 overflow-y-auto max-h-[520px] scrollbar-thin">
                    {columnLeads.map((lead) => {
                      const phoneInfo = classifyPhoneNumber(lead.phone)
                      const telUrl = buildTelUrl(lead.phone)
                      const isRetained = contactedInSessionIds.has(lead.id)

                      return (
                        <div
                          key={lead.id}
                          className="p-3 rounded-xl border border-white/5 bg-[#141417] hover:border-white/15 transition-all space-y-2.5"
                        >
                          <div>
                            <div className="flex items-center justify-between gap-1">
                              <Link
                                href={`/admin/leads/${lead.id}`}
                                className="font-semibold text-xs text-white hover:text-[#DAA640] transition-colors line-clamp-1"
                              >
                                {lead.business_name || lead.name}
                              </Link>
                              {isRetained && (
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 shrink-0" title="Contacted this session" />
                              )}
                            </div>
                            <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                              <span className="truncate font-mono">{phoneInfo.displayNational}</span>
                              <span className={`px-1 py-0.2 rounded text-[8px] font-mono shrink-0 ${phoneInfo.isWhatsAppViable ? 'text-emerald-400 bg-emerald-500/10' : 'text-sky-400 bg-sky-500/10'}`}>
                                {phoneInfo.isWhatsAppViable ? 'Mob' : 'Land'}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center justify-between pt-2 border-t border-white/5 gap-1.5">
                            <button
                              onClick={() => handleOpenOutreach(lead)}
                              className="px-2 py-1 rounded bg-[#DCAE53] hover:bg-[#E5B85C] text-[#141417] text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                            >
                              <Sparkles size={10} /> Pitch
                            </button>
                            {phoneInfo.isWhatsAppViable ? (
                              <button
                                onClick={() => handleQuickWhatsApp(lead)}
                                className="px-2 py-1 rounded bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-emerald-300 text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <MessageSquare size={10} className="text-emerald-400" /> WhatsApp
                              </button>
                            ) : telUrl ? (
                              <a
                                href={telUrl}
                                className="px-2 py-1 rounded bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-[10px] font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                              >
                                <Phone size={10} className="text-sky-400" /> Call
                              </a>
                            ) : null}
                            <Link
                              href={`/admin/leads/${lead.id}`}
                              className="text-[10px] font-medium text-zinc-400 hover:text-white flex items-center gap-0.5 ml-auto"
                            >
                              <ArrowUpRight size={10} />
                            </Link>
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      ) : (
        /* ───────────────────────────────────────────────────────────────────────── */
        /* VIEW 3: DENSE DATA TABLE VIEW                                             */
        /* ───────────────────────────────────────────────────────────────────────── */
        <div className="rounded-2xl border border-white/10 overflow-hidden relative bg-[#0B0B0D]">
          {loading ? (
            <div className="divide-y divide-white/5">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="px-6 py-5 flex items-center gap-4 animate-pulse">
                  <div className="h-4 w-4 bg-white/5 rounded shrink-0" />
                  <div className="h-4 w-48 bg-white/5 rounded" />
                  <div className="h-4 w-32 bg-white/5 rounded" />
                  <div className="h-4 w-24 bg-white/5 rounded ml-auto" />
                </div>
              ))}
            </div>
          ) : displayedLeads.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-6 space-y-4 max-w-md mx-auto">
              <div className="w-12 h-12 rounded-full bg-[#141417] border border-white/10 flex items-center justify-center text-zinc-400">
                <Inbox size={20} />
              </div>
              <div>
                <h3 className="font-serif text-sm font-bold text-white">No Leads in this Queue</h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Adjust your search or select another operational queue above.
                </p>
              </div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[700px]">
                <thead>
                  <tr className="border-b border-white/10 bg-[#141417]/50 text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                    <th className="w-10 px-4 py-3.5">
                      <input
                        type="checkbox"
                        checked={selectedIds.length === displayedLeads.length && displayedLeads.length > 0}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="w-4 h-4 accent-[#DAA640] cursor-pointer rounded border-white/20 bg-background text-[#DAA640] focus:ring-0"
                      />
                    </th>
                    <th className="px-4 py-3.5 min-w-[220px]">Business & Trade</th>
                    <th className="px-4 py-3.5 min-w-[180px]">Phone & WhatsApp</th>
                    <th className="px-4 py-3.5 min-w-[150px]">Storefront Presence</th>
                    <th className="px-4 py-3.5 min-w-[130px]">Status</th>
                    <th className="px-4 py-3.5 text-right min-w-[160px]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {displayedLeads.map((lead) => {
                    const pack = getLeadOutreachPack(lead)
                    const isChecked = selectedIds.includes(lead.id)
                    const isInspected = searchParams.get('leadId') === lead.id
                    const trade = cleanBusinessNicheLabel(
                      lead.local_business_niche || (lead.scraped_metadata as any)?.business_type || lead.scraped_metadata?.trade
                    )
                    const rawWebsite = lead.website
                    const hasWebsite = rawWebsite && rawWebsite !== 'None' && rawWebsite !== 'NO WEBSITE'
                    const phoneInfo = classifyPhoneNumber(lead.phone)
                    const telUrl = buildTelUrl(lead.phone)
                    const mailtoDay1 = pack.email
                      ? buildMailtoHref(pack.email, pack.emailSequence.day1_subject, pack.emailSequence.day1_body)
                      : null
                    const isRetained = contactedInSessionIds.has(lead.id)

                    return (
                      <tr
                        key={lead.id}
                        onClick={() => handleOpenSequenceModal(lead)}
                        className={`cursor-pointer ${getRowHighlightClass(lead.status, isChecked, isInspected)}`}
                      >
                        {/* Checkbox */}
                        <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => handleSelectRow(lead.id, e.target.checked)}
                            className="w-4 h-4 accent-[#DAA640] cursor-pointer rounded border-white/20 bg-background text-[#DAA640] focus:ring-0"
                          />
                        </td>

                        {/* Company & Sector */}
                        <td className="px-4 py-3.5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <Link
                                href={`/admin/leads/${lead.id}`}
                                onClick={(e) => e.stopPropagation()}
                                className="font-semibold text-sm text-white hover:text-[#DAA640] transition-colors"
                              >
                                {pack.businessName}
                              </Link>
                              <span className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-bold border ${
                                pack.grade === 'A'
                                  ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                  : pack.grade === 'B'
                                  ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                  : pack.grade === 'C'
                                  ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
                                  : 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                              }`}>
                                {pack.grade}
                              </span>
                              {pack.verificationStatus === 'disqualified_misclassified' && (
                                <span className="px-1.5 py-0.5 rounded text-[9px] font-mono font-bold bg-rose-500/15 text-rose-300 border border-rose-500/35">
                                  FLAGGED
                                </span>
                              )}
                              {isRetained && (
                                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-amber-400/15 text-amber-300 border border-amber-400/30">
                                  <CheckCheck size={10} className="text-amber-400" /> CONTACTED
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-zinc-400 flex-wrap">
                              <span className="px-1.5 py-0.5 rounded bg-white/5 border border-white/5 font-medium text-zinc-300 text-[10px] max-w-[160px] truncate">
                                {trade}
                              </span>
                              <span className="text-zinc-400 truncate max-w-[140px]">{pack.contactFullName}</span>
                            </div>
                          </div>
                        </td>

                        {/* Email, Phone & Direct Outreach Channel */}
                        <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                          <div className="space-y-1">
                            {pack.email && (
                              <a
                                href={mailtoDay1 || `mailto:${pack.email}`}
                                className="flex items-center gap-1 font-mono text-[11px] text-sky-300 hover:text-sky-200 max-w-[210px] truncate"
                              >
                                <Mail size={10} className="shrink-0 text-sky-400" />
                                <span className="truncate">{pack.email}</span>
                              </a>
                            )}
                            <div className="flex items-center gap-1.5 font-mono text-xs text-zinc-200">
                              <Phone size={11} className={phoneInfo.isWhatsAppViable ? 'text-emerald-400' : 'text-sky-400'} />
                              <span>{phoneInfo.displayNational}</span>
                              <span
                                className={`px-1.5 py-0.2 rounded text-[9px] font-mono ${
                                  phoneInfo.isWhatsAppViable
                                    ? 'bg-emerald-500/10 text-emerald-400'
                                    : 'bg-sky-500/10 text-sky-400'
                                }`}
                              >
                                {phoneInfo.isWhatsAppViable ? 'WA Mobile' : 'Landline'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {phoneInfo.isWhatsAppViable && (
                                <button
                                  onClick={() => handleQuickWhatsApp(lead)}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#25D366]/15 hover:bg-[#25D366]/25 border border-[#25D366]/30 text-emerald-300 text-[10px] font-bold transition-all cursor-pointer"
                                >
                                  <MessageSquare size={10} className="text-emerald-400" /> WhatsApp
                                </button>
                              )}
                              {telUrl && (
                                <a
                                  href={telUrl}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-[10px] font-medium transition-all cursor-pointer"
                                >
                                  <Phone size={10} className="text-sky-400" /> Call
                                </a>
                              )}
                            </div>
                          </div>
                        </td>

                        {/* Storefront Presence */}
                        <td className="px-4 py-3.5">
                          <div className="space-y-1 max-w-[220px]">
                            <p className="text-[11px] text-zinc-300 line-clamp-2 leading-snug">
                              {pack.observableProblem}
                            </p>
                            {hasWebsite ? (
                              <div>
                                <a
                                  href={rawWebsite.startsWith('http') ? rawWebsite : `https://${rawWebsite}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#141417] text-zinc-300 border border-white/10 text-[10px] font-medium hover:text-white max-w-[180px] truncate"
                                >
                                  <Globe size={10} className="text-zinc-500 shrink-0" />
                                  <span className="truncate">{rawWebsite.replace(/^https?:\/\//, '')}</span>
                                  <ExternalLink size={9} className="shrink-0" />
                                </a>
                              </div>
                            ) : (
                              <div className="text-[10px] text-zinc-500 font-mono">No website</div>
                            )}
                          </div>
                        </td>

                        {/* Pipeline Status */}
                        <td className="px-4 py-3.5" onClick={(e) => e.stopPropagation()}>
                          <select
                            value={lead.status}
                            onChange={(e) => handleUpdateLeadStatus(lead.id, e.target.value)}
                            className="text-[10px] font-medium border border-white/10 bg-[#141417] text-zinc-300 rounded-lg px-2.5 py-1 outline-none cursor-pointer [color-scheme:dark] transition-all"
                          >
                            {ALL_STATUSES.map((s) => (
                              <option key={s} value={s} className="bg-[#0B0B0D] text-white">
                                {s}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Actions */}
                        <td className="px-4 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => handleOpenSequenceModal(lead)}
                              className="px-2.5 py-1.5 rounded-lg bg-[#DCAE53] hover:bg-[#E5B85C] text-[#141417] text-[10px] font-bold transition-all cursor-pointer inline-flex items-center gap-1 shadow-sm"
                            >
                              <Mail size={10} /> 1-Week Seq
                            </button>
                            <button
                              onClick={() => handleOpenOutreach(lead)}
                              className="px-2.5 py-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 hover:text-white border border-white/10 text-[10px] font-medium transition-all cursor-pointer inline-flex items-center gap-1"
                            >
                              <Phone size={10} /> Cockpit
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* 3-PANE CALLING COCKPIT (Kokonut UI 3D Flip Cards + Live 390px Sandbox + 1-Click Outcome Logging) */}
      <CallingCockpit
        isOpen={isCallingCockpitOpen}
        onClose={() => setIsCallingCockpitOpen(false)}
        leads={selectedIds.length > 0 ? displayedLeads.filter(l => selectedIds.includes(l.id)) : displayedLeads}
        initialIndex={callingCockpitIndex}
        onStatusUpdate={async (id: string, status: string) => {
          await handleUpdateLeadStatus(id, status, true)
        }}
        onOutcomeRecorded={async (id: string, outcome: string, notes: string) => {
          setLeads(prev => prev.map(l => l.id === id ? { ...l, notes: l.notes ? `${l.notes}\n${notes}` : notes } : l))
        }}
      />

      {/* DEDICATED OUTREACH COCKPIT MODAL */}
      <OutreachModal
        key={outreachLead?.id || 'none'}
        isOpen={isOutreachOpen}
        onClose={() => setIsOutreachOpen(false)}
        lead={outreachLead}
        onUpdateStatus={async (id: string, status: string) => {
          await handleUpdateLeadStatus(id, status)
        }}
        onDeleteLead={async (id: string) => {
          await handleDeleteLead(id)
        }}
      />

      {/* DEDICATED SEQUENTIAL OUTREACH SPRINT RUNNER */}
      <OutreachSprintRunner
        isOpen={isSprintOpen}
        onClose={() => setIsSprintOpen(false)}
        leads={selectedIds.length > 0 ? displayedLeads.filter(l => selectedIds.includes(l.id)) : displayedLeads}
        onUpdateStatus={async (id: string, status: string) => {
          await handleUpdateLeadStatus(id, status)
        }}
      />

      {/* FLOATING BULK ACTIONS TOOLBAR */}
      {selectedIds.length > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 bg-[#0B0B0D]/95 border border-amber-400/30 shadow-2xl px-4 py-2.5 rounded-2xl flex flex-wrap items-center gap-2.5 sm:gap-4 animate-fade-in w-[95%] max-w-2xl justify-between backdrop-blur-md">
          <div className="flex items-center gap-2 shrink-0">
            <span className="w-6 h-6 rounded-full bg-amber-400 text-black text-xs font-bold flex items-center justify-center shadow-sm">
              {selectedIds.length}
            </span>
            <span className="text-xs text-white font-bold hidden sm:inline">Selected</span>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <button
              onClick={() => {
                setCallingCockpitIndex(0)
                setIsCallingCockpitOpen(true)
              }}
              className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-[#DCAE53] to-[#DAA640] hover:from-[#E5B85C] hover:to-[#E5B85C] text-[#09090B] text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
              title="Launch Calling Cockpit for selected leads"
            >
              <Phone size={12} className="fill-[#09090B]" /> Cockpit ({selectedIds.length})
            </button>
            <button
              onClick={() => setIsSprintOpen(true)}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-black text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shadow-sm"
              title="Launch sprint through selected leads"
            >
              <Zap size={12} /> Sprint ({selectedIds.length})
            </button>
            <button
              onClick={() => handleBulkStatusUpdate('Contacted')}
              className="px-2.5 py-1.5 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/30 text-amber-300 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
            >
              <MessageSquare size={12} /> Contacted
            </button>
            <button
              onClick={() => handleBulkMarkFollowUp(1)}
              className="px-2.5 py-1.5 rounded-xl bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/30 text-sky-300 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
            >
              <Clock size={12} /> Mark FU 1
            </button>
            <button
              onClick={() => handleBulkStatusUpdate('Won')}
              className="px-2.5 py-1.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/25 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
            >
              <Trophy size={12} /> Won
            </button>
            <button
              onClick={() => handleBulkStatusUpdate('Lost')}
              className="px-2.5 py-1.5 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 hover:bg-rose-500/25 text-xs font-semibold transition-all cursor-pointer flex items-center gap-1"
            >
              <XCircle size={12} /> Lost
            </button>
            <button
              onClick={handleBulkDelete}
              className="px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-300 text-xs font-medium transition-all cursor-pointer"
            >
              <Trash2 size={12} />
            </button>
            <button
              onClick={() => setSelectedIds([])}
              className="px-2 py-1.5 rounded-xl text-zinc-500 hover:text-zinc-300 text-xs font-medium transition-all cursor-pointer"
              title="Deselect all"
            >
              Clear
            </button>
          </div>
        </div>
      )}

      {/* Manual Creation Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-3 sm:p-4">
          <div className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-[#0B0B0D] border border-white/10 rounded-2xl shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="flex justify-between items-center border-b border-white/5 pb-3">
              <h2 className="font-serif text-lg font-bold text-white">Add New Lead</h2>
              <button
                onClick={() => setShowNewModal(false)}
                className="w-9 h-9 rounded-lg hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
                aria-label="Close modal"
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Full Name *</label>
                  <input
                    required
                    value={leadForm.name}
                    onChange={(e) => setLeadForm({ ...leadForm, name: e.target.value })}
                    placeholder="Simon Murphy"
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Email Address *</label>
                  <input
                    type="email"
                    required
                    value={leadForm.email}
                    onChange={(e) => setLeadForm({ ...leadForm, email: e.target.value })}
                    placeholder="director@firm.co.uk"
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Business Name</label>
                  <input
                    value={leadForm.business_name}
                    onChange={(e) => setLeadForm({ ...leadForm, business_name: e.target.value })}
                    placeholder="e.g. Oak Financial Management"
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Phone Number</label>
                  <input
                    value={leadForm.phone}
                    onChange={(e) => setLeadForm({ ...leadForm, phone: e.target.value })}
                    placeholder="+44 7123 456789"
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Website URL</label>
                  <input
                    value={leadForm.website}
                    onChange={(e) => setLeadForm({ ...leadForm, website: e.target.value })}
                    placeholder="https://example.co.uk"
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Service Interested</label>
                  <input
                    value={leadForm.service_interested}
                    onChange={(e) => setLeadForm({ ...leadForm, service_interested: e.target.value })}
                    placeholder="e.g. Digital Storefront"
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Source</label>
                  <select
                    value={leadForm.source}
                    onChange={(e) => setLeadForm({ ...leadForm, source: e.target.value })}
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all cursor-pointer [color-scheme:dark]"
                  >
                    <option value="manual">Manual Intake</option>
                    <option value="csv_prospect_drop">CSV Prospect Drop</option>
                    <option value="booking_form">Booking Flow</option>
                    <option value="contact_form">Contact Form</option>
                    <option value="direct">Direct Referral</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Pipeline Status</label>
                  <select
                    value={leadForm.status}
                    onChange={(e) => setLeadForm({ ...leadForm, status: e.target.value })}
                    className="w-full min-h-[44px] bg-[#141417] border border-white/10 hover:border-white/20 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all cursor-pointer [color-scheme:dark]"
                  >
                    {ALL_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-mono uppercase tracking-wider text-zinc-400">Notes</label>
                <textarea
                  value={leadForm.notes}
                  onChange={(e) => setLeadForm({ ...leadForm, notes: e.target.value })}
                  placeholder="Additional context or qualification details..."
                  rows={3}
                  className="w-full bg-[#141417] border border-white/10 hover:border-white/20 focus:border-[#DAA640]/50 rounded-xl px-4 py-2.5 text-base sm:text-sm text-white outline-none transition-all resize-none"
                />
              </div>

              <div className="pt-3 flex justify-end gap-3 border-t border-white/5">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 min-h-[44px] text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingLead}
                  className="px-5 min-h-[44px] text-xs font-bold bg-[#DAA640] hover:bg-[#F5D90A] text-black rounded-xl shadow transition-all cursor-pointer disabled:opacity-50"
                >
                  {savingLead ? 'Creating...' : 'Create Lead'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── GAMIFIED REVENUE WON CELEBRATION MODAL ── */}
      {wonDeal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-md bg-[#0B0B0D] border border-emerald-500/30 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl text-center">
            <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
              <Sparkles size={28} />
            </div>

            <div className="space-y-1.5">
              <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/25">
                Deal Won & Closed
              </span>
              <h3 className="font-serif text-2xl font-bold text-white pt-2">
                {wonDeal.businessName}
              </h3>
              <p className="text-xs text-zinc-400">
                Successfully converted into your client portfolio. Deal economics added:
              </p>
            </div>

            {/* Deal Economics Cards */}
            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="p-3.5 rounded-2xl bg-[#141417] border border-white/5 space-y-1">
                <span className="text-[10px] font-mono uppercase text-zinc-400">Setup Cashflow</span>
                <p className="font-sans text-xl font-bold text-emerald-400">£1,200</p>
                <p className="text-[10px] text-zinc-500">Paid upon launch</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-[#141417] border border-white/5 space-y-1">
                <span className="text-[10px] font-mono uppercase text-zinc-400">Monthly Retainer</span>
                <p className="font-sans text-xl font-bold text-amber-300">£150<span className="text-xs font-normal">/mo</span></p>
                <p className="text-[10px] text-zinc-500">Hosting & Speed-to-Lead</p>
              </div>
            </div>

            {/* Progress to £10k */}
            <div className="p-3.5 rounded-2xl bg-[#141417] border border-white/5 space-y-2 text-left text-xs">
              <div className="flex justify-between font-medium">
                <span className="text-zinc-400">Target Progress (£10,000/mo):</span>
                <span className="text-[#DAA640] font-mono font-bold">+1 Deal</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-[#DAA640] rounded-full w-[25%]" />
              </div>
            </div>

            <button
              onClick={() => setWonDeal(null)}
              className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-sm transition-all cursor-pointer"
            >
              Continue Outreach
            </button>
          </div>
        </div>
      )}

      {/* ── ANTIGRAVITY VIBECODING & PROTOTYPE PROMPT MODAL ── */}
      <AntigravityPromptModal
        isOpen={isPromptOpen}
        onClose={() => setIsPromptOpen(false)}
        lead={promptLead}
      />

      {/* ── CSV PROSPECT IMPORTER & CRM RESET MODAL ── */}
      <GoogleSheetSyncModal
        isOpen={isSheetSyncOpen}
        onClose={() => setIsSheetSyncOpen(false)}
        onSuccess={() => {
          fetchLeads()
          triggerToast('CSV prospects synced cleanly!')
        }}
        currentCount={leads.length}
      />

      {/* ── EMAIL AUTOPILOT & ANTI-DUPLICATE GUARD MODAL ── */}
      <OutreachAutomationModal
        isOpen={isAutopilotOpen}
        onClose={() => setIsAutopilotOpen(false)}
        onLeadsUpdated={() => fetchLeads()}
        onDripStateChange={setLiveDripState}
      />

      {/* ── V3 1-CLICK APPROVAL QUEUE (6x19 PROOF + LIVE PREVIEW + SEND) ── */}
      <V3ApprovalQueueModal
        isOpen={isV3QueueOpen}
        onClose={() => setIsV3QueueOpen(false)}
        leads={leads as any[]}
        onUpdated={() => {
          fetchLeads()
          triggerToast('V3 outreach updated cleanly!')
        }}
      />
    </div>
  )
}
