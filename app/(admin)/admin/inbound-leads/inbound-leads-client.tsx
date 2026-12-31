'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Calendar,
  Mail,
  Phone,
  Search,
  ExternalLink,
  Clock,
  CheckCircle2,
  Trash2,
  ShieldBan,
  MessageCircle,
  FileText,
  X,
  Save,
  Flame,
  Inbox,
} from 'lucide-react'

export interface ClosingDeskLead {
  id: string
  name: string
  business_name: string
  email: string
  phone: string
  website: string
  status: string
  source: string
  category: 'call_booked' | 'warm_reply' | 'website_enquiry'
  tier: string | null
  estimated_value_gbp: number
  audit_friction: string | null
  service_interested: string | null
  notes: string
  created_at: string
  updated_at: string
  scheduled_at: string | null
}

const STATUS_OPTIONS = ['New', 'Replied', 'Call Booked', 'Contacted', 'Proposal Sent', 'Won', 'Lost'] as const

type TabKey = 'ALL' | 'call_booked' | 'warm_reply' | 'website_enquiry' | 'WON'

function formatRelativeTime(iso: string | null): string {
  if (!iso) return 'Just now'
  const diffMs = Date.now() - new Date(iso).getTime()
  if (diffMs < 60_000) return 'Just now'
  const mins = Math.floor(diffMs / 60_000)
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(iso).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
}

function formatDateTime(iso: string | null): string {
  if (!iso) return 'Not scheduled'
  try {
    return new Date(iso).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return iso
  }
}

function toWhatsAppUrl(phone: string, name: string): string | null {
  const digits = phone.replace(/[^\d+]/g, '')
  if (!digits) return null
  let normalized = digits.replace(/^\+/, '')
  if (normalized.startsWith('07')) normalized = '44' + normalized.slice(1)
  if (normalized.length < 10) return null
  const msg = encodeURIComponent(`Hi ${name.split(' ')[0] || 'there'}, Gurtej from Mercian Wealth here following up on your enquiry.`)
  return `https://wa.me/${normalized}?text=${msg}`
}

