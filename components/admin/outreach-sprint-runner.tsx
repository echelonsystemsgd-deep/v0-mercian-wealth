'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  X,
  Send,
  Zap,
  ChevronRight,
  ChevronLeft,
  Phone,
  Globe,
  ExternalLink,
  MessageSquare,
  Trophy,
  Mail,
  Copy,
  Check,
  AlertTriangle,
  ShieldCheck,
} from 'lucide-react'
import type { Lead } from '@/app/(admin)/admin/leads/leads-ledger-client'
import { classifyPhoneNumber, buildWhatsAppOpenerUrl, buildTelUrl } from '@/lib/phone-classifier'
import { buildMailtoHref, getLeadOutreachPack } from '@/lib/outreach-sequences'

interface OutreachSprintRunnerProps {
  isOpen: boolean
  onClose: () => void
  leads: Lead[]
  onUpdateStatus: (leadId: string, status: string) => Promise<void>
}

export function OutreachSprintRunner({
  isOpen,
  onClose,
  leads,
  onUpdateStatus,
}: OutreachSprintRunnerProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [completedCount, setCompletedCount] = useState(0)
  const [isFinished, setIsFinished] = useState(false)
  const [channel, setChannel] = useState<'email' | 'whatsapp'>('email')
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  const activeLead = leads[currentIndex]

  // Auto-select WhatsApp for direct UK mobile numbers, Email for office landlines
  useEffect(() => {
    if (!activeLead) return
    const phoneInfo = classifyPhoneNumber(activeLead.phone)
    setChannel(phoneInfo.isWhatsAppViable ? 'whatsapp' : 'email')
  }, [activeLead])

  useEffect(() => {
    if (!isOpen) return
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prevOverflow
    }
  }, [isOpen])

  const handleNext = useCallback(() => {
    if (currentIndex < leads.length - 1) {
      setCurrentIndex((prev) => prev + 1)
    } else {
      setIsFinished(true)
    }
  }, [currentIndex, leads.length])

  const handlePrev = useCallback(() => {
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1)
      setIsFinished(false)
    }
  }, [currentIndex])

  const handleSendAndAdvance = useCallback(async () => {
    if (!activeLead) return
    const pack = getLeadOutreachPack(activeLead)
    const phoneInfo = classifyPhoneNumber(pack.phone)

    if (channel === 'whatsapp' && phoneInfo.isWhatsAppViable) {
      const url = buildWhatsAppOpenerUrl(pack.phone, pack.whatsappSequence.day1)
      if (url) window.open(url, '_blank')
    } else if (pack.email) {
      const mailto = buildMailtoHref(pack.email, pack.emailSequence.day1_subject, pack.emailSequence.day1_body)
      window.location.href = mailto
    } else {
      const tel = buildTelUrl(pack.phone)
      if (tel) window.location.href = tel
    }

    await onUpdateStatus(activeLead.id, 'Contacted')
    setCompletedCount((prev) => prev + 1)
    handleNext()
  }, [activeLead, channel, onUpdateStatus, handleNext])

  useEffect(() => {
    if (!isOpen) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') handleNext()
      else if (e.key === 'ArrowLeft') handlePrev()
    }
    document.addEventListener('keydown', handleKeyDown, true)
    return () => document.removeEventListener('keydown', handleKeyDown, true)
  }, [isOpen, onClose, handleNext, handlePrev])

  if (!isOpen) return null

  const progressPct = leads.length > 0 ? Math.round((currentIndex / leads.length) * 100) : 0
  const pack = activeLead ? getLeadOutreachPack(activeLead) : null
  const phoneInfo = activeLead ? classifyPhoneNumber(activeLead.phone) : null

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(key)
      setTimeout(() => setCopiedKey(null), 1800)
    } catch {}
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-5 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Outreach Sprint Runner"
    >
      <div className="relative w-full max-w-2xl bg-[#0B0B0D] border border-[#DAA640]/30 rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92dvh]">
        {/* Header */}
        <div className="px-4 sm:px-5 py-4 border-b border-white/10 bg-[#111115] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="p-2 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-400 shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white flex items-center gap-2 flex-wrap">
                Outreach Sprint Runner
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#DAA640]/15 text-[#DAA640] border border-[#DAA640]/30">
                  {leads.length > 0 ? `${currentIndex + 1} of ${leads.length}` : '0 Leads'}
                </span>
              </h2>
              <p className="text-[11px] font-mono text-zinc-400 truncate">
                Use ← / → to navigate · Email & WhatsApp Touch #1 Ready
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-white/5 h-1.5 overflow-hidden shrink-0">
          <div
            className="h-full bg-gradient-to-r from-amber-400 to-[#DAA640] transition-all duration-300"
            style={{ width: `${isFinished ? 100 : progressPct}%` }}
          />
        </div>

        {/* Body */}
        <div className="p-4 sm:p-6 flex-1 overflow-y-auto space-y-4">
          {isFinished ? (
            <div className="py-8 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto">
                <Trophy size={32} />
              </div>
              <div className="space-y-1">
                <h3 className="font-serif text-2xl font-bold text-white">Sprint Completed!</h3>
                <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                  You logged {completedCount} outreach touches in this sprint. All contacted prospects are now tracked for Day 3 / Day 5 / Day 7 follow-ups.
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-3 min-h-[44px] rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black font-bold text-xs cursor-pointer"
              >
                Return to Ledger
              </button>
            </div>
          ) : activeLead && pack && phoneInfo ? (
            <div className="space-y-4">
              {pack.verificationStatus === 'disqualified_misclassified' && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/35 text-xs text-rose-200 flex items-start gap-2">
                  <AlertTriangle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Flagged Row (Skip Recommended):</strong> {pack.verificationNote}
                  </span>
                </div>
              )}

              {/* Prospect Info Card */}
              <div className="p-4 rounded-xl bg-[#141417] border border-white/10 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-sans font-bold text-base sm:text-lg text-white truncate">
                      {pack.businessName}
                    </h3>
                    <p className="text-xs text-[#DAA640] font-medium">
                      {pack.contactFullName} · {pack.businessType} · {pack.location}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white/10 text-zinc-200 border border-white/10 shrink-0">
                    Grade {pack.grade}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 font-mono pt-2 border-t border-white/5">
                  {pack.email && (
                    <span className="flex items-center gap-1.5">
                      <Mail size={12} className="text-[#DAA640]" /> {pack.email}
                    </span>
                  )}
                  {pack.phone && (
                    <span className="flex items-center gap-1.5">
                      <Phone size={12} className={phoneInfo.isWhatsAppViable ? 'text-emerald-400' : 'text-sky-400'} />
                      {phoneInfo.displayNational}
                    </span>
                  )}
                  {pack.website && (
                    <a
                      href={pack.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-1 text-[#DAA640] hover:underline"
                    >
                      <Globe size={11} /> Site <ExternalLink size={10} />
                    </a>
                  )}
                </div>

                <div className="p-2.5 rounded-lg bg-black/40 border border-white/5 text-xs space-y-1">
                  <div className="flex items-center gap-1.5 text-[10px] font-mono uppercase text-[#DAA640] font-bold">
                    <ShieldCheck size={12} /> Verified Issue → Cost → Prototype Solution
                  </div>
                  <p className="text-zinc-200"><strong>Issue:</strong> {pack.observableProblem}</p>
                  <p className="text-zinc-300"><strong>Cost:</strong> {pack.commercialCost}</p>
                  <p className="text-emerald-300"><strong>Prototype:</strong> {pack.prototypeSolution}</p>
                </div>
              </div>

              {/* Channel Toggle */}
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#141417] border border-white/10">
                <button
                  type="button"
                  onClick={() => setChannel('email')}
                  className={`min-h-[42px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    channel === 'email' ? 'bg-[#DAA640] text-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Mail size={14} /> Email Touch #1
                </button>
                <button
                  type="button"
                  onClick={() => setChannel('whatsapp')}
                  className={`min-h-[42px] rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                    channel === 'whatsapp' ? 'bg-emerald-500 text-black' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <MessageSquare size={14} /> WhatsApp {phoneInfo.isWhatsAppViable ? '(Mobile ✓)' : '(Script)'}
                </button>
              </div>

              {/* Preview Box */}
              {channel === 'email' ? (
                <div className="p-3.5 rounded-xl bg-black/50 border border-white/10 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-white font-semibold truncate">
                      Subject: {pack.emailSequence.day1_subject}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('sprint-email', pack.emailSequence.day1_body)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 text-[11px] flex items-center gap-1 cursor-pointer shrink-0"
                    >
                      {copiedKey === 'sprint-email' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      Copy
                    </button>
                  </div>
                  <pre className="text-xs text-zinc-200 font-sans whitespace-pre-wrap leading-relaxed max-h-[210px] overflow-y-auto">
                    {pack.emailSequence.day1_body}
                  </pre>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-black/50 border border-emerald-500/25 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-emerald-300 font-mono text-[11px]">
                      {phoneInfo.isWhatsAppViable ? 'Direct UK Mobile WhatsApp' : 'Office Landline — Copy for WhatsApp/SMS if mobile found'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy('sprint-wa', pack.whatsappSequence.day1)}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-zinc-200 text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      {copiedKey === 'sprint-wa' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                      Copy
                    </button>
                  </div>
                  <pre className="text-xs text-zinc-200 font-sans whitespace-pre-wrap leading-relaxed">
                    {pack.whatsappSequence.day1}
                  </pre>
                </div>
              )}
            </div>
          ) : null}
        </div>

        {/* Footer Controls */}
        {!isFinished && activeLead && pack && phoneInfo && (
          <div className="px-4 sm:px-5 py-3.5 border-t border-white/10 bg-[#111115] flex items-center justify-between gap-2 shrink-0 pb-[max(14px,env(safe-area-inset-bottom))]">
            <button
              type="button"
              onClick={handlePrev}
              disabled={currentIndex === 0}
              className="min-h-[44px] px-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold flex items-center gap-1 disabled:opacity-30 cursor-pointer"
            >
              <ChevronLeft size={15} /> Prev
            </button>

            <button
              type="button"
              onClick={handleSendAndAdvance}
              className="flex-1 min-h-[44px] px-4 rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send size={14} />
              <span>
                {channel === 'whatsapp' && phoneInfo.isWhatsAppViable
                  ? 'Open WhatsApp & Mark Contacted'
                  : 'Open Mail App & Mark Contacted'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleNext}
              className="min-h-[44px] px-3.5 rounded-xl bg-white/5 hover:bg-white/10 text-zinc-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
            >
              Skip <ChevronRight size={15} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
