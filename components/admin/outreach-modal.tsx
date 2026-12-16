'use client'

import React, { useState, useEffect } from 'react'
import {
  X,
  Phone,
  Globe,
  Check,
  Copy,
  Send,
  AlertTriangle,
  MessageSquare,
  Mail,
  CheckCircle2,
  XCircle,
  Building,
  FileText,
  User,
  ExternalLink,
  Trash2,
  ShieldCheck,
  Layers,
} from 'lucide-react'
import { classifyPhoneNumber, buildWhatsAppOpenerUrl, buildTelUrl } from '@/lib/phone-classifier'
import { createClient } from '@/lib/supabase/client'
import { buildMailtoHref, getLeadOutreachPack } from '@/lib/outreach-sequences'

export interface OutreachLead {
  id: string
  name: string
  business_name: string
  email: string
  phone: string | null
  website: string | null
  service_interested: string | null
  status: string
  source: string
  created_at: string
  is_archived: boolean
  local_business_niche?: string | null
  outreach_category?: string | null
  outreach_stage?: string | null
  whatsapp_direct_url?: string | null
  prototype_url?: string | null
  notes?: string | null
  friction_found?: string | null
  next_follow_up?: string | null
  date_messaged?: string | null
  scraped_metadata?: any
  [key: string]: any
}

export interface OutreachModalProps {
  lead: OutreachLead | null
  isOpen: boolean
  onClose: () => void
  onStatusChange?: (leadId: string, newStatus: string) => void
  onUpdateStatus?: (id: string, status: string) => Promise<void> | void
  onDeleteLead?: (id: string) => Promise<void> | void
  onMarkSent?: (leadId: string, type: 'opener' | 'fu1' | 'fu2') => void
}

type SequenceDay = 'day1' | 'day3' | 'day5' | 'day7'

