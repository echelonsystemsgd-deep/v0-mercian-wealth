'use client'

import { useState } from 'react'
import { CheckCircle2, ExternalLink, Send, ShieldCheck } from 'lucide-react'

interface Props {
  lead: Record<string, any>
  onSent?: () => void
}

export function LeadMatrix6x19Card({ lead, onSent }: Props) {
  const [sending, setSending] = useState(false)
  const [msg, setMsg] = useState<string | null>(null)

  const meta = (lead.scraped_metadata || {}) as Record<string, any>
  const websiteType = lead.website_type || meta.website_type || null
  const websiteTypeLabel = meta.website_type_label || websiteType || 'Not classified yet'
  const painPointId = lead.primary_pain_point_id ?? meta.primary_pain_point_id ?? null
  const painPointLabel =
    lead.primary_pain_point_label || meta.primary_pain_point_label || meta.friction_title || null
  const proofUrl = lead.proof_page_url || meta.proof_page_url || lead.website || null
  const proofEvidence = lead.proof_evidence || meta.proof_evidence || meta.observable_problem || null
  const previewSlug = lead.preview_slug || meta.preview_slug || null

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
        setMsg(`V3 Email 1 sent to ${lead.email}`)
        onSent?.()
      }
    } catch (err: any) {
      setMsg(err?.message || 'Network error')
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="rounded-xl border border-[#C9A227]/30 bg-[#101015] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#C9A227]" />
          <span className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#E0B84C]">
            6×19 Forensic Matrix Proof
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="rounded bg-white/10 px-2 py-0.5 text-[10px] font-mono uppercase text-zinc-200">
            {websiteTypeLabel}
          </span>
          {painPointLabel && (
            <span className="rounded bg-[#C9A227]/20 px-2 py-0.5 text-[10px] font-mono font-semibold uppercase text-[#E0B84C]">
              {painPointId ? `#${painPointId} ` : ''}
              {painPointLabel}
            </span>
          )}
        </div>
      </div>

      {proofEvidence && (
        <p className="text-xs leading-relaxed text-zinc-300">{proofEvidence}</p>
      )}

      <div className="flex flex-wrap items-center gap-2 pt-1">
        {proofUrl && (
          <a
            href={proofUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-1.5 text-xs text-zinc-200 transition hover:border-[#C9A227]"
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
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#C9A227]/40 bg-[#C9A227]/10 px-3 py-1.5 text-xs font-semibold text-[#E0B84C] transition hover:bg-[#C9A227]/20"
          >
            Open Live AAA Preview
            <ExternalLink className="h-3 w-3" />
          </a>
        )}
        {canQuickSend && (
          <button
            onClick={handleQuickSend}
            disabled={sending}
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg bg-[#C9A227] px-3.5 py-1.5 text-xs font-bold text-[#070709] transition hover:bg-[#DFB943] disabled:opacity-50"
          >
            <Send className="h-3 w-3" />
            {sending ? 'Sending...' : 'Approve & Send V3 Email 1'}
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
