'use client'

import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  ExternalLink,
  Mail,
  Send,
  ShieldCheck,
  Sparkles,
  X,
  AlertTriangle,
} from 'lucide-react'

interface ApprovalLead {
  id: string
  business_name?: string | null
  name?: string | null
  email?: string | null
  website?: string | null
  status?: string | null
  website_type?: string | null
  primary_pain_point_id?: number | null
  primary_pain_point_label?: string | null
  proof_page_url?: string | null
  proof_evidence?: string | null
  preview_slug?: string | null
  outreach_approved?: boolean | null
  scraped_metadata?: Record<string, any> | null
}

interface Props {
  isOpen: boolean
  onClose: () => void
  leads: ApprovalLead[]
  onUpdated: () => void
}

export function V3ApprovalQueueModal({ isOpen, onClose, leads, onUpdated }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [draftSubjects, setDraftSubjects] = useState<Record<string, string>>({})
  const [draftBodies, setDraftBodies] = useState<Record<string, string>>({})
  const [busyId, setBusyId] = useState<string | null>(null)
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null)

  const queue = useMemo(() => {
    const blocked = new Set(['Contacted', 'Replied', 'Call Booked', 'Proposal Sent', 'Won', 'Lost', 'STOP'])
    return leads.filter((l) => {
      if (blocked.has(String(l.status || ''))) return false
      const meta = (l.scraped_metadata || {}) as Record<string, any>
      if (meta.grade === 'Hold' || meta.automation_paused || meta.pre_v3_paused) return false
      const email = String(l.email || '').trim()
      const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
      const seq = meta.email_sequence || {}
      const hasDraft = Boolean(seq.day1_subject && seq.day1_body)
      return hasEmail && hasDraft
    })
  }, [leads])

  if (!isOpen) return null

  const activeLead = queue.find((l) => l.id === selectedId) || queue[0] || null
  const activeMeta = (activeLead?.scraped_metadata || {}) as Record<string, any>
  const activeSeq = activeMeta.email_sequence || {}

  const currentSubject = activeLead
    ? draftSubjects[activeLead.id] ?? String(activeSeq.day1_subject || '')
    : ''
  const currentBody = activeLead
    ? draftBodies[activeLead.id] ?? String(activeSeq.day1_body || '')
    : ''

  const websiteTypeLabel =
    activeMeta.website_type_label ||
    activeLead?.website_type ||
    'Enquiry & Quote'
  const painPointId = activeLead?.primary_pain_point_id ?? activeMeta.primary_pain_point_id ?? null
  const painPointLabel =
    activeLead?.primary_pain_point_label ||
    activeMeta.primary_pain_point_label ||
    activeMeta.friction_title ||
    'Verified Mobile Friction'
  const proofUrl = activeLead?.proof_page_url || activeMeta.proof_page_url || activeLead?.website || null
  const proofEvidence =
    activeLead?.proof_evidence ||
    activeMeta.proof_evidence ||
    activeMeta.observable_problem ||
    'Verified during live audit.'
  const previewSlug = activeLead?.preview_slug || activeMeta.preview_slug || null

  async function handleApproveAndSend(lead: ApprovalLead, sendNow: boolean) {
    setBusyId(lead.id)
    setFeedback(null)
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}/approve-outreach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          approved: true,
          sendNow,
          subject: currentSubject,
          body: currentBody,
        }),
      })
      const json = await res.json()
      if (!res.ok || !json.ok) {
        setFeedback({ type: 'err', text: json.error || 'Failed to send V3 email' })
      } else {
        setFeedback({
          type: 'ok',
          text: sendNow
            ? `Sent V3 Email 1 to ${lead.email} via mercianwealthgs@gmail.com`
            : `Approved ${lead.business_name || lead.name} for Autopilot queue`,
        })
        onUpdated()
      }
    } catch (err: any) {
      setFeedback({ type: 'err', text: err?.message || 'Network error' })
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 backdrop-blur-sm sm:p-6">
      <div className="flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-[#C9A227]/30 bg-[#0A0A0E] text-[#F3EFE6] shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-5 w-5 text-[#C9A227]" />
            <div>
              <h2 className="text-sm font-bold tracking-wide text-[#F3EFE6]">
                V3 Prospect Approval Queue ({queue.length} Ready)
              </h2>
              <p className="text-xs text-zinc-400">
                Verify the 6×19 proof in 5 seconds, preview their AAA fix, and dispatch via mercianwealthgs@gmail.com
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {feedback && (
          <div
            className={`flex items-center gap-2 border-b px-5 py-2.5 text-xs font-medium ${
              feedback.type === 'ok'
                ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/30 bg-rose-500/10 text-rose-200'
            }`}
          >
            {feedback.type === 'ok' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
        )}

        {queue.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-12 text-center">
            <Sparkles className="h-8 w-8 text-[#C9A227]/60" />
            <p className="mt-3 text-sm font-semibold text-zinc-200">
              No uncontacted prospects waiting for V3 approval
            </p>
            <p className="mt-1 max-w-md text-xs text-zinc-400">
              Run your n8n UK Wealth Market finder or audit a prospect with a valid email to populate this queue.
            </p>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 overflow-hidden md:grid-cols-12">
            {/* Left List */}
            <div className="max-h-[35vh] overflow-y-auto border-b border-white/10 md:col-span-4 md:max-h-none md:border-b-0 md:border-r">
              {queue.map((item) => {
                const m = (item.scraped_metadata || {}) as Record<string, any>
                const isSelected = activeLead?.id === item.id
                const ppLabel =
                  item.primary_pain_point_label || m.primary_pain_point_label || m.friction_title || 'Verified Issue'
                return (
                  <button
                    key={item.id}
                    onClick={() => setSelectedId(item.id)}
                    className={`w-full border-b border-white/5 px-4 py-3 text-left transition ${
                      isSelected ? 'bg-[#C9A227]/12 border-l-2 border-l-[#C9A227]' : 'hover:bg-white/5'
                    }`}
                  >
                    <p className="truncate text-xs font-semibold text-[#F3EFE6]">
                      {item.business_name || item.name}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-zinc-400">{item.email}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-zinc-300">
                        {m.website_type_label || item.website_type || 'Wealth'}
                      </span>
                      <span className="rounded bg-[#C9A227]/15 px-1.5 py-0.5 text-[10px] font-medium text-[#E0B84C]">
                        {ppLabel}
                      </span>
                    </div>
                  </button>
                )
              })}
            </div>

            {/* Right Proof + Editable V3 Draft */}
            {activeLead && (
              <div className="flex flex-col overflow-y-auto p-5 md:col-span-8">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#F3EFE6]">
                      {activeLead.business_name || activeLead.name}
                    </h3>
                    <p className="text-xs text-zinc-400">
                      To: <span className="text-zinc-200">{activeLead.email}</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    {proofUrl && (
                      <a
                        href={proofUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-200 transition hover:border-[#C9A227]"
                      >
                        Verify Live Site
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {previewSlug && (
                      <a
                        href={`/preview/${previewSlug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9A227]/40 bg-[#C9A227]/10 px-3 py-1.5 text-xs font-semibold text-[#E0B84C] transition hover:bg-[#C9A227]/20"
                      >
                        Open AAA Preview
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                {/* 5-Second Screenshare Proof Box */}
                <div className="mt-4 rounded-xl border border-white/10 bg-[#111116] p-3.5 text-xs">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-white/10 px-2 py-0.5 font-mono text-[10px] uppercase text-zinc-300">
                      Type: {websiteTypeLabel}
                    </span>
                    <span className="rounded bg-[#C9A227]/20 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#E0B84C]">
                      {painPointId ? `#${painPointId} ` : ''}
                      {painPointLabel}
                    </span>
                  </div>
                  <p className="mt-2 leading-relaxed text-zinc-300">{proofEvidence}</p>
                </div>

                {/* Editable V3 Email 1 */}
                <div className="mt-4 space-y-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                      V3 Subject Line
                    </label>
                    <input
                      type="text"
                      value={currentSubject}
                      onChange={(e) =>
                        setDraftSubjects((prev) => ({ ...prev, [activeLead.id]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2 text-xs text-[#F3EFE6] focus:border-[#C9A227] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-[11px] font-mono uppercase tracking-wider text-zinc-400">
                      V3 Email 1 Body (Same-Thread Root)
                    </label>
                    <textarea
                      rows={9}
                      value={currentBody}
                      onChange={(e) =>
                        setDraftBodies((prev) => ({ ...prev, [activeLead.id]: e.target.value }))
                      }
                      className="w-full rounded-lg border border-white/15 bg-[#070709] px-3 py-2.5 font-sans text-xs leading-relaxed text-[#F3EFE6] focus:border-[#C9A227] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Action Bar */}
                <div className="mt-5 flex flex-wrap items-center justify-end gap-2.5 border-t border-white/10 pt-4">
                  <button
                    disabled={busyId === activeLead.id}
                    onClick={() => handleApproveAndSend(activeLead, false)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 px-4 py-2.5 text-xs font-semibold text-zinc-200 transition hover:bg-white/10 disabled:opacity-50"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Approve Only (Queue)
                  </button>
                  <button
                    disabled={busyId === activeLead.id}
                    onClick={() => handleApproveAndSend(activeLead, true)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#C9A227] px-5 py-2.5 text-xs font-bold text-[#070709] transition hover:bg-[#DFB943] disabled:opacity-50"
                  >
                    <Send className="h-3.5 w-3.5" />
                    {busyId === activeLead.id ? 'Sending via Gmail...' : 'Approve & Send V3 Email 1 Now'}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
