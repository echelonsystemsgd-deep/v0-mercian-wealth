'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import {
  Calendar,
  Mail,
  Phone,
  Search,
  ExternalLink,
  UserCheck,
  Clock,
  CheckCircle2,
  Sparkles,
  ArrowUpRight,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

export interface WebsiteBookingLead {
  id: string
  name: string
  business_name: string
  email: string
  phone: string
  website: string
  status: string
  source: string
  tier: string | null
  service_interested: string | null
  notes: string | null
  created_at: string
  booking_id: string | null
  scheduled_at: string | null
  booking_status: string | null
}

const STATUS_OPTIONS = ['New', 'Call Booked', 'Contacted', 'Proposal Sent', 'Won', 'Lost'] as const

function formatSourceLabel(source: string, hasBooking: boolean): string {
  if (hasBooking) return 'Website Booking'
  const s = source.toLowerCase()
  if (s.includes('book')) return 'Website Booking'
  if (s.includes('survey') || s.includes('qualify')) return 'Qualification Form'
  if (s.includes('review')) return 'Website Review'
  if (s.includes('contact')) return 'Contact Form'
  return 'Website Inbound'
}

function formatDate(iso: string | null): string {
  if (!iso) return '—'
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

export function InboundLeadsClient({
  initialLeads,
  initialError,
}: {
  initialLeads: WebsiteBookingLead[]
  initialError?: string | null
}) {
  const [leads, setLeads] = useState<WebsiteBookingLead[]>(initialLeads)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('ALL')
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  const stats = useMemo(() => {
    return {
      total: leads.length,
      booked: leads.filter((l) => l.status === 'Call Booked' || Boolean(l.scheduled_at)).length,
      fresh: leads.filter((l) => l.status === 'New').length,
      won: leads.filter((l) => l.status === 'Won').length,
    }
  }, [leads])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return leads.filter((l) => {
      if (statusFilter !== 'ALL' && l.status !== statusFilter) return false
      if (!q) return true
      return (
        l.name.toLowerCase().includes(q) ||
        l.business_name.toLowerCase().includes(q) ||
        l.email.toLowerCase().includes(q) ||
        l.phone.toLowerCase().includes(q) ||
        (l.service_interested || '').toLowerCase().includes(q)
      )
    })
  }, [leads, search, statusFilter])

  const handleStatusChange = async (leadId: string, nextStatus: string) => {
    setUpdatingId(leadId)
    try {
      const supabase = createClient()
      const { error } = await supabase
        .from('leads')
        .update({ status: nextStatus, updated_at: new Date().toISOString() })
        .eq('id', leadId)
      if (error) throw error
      setLeads((prev) => prev.map((l) => (l.id === leadId ? { ...l, status: nextStatus } : l)))
      setToast(`Lead status updated to ${nextStatus}.`)
      setTimeout(() => setToast(null), 2600)
    } catch (err: any) {
      setToast(err?.message || 'Could not update lead status.')
      setTimeout(() => setToast(null), 3200)
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-white/10 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#DAA640] mb-1.5">
            <UserCheck className="w-3.5 h-3.5" />
            <span>Frontend Booking Pipeline</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Website Leads
          </h1>
          <p className="text-sm text-zinc-400 mt-1">
            Inbound leads who booked a consultation or enquired directly through{' '}
            <span className="text-zinc-200">mercianwealth.com</span>. Outbound scraped firms live in{' '}
            <Link href="/admin/leads" className="text-[#DAA640] hover:underline">
              Prospects
            </Link>
            .
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-[#DAA640]" />
            <span>Calendar Bookings</span>
          </Link>
          <Link
            href="/admin/leads"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#DAA640]/15 hover:bg-[#DAA640]/25 border border-[#DAA640]/35 text-xs font-semibold text-[#F5D68E] transition-colors"
          >
            <span>Outbound Prospects</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {initialError && (
        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200">
          {initialError}
        </div>
      )}

      {toast && (
        <div className="fixed bottom-6 right-6 z-50 rounded-xl border border-[#DAA640]/40 bg-[#141417] px-4 py-2.5 text-xs font-medium text-white shadow-2xl">
          {toast}
        </div>
      )}

      {/* 4 Obsidian + Gold KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Total Website Leads</span>
            <UserCheck className="w-4 h-4 text-[#DAA640]" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-white">{stats.total}</div>
        </div>
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Calls Booked</span>
            <Calendar className="w-4 h-4 text-[#DAA640]" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-white">{stats.booked}</div>
        </div>
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>New / Awaiting Reply</span>
            <Clock className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-white">{stats.fresh}</div>
        </div>
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-4">
          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>Converted (Won)</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-white">{stats.won}</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search website leads by name, firm, email, or service..."
            className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-[#0B0B0D] border border-white/10 focus:border-[#DAA640]/50 text-sm text-white placeholder:text-zinc-500 outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', ...STATUS_OPTIONS].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                statusFilter === st
                  ? 'bg-[#DAA640]/20 border-[#DAA640]/50 text-[#F5D68E]'
                  : 'bg-[#111114] border-white/10 text-zinc-400 hover:text-white'
              }`}
            >
              {st === 'ALL' ? 'All' : st}
            </button>
          ))}
        </div>
      </div>

      {/* Leads List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-[#111114] border border-white/10 p-12 text-center">
          <Sparkles className="w-7 h-7 text-[#DAA640]/70 mx-auto mb-3" />
          <h3 className="font-serif text-lg font-semibold text-white">No Website Leads Yet</h3>
          <p className="text-sm text-zinc-400 mt-1 max-w-md mx-auto">
            Anyone who uses the booking or consultation flow on{' '}
            <span className="text-zinc-200">mercianwealth.com</span> will appear here automatically.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((lead) => (
            <div
              key={lead.id}
              className="rounded-2xl bg-[#111114] border border-white/10 hover:border-[#DAA640]/30 p-4 sm:p-5 transition-colors"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-base font-bold text-white truncate">
                      {lead.name}
                    </h3>
                    {lead.business_name && lead.business_name !== lead.name && lead.business_name !== 'N/A' && (
                      <span className="text-xs text-zinc-400">· {lead.business_name}</span>
                    )}
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold uppercase tracking-wider bg-[#DAA640]/15 text-[#F5D68E] border border-[#DAA640]/30">
                      {formatSourceLabel(lead.source, Boolean(lead.booking_id))}
                    </span>
                    {lead.tier && (
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-white/5 text-zinc-300 border border-white/10">
                        {lead.tier}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-400">
                    {lead.email && (
                      <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 hover:text-white">
                        <Mail className="w-3.5 h-3.5 text-[#DAA640]" />
                        <span>{lead.email}</span>
                      </a>
                    )}
                    {lead.phone && (
                      <a href={`tel:${lead.phone}`} className="inline-flex items-center gap-1.5 hover:text-white">
                        <Phone className="w-3.5 h-3.5 text-[#DAA640]" />
                        <span>{lead.phone}</span>
                      </a>
                    )}
                    {lead.scheduled_at && (
                      <span className="inline-flex items-center gap-1.5 text-emerald-300">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Booked: {formatDate(lead.scheduled_at)}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 text-zinc-500">
                      <Clock className="w-3.5 h-3.5" />
                      <span>Received {formatDate(lead.created_at)}</span>
                    </span>
                  </div>

                  {(lead.service_interested || lead.notes) && (
                    <p className="text-xs text-zinc-400 line-clamp-2 pt-1">
                      {lead.service_interested ? `${lead.service_interested} — ` : ''}
                      {lead.notes || ''}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <select
                    value={lead.status}
                    disabled={updatingId === lead.id}
                    onChange={(e) => handleStatusChange(lead.id, e.target.value)}
                    className="min-h-[36px] px-3 rounded-lg bg-[#0B0B0D] border border-white/15 text-xs font-medium text-white outline-none focus:border-[#DAA640]"
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>

                  <Link
                    href={`/admin/leads/${lead.id}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-medium text-zinc-200"
                  >
                    <span>Open Record</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
