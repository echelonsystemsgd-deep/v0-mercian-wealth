'use client'

import { useState } from 'react'
import { CheckCircle2, Clock, ExternalLink, Mail, Send, ShieldCheck } from 'lucide-react'

interface Props {
  lead: Record<string, any>
  onSent?: () => void
}

/**
 * Executive Prospect Intelligence & Live n8n Sync Card shown at the top of
 * every individual prospect workspace (/admin/leads/[id]).
 */
export function LeadMatrix6x19Card({ lead, onSent }: Props) {
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const meta = (lead.scraped_metadata || {}) as Record<string, any>
  const websiteType = lead.website_type || meta.website_type || null
  const websiteTypeLabel = meta.website_type_label || websiteType || 'Unclassified'
  const painPointId = lead.primary_pain_point_id ?? meta.primary_pain_point_id ?? null
  const painPointLabel =
    lead.primary_pain_point_label || meta.primary_pain_point_label || meta.friction_title || null
  const proofUrl = lead.proof_page_url || meta.proof_page_url || lead.website || null
  const proofEvidence = lead.proof_evidence || meta.proof_evidence || meta.observable_problem || null
  const previewSlug = lead.preview_slug || meta.preview_slug || null
  const grade = meta.grade || null
  const lastStep = meta.last_sent_step || null
  const hasThread = Boolean(meta.gmail_thread_id || meta.gmail_message_id)
  const replySnippet = meta.reply_snippet || null
  const n8nSyncedAt = meta.n8n_last_synced_at || meta.audited_at || null

  const canQuickSend =
    Boolean(lead.email) &&
    !['Contacted', 'Replied', 'Call Booked', 'Proposal Sent', 'Won', 'Lost', 'STOP'].includes(
      String(lead.status || '')
    ) &&
    Boolean(meta.email_sequence?.day1_subject && meta.email_sequence?.day1_body)

  if (!websiteType && !painPointLabel && !previewSlug) return null

  async function handleQuickSend() {
    setSending(true)
    setMsg(null)
    try {
      const res = await fetch(`/api/admin/leads/${lead.id}/approve-outreach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ approved: true, sendNow: true }),
      })
      const json = await res.json()
      if (!res.ok || !json.ok) {
        setMsg(json.error || 'Failed to send')
      } else {
        setMsg(`V3 Email 1 dispatched to ${lead.email}`)
        onSent?.()
      }
    } catch (err: any) {
      setMsg(err?.message || 'Network error')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="rounded-lg border border-white/12 bg-[#101014] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#C9A227]" />
          <span className="text-[11px] font-mono font-bold uppercase tracking-[0.18em] text-[#C9A227]">
            Prospect 6×19 Proof &amp; Live n8n Status
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {grade && (
            <span className="rounded border border-[#C9A227]/40 bg-[#C9A227]/12 px-2 py-0.5 text-[10px] font-mono font-bold uppercase text-[#E0B84C]">
              Grade {grade}
            </span>
          )}
          <span className="rounded border border-white/12 bg-white/5 px-2 py-0.5 text-[10px] font-mono uppercase text-zinc-200">
            {websiteTypeLabel}
          </span>
          {painPointLabel && (
            <span className="rounded border border-white/12 bg-white/5 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#F4EFE6]">
              {painPointId ? `#${painPointId} ` : ''}
              {painPointLabel}
            </span>
          )}
        </div>
      </div>

      {proofEvidence && (
        <p className="text-xs leading-relaxed text-zinc-300">{proofEvidence}</p>
      )}

      {/* Live Outreach & n8n Sync Telemetry Strip */}
      <div className="grid grid-cols-2 gap-3 border-y border-white/10 py-3 text-[11px] sm:grid-cols-3">
        <div>
          <p className="font-mono uppercase tracking-wider text-zinc-500">Outreach Step</p>
          <p className="mt-0.5 flex items-center gap-1.5 font-medium text-[#F4EFE6]">
            <Mail className="h-3.5 w-3.5 text-[#C9A227]" />
            {lastStep ? `${String(lastStep).toUpperCase()} Sent` : 'Awaiting Approval'}
          </p>
        </div>
        <div>
          <p className="font-mono uppercase tracking-wider text-zinc-500">Gmail Thread</p>
          <p className="mt-0.5 font-medium text-[#F4EFE6]">
            {hasThread ? 'Locked (Same-Thread Ready)' : 'New Thread Pending'}
          </p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="font-mono uppercase tracking-wider text-zinc-500">Last Verified Sync</p>
          <p className="mt-0.5 flex items-center gap-1 font-medium text-zinc-300">
            <Clock className="h-3 w-3 text-zinc-500" />
            {n8nSyncedAt ? new Date(n8nSyncedAt).toLocaleDateString('en-GB') : 'Synced'}
          </p>
        </div>
      </div>

      {replySnippet && (
        <div className="rounded border border-[#C9A227]/35 bg-[#C9A227]/10 p-3 text-xs text-[#F4EFE6]">
          <p className="text-[10px] font-mono uppercase tracking-wider text-[#E0B84C]">
            Latest Prospect Reply (Sequence Auto-Paused)
          </p>
          <p className="mt-1 italic text-zinc-200">&ldquo;{replySnippet}&rdquo;</p>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-0.5">
        {proofUrl && (
          <a
            href={proofUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-white/15 bg-[#0A0A0D] px-3 py-1.5 text-xs text-zinc-200 transition hover:border-[#C9A227]"
          >
            Verify Proof Page
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        {previewSlug && (
          <a
            href={`/preview/${previewSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#C9A227]/40 bg-[#C9A227]/10 px-3 py-1.5 text-xs font-semibold text-[#E0B84C] transition hover:bg-[#C9A227]/20"
          >
            Open Live AAA Preview
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        {canQuickSend && (
          <button
            onClick={handleQuickSend}
            disabled={sending}
            className="ml-auto inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#C9A227] px-4 py-1.5 text-xs font-bold text-[#070709] transition hover:bg-[#DFB943] disabled:opacity-50"
          >
            <Send className="h-3 w-3" />
            {sending ? 'Sending…' : 'Approve & Send V3 Email 1'}
          </button>
        )}
      </div>

      {msg && (
        <div className="flex items-center gap-1.5 text-xs text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>{msg}</span>
        </div>
      )}
    </div>
  )
}