function categoryBadge(cat: ClosingDeskLead['category']) {
  if (cat === 'call_booked') {
    return { label: 'Booked Call', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30' }
  }
  if (cat === 'warm_reply') {
    return { label: 'Warm Reply', cls: 'bg-[#DAA640]/15 text-[#F5D68E] border-[#DAA640]/35' }
  }
  return { label: 'Website Enquiry', cls: 'bg-sky-500/15 text-sky-300 border-sky-400/30' }
}

export function InboundLeadsClient({
  initialLeads,
  initialError,
}: {
  initialLeads: ClosingDeskLead[]
  initialError?: string | null
}) {
  const [leads, setLeads] = useState<ClosingDeskLead[]>(initialLeads)
  const [tab, setTab] = useState<TabKey>('ALL')
  const [search, setSearch] = useState('')
  const [busyId, setBusyId] = useState<string | null>(null)
  const [selectedLead, setSelectedLead] = useState<ClosingDeskLead | null>(null)
  const [draftNotes, setDraftNotes] = useState('')
  const [savingNotes, setSavingNotes] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const notify = (msg: string) => {
    setToast(msg)
    setTimeout(() => setToast(null), 2800)
  }

  const stats = useMemo(() => {
    const needsReply = leads.filter((l) => l.status === 'New' || l.status === 'Replied').length
    const booked = leads.filter((l) => l.category === 'call_booked' || l.status === 'Call Booked').length
    const warmReplies = leads.filter((l) => l.category === 'warm_reply').length
    const wonValue = leads
      .filter((l) => l.status === 'Won')
      .reduce((s, l) => s + (l.estimated_value_gbp || 1495), 0)
    return { needsReply, booked, warmReplies, wonValue }
  }, [leads])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((l) => {
      if (tab === 'WON' && l.status !== 'Won') return false
      if (tab !== 'ALL' && tab !== 'WON' && l.category !== tab) return false
      if (!q) return true
      return (
        l.name.toLowerCase().includes(q) ||
        l.business_name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        (l.audit_friction || '').toLowerCase().includes(q) ||
        (l.notes || '').toLowerCase().includes(q)
      )
    })
  }, [leads, tab, search])

  const openDossier = (lead: ClosingDeskLead) => {
    setSelectedLead(lead)
    setDraftNotes(lead.notes || '')
  }

  const handleStatusChange = async (leadId: string, nextStatus: string) => {
    setBusyId(leadId)
    try {
      const res = await fetch('/api/admin/inbound-leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leadId, status: nextStatus }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) throw new Error(json.error || 'Update failed')

      if (nextStatus === 'Lost' || nextStatus === 'Spam') {
        setLeads((prev) => prev.filter((l) => l.id !== leadId))
        if (selectedLead?.id === leadId) setSelectedLead(null)
      } else {
        setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l)))
        if (selectedLead?.id === leadId) {
          setSelectedLead((prev) => (prev ? { ...prev, status: nextStatus } : null))
        }
      }
      notify(`Updated status to ${nextStatus}.`)
    } catch (err: any) {
      notify(err?.message || 'Could not update lead.')
    } finally {
      setBusyId(null)
    }
  }

  const handleSaveNotes = async () => {
    if (!selectedLead) return
    setSavingNotes(true)
    try {
      const res = await fetch('/api/admin/inbound-leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: selectedLead.id, notes: draftNotes }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) throw new Error(json.error || 'Save failed')
      setLeads((prev) => prev.map((l) => (l.id === selectedLead.id ? { ...l, notes: draftNotes } : l)))
      setSelectedLead((prev) => (prev ? { ...prev, notes: draftNotes } : null))
      notify('Call notes saved.')
    } catch (err: any) {
      notify(err?.message || 'Could not save notes.')
    } finally {
      setSavingNotes(false)
    }
  }

  const handleMarkSpam = async (leadId: string) => {
    setBusyId(leadId)
    try {
      const res = await fetch('/api/admin/inbound-leads', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: leadId, status: 'Spam', is_archived: true }),
      })
      if (!res.ok) throw new Error('Failed to mark spam')
      setLeads((prev) => prev.filter((l) => l.id !== leadId))
      if (selectedLead?.id === leadId) setSelectedLead(null)
      notify('Marked as spam & removed from Closing Desk.')
    } catch (err: any) {
      notify(err?.message || 'Could not mark spam.')
    } finally {
      setBusyId(null)
    }
  }

  const handleDelete = async (leadId: string) => {
    setBusyId(leadId)
    try {
      const res = await fetch(`/api/admin/inbound-leads?id=${encodeURIComponent(leadId)}`, {
        method: 'DELETE',
      })
      if (!res.ok) throw new Error('Failed to delete')
      setLeads((prev) => prev.filter((l) => l.id !== leadId))
      if (selectedLead?.id === leadId) setSelectedLead(null)
      notify('Lead permanently deleted.')
    } catch (err: any) {
      notify(err?.message || 'Could not delete lead.')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#DAA640] mb-1.5">
            Closing Desk · Inbound &amp; Warm Replies
          </p>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-white tracking-tight">
            Leads &amp; Strategy Calls
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Website enquiries, booked strategy calls, and positive replies from your outbound engine in one closing view.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/leads"
            className="px-3.5 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/10 text-xs font-medium text-zinc-200 transition-colors"
          >
            Cold Prospects Ledger
          </Link>
          <Link
            href="/admin/quotes"
            className="px-3.5 py-2 rounded-lg bg-[#DAA640] hover:bg-[#e5ba5c] text-black text-xs font-semibold transition-colors"
          >
            + New Quote
          </Link>
        </div>
      </div>

      {initialError && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-300">
          {initialError}
        </div>
      )}

      {/* 4-Up KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-xl bg-[#0B0D14] border border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Needs Reply</span>
            <Flame className={`w-4 h-4 ${stats.needsReply > 0 ? 'text-[#DAA640] animate-pulse' : 'text-zinc-600'}`} />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">{stats.needsReply}</div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Target SLA &lt; 15 mins</p>
        </div>

        <div className="rounded-xl bg-[#0B0D14] border border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Calls Booked</span>
            <Calendar className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">{stats.booked}</div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Synced with strategy_sessions</p>
        </div>

        <div className="rounded-xl bg-[#0B0D14] border border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Warm Replies</span>
            <MessageCircle className="w-4 h-4 text-[#F5D68E]" />
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">{stats.warmReplies}</div>
          <p className="text-[11px] text-zinc-500 mt-0.5">From n8n outreach engine</p>
        </div>

        <div className="rounded-xl bg-[#0B0D14] border border-white/[0.08] p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Closed Won</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-300 tabular-nums">
            £{stats.wonValue.toLocaleString('en-GB')}
          </div>
          <p className="text-[11px] text-zinc-500 mt-0.5">Converted mandates</p>
        </div>
      </div>

      {/* Tabs + Search Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {(
            [
              ['ALL', `All Active (${leads.length})`],
              ['call_booked', `Booked Calls (${stats.booked})`],
              ['warm_reply', `Warm Replies (${stats.warmReplies})`],
              ['website_enquiry', `Website Enquiries (${leads.filter((l) => l.category === 'website_enquiry').length})`],
              ['WON', `Won (${leads.filter((l) => l.status === 'Won').length})`],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors border ${
                tab === key
                  ? 'bg-[#DAA640]/15 text-[#F5D68E] border-[#DAA640]/40'
                  : 'bg-[#0B0D14] text-zinc-400 border-white/[0.07] hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, notes..."
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-[#0B0D14] border border-white/10 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#DAA640]/50"
          />
        </div>
      </div>

      {/* Lead Cards or Clean Empty State */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#0B0D14] border border-white/[0.08] p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-[#DAA640]/10 border border-[#DAA640]/25 flex items-center justify-center mx-auto mb-4">
            <Inbox className="w-6 h-6 text-[#DAA640]" />
          </div>
          <h2 className="text-base font-semibold text-white">Closing Desk is Clear</h2>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mx-auto mt-1.5 leading-relaxed">
            No spam or clutter here. Every verified website enquiry, booked strategy call, and positive outbound reply starting January 2nd will surface here automatically with 1-click Call, WhatsApp, and Quote actions.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => {
            const badge = categoryBadge(lead.category)
            const waUrl = toWhatsAppUrl(lead.phone, lead.name)
            const isBusy = busyId === lead.id
            const isUrgent = lead.status === 'New' || lead.status === 'Replied'

            return (
              <div
                key={lead.id}
                className="rounded-xl bg-[#0B0D14] hover:bg-[#0F121C] border border-white/[0.08] hover:border-[#DAA640]/35 p-4 sm:p-5 transition-all"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  {/* Left Identity & Context */}
                  <div className="space-y-2 min-w-0 flex-1 cursor-pointer" onClick={() => openDossier(lead)}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border ${badge.cls}`}>
                        {badge.label}
                      </span>
                      <span className={`inline-flex items-center gap-1 text-[11px] font-mono ${isUrgent ? 'text-[#F5D68E]' : 'text-zinc-500'}`}>
                        <Clock className="w-3 h-3" />
                        {formatRelativeTime(lead.updated_at || lead.created_at)}
                      </span>
                      {lead.estimated_value_gbp > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-mono font-semibold text-emerald-300">
                          £{lead.estimated_value_gbp.toLocaleString('en-GB')}
                        </span>
                      )}
                    </div>

                    <div>
                      <h3 className="text-base font-semibold text-white truncate">
                        {lead.business_name && lead.business_name !== lead.name
                          ? `${lead.name} · ${lead.business_name}`
                          : lead.name}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400 mt-1">
                        {lead.email && <span>{lead.email}</span>}
                        {lead.phone && <span>{lead.phone}</span>}
                        {lead.scheduled_at && (
                          <span className="text-emerald-300 font-medium">
                            Call: {formatDateTime(lead.scheduled_at)}
                          </span>
                        )}
                      </div>
                    </div>

                    {(lead.audit_friction || lead.notes) && (
                      <p className="text-xs text-zinc-300/85 line-clamp-2 leading-relaxed">
                        {lead.audit_friction ? `${lead.audit_friction} · ` : ''}
                        {lead.notes}
                      </p>
                    )}
                  </div>

                  {/* Right 1-Click Action Bar */}
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {lead.phone && (
                      <a
                        href={`tel:${lead.phone}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-zinc-200 transition-colors"
                        title="Call lead"
                      >
                        <Phone className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Call</span>
                      </a>
                    )}
                    {waUrl && (
                      <a
                        href={waUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-xs text-emerald-300 transition-colors"
                        title="Message on WhatsApp"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </a>
                    )}
                    {lead.email && (
                      <a
                        href={`mailto:${lead.email}`}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-xs text-zinc-200 transition-colors"
                        title="Email lead"
                      >
                        <Mail className="w-3.5 h-3.5 text-[#DAA640]" />
                        <span>Email</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() => openDossier(lead)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#DAA640]/15 hover:bg-[#DAA640]/25 border border-[#DAA640]/35 text-xs font-medium text-[#F5D68E] transition-colors"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Dossier</span>
                    </button>

                    <select
                      value={lead.status}
                      disabled={isBusy}
                      onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                      className="px-2.5 py-1.5 rounded-lg bg-[#06070B] border border-white/15 text-xs text-white focus:outline-none focus:border-[#DAA640]"
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleMarkSpam(lead.id)}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-amber-500/20 border border-white/10 text-zinc-400 hover:text-amber-300 transition-colors"
                      title="Mark as Spam"
                    >
                      <ShieldBan className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleDelete(lead.id)}
                      className="p-1.5 rounded-lg bg-white/[0.04] hover:bg-red-500/20 border border-white/10 text-zinc-400 hover:text-red-300 transition-colors"
                      title="Permanently Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Slide-Over Lead Dossier & Private Call Notes Drawer */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[#080A10] border-l border-white/10 h-full overflow-y-auto p-6 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#DAA640]">
                    Lead Dossier
                  </span>
                  <h2 className="font-serif text-xl font-semibold text-white mt-1">
                    {selectedLead.business_name || selectedLead.name}
                  </h2>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    {selectedLead.name} · {formatDateTime(selectedLead.created_at)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedLead(null)}
                  className="p-2 rounded-lg bg-white/[0.05] hover:bg-white/[0.1] text-zinc-300"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <div className="text-zinc-500">Email</div>
                  <div className="text-white font-medium mt-0.5 break-all">{selectedLead.email || 'None'}</div>
                </div>
                <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.07]">
                  <div className="text-zinc-500">Phone</div>
                  <div className="text-white font-medium mt-0.5">{selectedLead.phone || 'None'}</div>
                </div>
                {selectedLead.website && (
                  <div className="col-span-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.07] flex items-center justify-between">
                    <div className="truncate">
                      <div className="text-zinc-500">Website</div>
                      <div className="text-white font-medium mt-0.5 truncate">{selectedLead.website}</div>
                    </div>
                    <a
                      href={/^https?:\/\//i.test(selectedLead.website) ? selectedLead.website : `https://${selectedLead.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#DAA640] hover:underline inline-flex items-center gap-1 shrink-0 ml-3"
                    >
                      Open <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                )}
              </div>

              {selectedLead.audit_friction && (
                <div className="p-3.5 rounded-xl bg-[#DAA640]/10 border border-[#DAA640]/30">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#F5D68E]">
                    Verified Friction / Pain Point
                  </div>
                  <p className="text-xs text-zinc-100 mt-1 leading-relaxed">{selectedLead.audit_friction}</p>
                </div>
              )}

              <div>
                <label className="block font-mono text-[10px] uppercase tracking-wider text-zinc-400 mb-2">
                  Enquiry Message &amp; Private Call Notes
                </label>
                <textarea
                  rows={8}
                  value={draftNotes}
                  onChange={(e) => setDraftNotes(e.target.value)}
                  className="w-full rounded-xl bg-[#040508] border border-white/15 p-3.5 text-xs text-zinc-100 leading-relaxed focus:outline-none focus:border-[#DAA640]"
                  placeholder="Add call notes, scope numbers, or follow-up dates..."
                />
                <div className="mt-2.5 flex items-center justify-between gap-2">
                  <Link
                    href="/admin/quotes"
                    className="text-xs text-[#F5D68E] hover:underline font-medium"
                  >
                    Create Formal Quote →
                  </Link>
                  <button
                    type="button"
                    disabled={savingNotes}
                    onClick={handleSaveNotes}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#DAA640] hover:bg-[#e5ba5c] text-black text-xs font-semibold transition-colors disabled:opacity-60"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{savingNotes ? 'Saving...' : 'Save Notes'}</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleMarkSpam(selectedLead.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-400/25 text-xs text-amber-300"
              >
                <ShieldBan className="w-3.5 h-3.5" />
                <span>Mark Spam</span>
              </button>
              <button
                type="button"
                onClick={() => handleDelete(selectedLead.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 border border-red-400/25 text-xs text-red-300"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete Permanently</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className="fixed bottom-5 right-5 z-50 px-4 py-2.5 rounded-xl bg-[#0D111C] border border-[#DAA640]/45 text-xs text-white shadow-2xl">
          {toast}
        </div>
      )}
    </div>
  )
}