export function OutreachModal({
  lead,
  isOpen,
  onClose,
  onStatusChange,
  onUpdateStatus,
  onDeleteLead,
}: OutreachModalProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)
  const [isUpdating, setIsUpdating] = useState(false)
  const [channel, setChannel] = useState<'email' | 'whatsapp' | 'call'>('email')
  const [step, setStep] = useState<SequenceDay>('day1')
  const supabase = createClient()

  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose])

  if (!isOpen || !lead) return null

  const pack = getLeadOutreachPack(lead)
  const phoneInfo = classifyPhoneNumber(pack.phone)
  const telLink = buildTelUrl(pack.phone)

  const emailSubject =
    step === 'day1'
      ? pack.emailSequence.day1_subject
      : step === 'day3'
      ? pack.emailSequence.day3_subject
      : step === 'day5'
      ? pack.emailSequence.day5_subject
      : pack.emailSequence.day7_subject

  const emailBody =
    step === 'day1'
      ? pack.emailSequence.day1_body
      : step === 'day3'
      ? pack.emailSequence.day3_body
      : step === 'day5'
      ? pack.emailSequence.day5_body
      : pack.emailSequence.day7_body

  const waBody =
    step === 'day1'
      ? pack.whatsappSequence.day1
      : step === 'day3'
      ? pack.whatsappSequence.day3
      : step === 'day5'
      ? pack.whatsappSequence.day5
      : pack.whatsappSequence.day7

  const waUrl = phoneInfo.isWhatsAppViable ? buildWhatsAppOpenerUrl(pack.phone, waBody) : null
  const mailtoUrl = buildMailtoHref(pack.email, emailSubject, emailBody)

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 2000)
    } catch {}
  }

  const handleStatusUpdate = async (newStatus: string) => {
    setIsUpdating(true)
    try {
      const nowIso = new Date().toISOString()
      const meta = (lead.scraped_metadata || {}) as Record<string, any>
      const updatedMeta = {
        ...meta,
        last_action: newStatus,
        last_action_at: nowIso,
        ...(newStatus === 'Contacted' && !meta.contacted_at
          ? { contacted_at: nowIso, cadence_cycle: Number(meta.cadence_cycle || 1), cold_call_attempts: Number(meta.cold_call_attempts || 0) }
          : {}),
      }

      const { error } = await supabase
        .from('leads')
        .update({
          status: newStatus,
          scraped_metadata: updatedMeta,
        })
        .eq('id', lead.id)

      if (error) throw error

      if (onUpdateStatus) {
        await onUpdateStatus(lead.id, newStatus)
      } else if (onStatusChange) {
        onStatusChange(lead.id, newStatus)
      }
      onClose()
    } catch (err) {
      console.error('Failed to update lead status:', err)
    } finally {
      setIsUpdating(false)
    }
  }

  const handleDelete = async () => {
    if (!window.confirm('Delete this lead permanently?')) return
    setIsUpdating(true)
    try {
      if (onDeleteLead) {
        await onDeleteLead(lead.id)
      } else {
        await supabase.from('leads').delete().eq('id', lead.id)
      }
      onClose()
    } finally {
      setIsUpdating(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label={`Outreach sequence for ${pack.businessName}`}
    >
      <div className="relative w-full max-w-2xl bg-[#0B0B0D] border border-white/10 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-2 bg-[#141417] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#DAA640]/15 border border-[#DAA640]/30 flex items-center justify-center text-[#DAA640] shrink-0">
              <Building size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-base font-bold text-white truncate max-w-[200px] sm:max-w-xs">
                  {pack.businessName}
                </h2>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/10 text-zinc-200 border border-white/10">
                  {lead.status}
                </span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-zinc-400 mt-0.5 flex-wrap">
                <span className="flex items-center gap-1">
                  <User size={11} className="text-[#DAA640]" /> {pack.contactFullName}
                </span>
                {pack.website && (
                  <a
                    href={pack.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 text-[#DAA640] hover:underline truncate max-w-[160px]"
                  >
                    <Globe size={11} />
                    <span className="truncate">{pack.website.replace(/^https?:\/\//, '')}</span>
                    <ExternalLink size={9} />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <a
              href={`/audit/${lead.id}/pdf?print=true`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2.5 py-2 min-h-[40px] rounded-xl bg-[#DAA640]/15 hover:bg-[#DAA640]/25 border border-[#DAA640]/30 text-[#DAA640] text-xs font-semibold flex items-center gap-1.5"
              title="Open 1-Page Audit PDF"
            >
              <FileText size={14} />
              <span className="hidden sm:inline">PDF</span>
            </a>
            <button
              type="button"
              onClick={handleDelete}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-rose-500/20 text-zinc-400 hover:text-rose-400 flex items-center justify-center cursor-pointer"
              title="Delete Lead"
            >
              <Trash2 size={15} />
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {pack.verificationStatus === 'disqualified_misclassified' && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2.5">
              <AlertTriangle size={16} className="text-rose-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-rose-300">CSV Verification Warning — Do Not Blindly Send</p>
                <p className="mt-0.5 text-rose-200/90">{pack.verificationNote}</p>
              </div>
            </div>
          )}

          {/* Verified Audit Summary Card */}
          <div className="p-4 rounded-xl bg-[#141417] border border-[#DAA640]/25 space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-bold uppercase tracking-wider text-[#DAA640] flex items-center gap-1.5 text-[11px]">
                <ShieldCheck size={13} /> Verified Audit & Pre-Built Prototype Hook
              </span>
              <span className="text-[10px] font-mono text-zinc-400">
                {pack.businessType} · {pack.location}
              </span>
            </div>
            <div className="grid grid-cols-1 gap-2 pt-1">
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] font-mono uppercase text-rose-400 font-bold block">1. Verified Site Issue</span>
                <p className="text-zinc-200 mt-0.5 leading-relaxed">{pack.observableProblem}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] font-mono uppercase text-amber-400 font-bold block">2. What It Is Costing Them</span>
                <p className="text-zinc-200 mt-0.5 leading-relaxed">{pack.commercialCost}</p>
              </div>
              <div className="p-2.5 rounded-lg bg-black/40 border border-white/5">
                <span className="text-[10px] font-mono uppercase text-emerald-400 font-bold block">3. Pre-Built Tailored Prototype Solution</span>
                <p className="text-zinc-200 mt-0.5 leading-relaxed">{pack.prototypeSolution}</p>
              </div>
            </div>
          </div>

          {/* Channel Switcher */}
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[#141417] border border-white/10">
            <button
              type="button"
              onClick={() => setChannel('email')}
              className={`min-h-[42px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                channel === 'email' ? 'bg-[#DAA640] text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Mail size={14} /> Email (1-Wk)
            </button>
            <button
              type="button"
              onClick={() => setChannel('whatsapp')}
              className={`min-h-[42px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                channel === 'whatsapp' ? 'bg-emerald-500 text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <MessageSquare size={14} /> WhatsApp
            </button>
            <button
              type="button"
              onClick={() => setChannel('call')}
              className={`min-h-[42px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer transition-all ${
                channel === 'call' ? 'bg-sky-400 text-black' : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Phone size={14} /> Call Script
            </button>
          </div>

          {/* 1-Week Cadence Step Selector (Email & WhatsApp) */}
          {channel !== 'call' && (
            <div className="grid grid-cols-4 gap-1.5">
              {(
                [
                  { id: 'day1', label: 'Day 1', sub: 'Initial' },
                  { id: 'day3', label: 'Day 3', sub: 'FU #1' },
                  { id: 'day5', label: 'Day 5', sub: 'FU #2' },
                  { id: 'day7', label: 'Day 7', sub: 'Yes / No' },
                ] as const
              ).map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`py-2 px-2 min-h-[44px] rounded-xl text-center border transition-all cursor-pointer ${
                    step === s.id
                      ? 'bg-white text-black border-white font-bold'
                      : 'bg-[#141417] text-zinc-400 border-white/10 hover:text-white'
                  }`}
                >
                  <div className="text-xs leading-none">{s.label}</div>
                  <div className={`text-[10px] mt-1 font-mono ${step === s.id ? 'text-black/70' : 'text-zinc-500'}`}>
                    {s.sub}
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Email Content */}
          {channel === 'email' && (
            <div className="p-4 rounded-xl bg-[#141417] border border-white/10 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="text-zinc-400 font-mono truncate">
                  To: <strong className="text-white">{pack.email || 'No email on file'}</strong>
                </span>
                {pack.email && (
                  <button
                    type="button"
                    onClick={() => handleCopy('email-addr', pack.email)}
                    className="text-[11px] text-[#DAA640] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    {copiedKey === 'email-addr' ? <Check size={12} /> : <Copy size={12} />} Copy email
                  </button>
                )}
              </div>

              <div className="p-2.5 rounded-lg bg-black/50 border border-white/10 flex items-center justify-between gap-2">
                <div className="text-xs text-white truncate">
                  <span className="text-zinc-500 font-mono mr-1.5">Subject:</span>
                  {emailSubject}
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy('subject', emailSubject)}
                  className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-zinc-300 cursor-pointer shrink-0"
                >
                  {copiedKey === 'subject' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                </button>
              </div>

              <pre className="p-3.5 rounded-xl bg-black/50 border border-white/10 text-xs sm:text-sm text-zinc-100 font-sans whitespace-pre-wrap leading-relaxed">
                {emailBody}
              </pre>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => handleCopy('email-body', emailBody)}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedKey === 'email-body' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  <span>{copiedKey === 'email-body' ? 'Copied Body' : 'Copy Email Body'}</span>
                </button>
                {pack.email && (
                  <a
                    href={mailtoUrl}
                    className="min-h-[44px] px-4 rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Send size={14} /> Open in Mail App
                  </a>
                )}
              </div>
            </div>
          )}

          {/* WhatsApp Content */}
          {channel === 'whatsapp' && (
            <div className="p-4 rounded-xl bg-[#141417] border border-emerald-500/25 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono text-zinc-300">
                  {phoneInfo.displayNational || pack.phone || 'No phone'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono ${
                    phoneInfo.isWhatsAppViable
                      ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                      : 'bg-sky-500/15 text-sky-300 border border-sky-500/30'
                  }`}
                >
                  {phoneInfo.isWhatsAppViable ? 'Direct Mobile · WhatsApp Ready' : 'Office Landline (Use Email / Call)'}
                </span>
              </div>

              <pre className="p-3.5 rounded-xl bg-black/50 border border-white/10 text-xs sm:text-sm text-zinc-100 font-sans whitespace-pre-wrap leading-relaxed">
                {waBody}
              </pre>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy('wa-body', waBody)}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  {copiedKey === 'wa-body' ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                  <span>{copiedKey === 'wa-body' ? 'Copied WhatsApp' : 'Copy WhatsApp Message'}</span>
                </button>
                {waUrl ? (
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-black text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <MessageSquare size={14} /> Launch WhatsApp
                  </a>
                ) : telLink ? (
                  <a
                    href={telLink}
                    className="min-h-[44px] px-4 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-500/30 text-sky-200 text-xs font-bold flex items-center justify-center gap-2"
                  >
                    <Phone size={14} /> Call Office Line
                  </a>
                ) : null}
              </div>
            </div>
          )}

          {/* Call Script Content */}
          {channel === 'call' && (
            <div className="space-y-3">
              {[
                { key: 'gk', label: '1. Gatekeeper Opener', text: pack.callScript.gatekeeper },
                { key: 'op', label: '2. 30-Second Issue & Prototype Opener', text: pack.callScript.opener },
                { key: 'br', label: '3. Yes / No Link Close', text: pack.callScript.bridge },
                { key: 'vm', label: '4. Voicemail Drop', text: pack.callScript.voicemail },
              ].map((block) => (
                <div key={block.key} className="p-3.5 rounded-xl bg-[#141417] border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-mono uppercase text-[#DAA640] font-bold">{block.label}</span>
                    <button
                      type="button"
                      onClick={() => handleCopy(block.key, block.text)}
                      className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === block.key ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                    </button>
                  </div>
                  <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">{block.text}</p>
                </div>
              ))}
              {telLink && (
                <a
                  href={telLink}
                  className="w-full min-h-[44px] rounded-xl bg-sky-400 hover:bg-sky-300 text-black text-xs font-bold flex items-center justify-center gap-2"
                >
                  <Phone size={14} /> Dial {phoneInfo.displayNational}
                </a>
              )}
            </div>
          )}
        </div>

        {/* Footer Quick Status Actions */}
        <div className="p-4 border-t border-white/10 bg-[#141417] flex flex-wrap items-center justify-between gap-2 shrink-0 pb-[max(16px,env(safe-area-inset-bottom))]">
          <div className="flex items-center gap-2 flex-wrap flex-1">
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate('Contacted')}
              className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <CheckCircle2 size={14} /> Mark Contacted
            </button>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate('Call Booked')}
              className="flex-1 sm:flex-none min-h-[44px] px-4 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-200 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Layers size={14} /> Replied / Booked
            </button>
            <button
              type="button"
              disabled={isUpdating}
              onClick={() => handleStatusUpdate('Lost')}
              className="min-h-[44px] px-3.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 text-rose-300 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <XCircle size={14} /> Skip / Lost
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
