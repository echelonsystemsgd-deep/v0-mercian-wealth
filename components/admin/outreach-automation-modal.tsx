'use client'

import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  X,
  Zap,
  ShieldCheck,
  Mail,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  Play,
  Square,
  Clock,
  Send,
  Inbox,
  Lock,
  Pause,
} from 'lucide-react'
import type { OutreachQueuePreview } from '@/lib/outreach-dispatcher'

interface OutreachAutomationModalProps {
  isOpen: boolean
  onClose: () => void
  onLeadsUpdated: () => void
  onDripStateChange?: (state: { running: boolean; sent: number; countdown: number; stop: () => void }) => void
}

export function OutreachAutomationModal({
  isOpen,
  onClose,
  onLeadsUpdated,
  onDripStateChange,
}: OutreachAutomationModalProps) {
  const [data, setData] = useState<OutreachQueuePreview | null>(null)
  const [loading, setLoading] = useState(false)
  const [busyAction, setBusyAction] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'queue' | 'receipts' | 'settings'>('queue')
  const [banner, setBanner] = useState<{ type: 'success' | 'error' | 'info'; message: string } | null>(null)

  // Live in-browser safe drip runner (1 email every N minutes with live countdown & instant Stop)
  const [isDripRunning, setIsDripRunning] = useState(false)
  const [dripCountdown, setDripCountdown] = useState<number>(0)
  const [dripSentSession, setDripSentSession] = useState<number>(0)
  const dripRunningRef = useRef(false)

  // Editable settings form
  const [day1Cap, setDay1Cap] = useState(10)
  const [totalCap, setTotalCap] = useState(25)
  const [startHour, setStartHour] = useState(8)
  const [endHour, setEndHour] = useState(13)
  const [spacingMins, setSpacingMins] = useState(4)
  const [sendNewDay1, setSendNewDay1] = useState(true)
  const [sendFollowups, setSendFollowups] = useState(true)
  const [weekdaysOnly, setWeekdaysOnly] = useState(true)

  const syncFormFromPreview = (preview: OutreachQueuePreview) => {
    setDay1Cap(preview.settings.daily_day1_cap)
    setTotalCap(preview.settings.daily_total_cap)
    setStartHour(preview.settings.window_start_hour)
    setEndHour(preview.settings.window_end_hour)
    setSpacingMins(preview.settings.min_spacing_minutes)
    setSendNewDay1(preview.settings.send_new_day1)
    setSendFollowups(preview.settings.send_followups)
    setWeekdaysOnly(preview.settings.weekdays_only)
  }

  const fetchState = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/admin/outreach/automation', {
        cache: 'no-store',
        credentials: 'same-origin',
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || `Failed (${res.status})`)
      setData(json)
      syncFormFromPreview(json)
    } catch (err: any) {
      setBanner({ type: 'error', message: err?.message || 'Failed to load autopilot state.' })
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isOpen) return
    fetchState()
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prevOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [isOpen, onClose, fetchState])

  useEffect(() => {
    return () => {
      dripRunningRef.current = false
    }
  }, [])

  const handleStopLiveDrip = useCallback(() => {
    dripRunningRef.current = false
    setIsDripRunning(false)
    setDripCountdown(0)
    setBanner({ type: 'info', message: 'Live browser drip stopped immediately.' })
  }, [])

  useEffect(() => {
    onDripStateChange?.({
      running: isDripRunning,
      sent: dripSentSession,
      countdown: dripCountdown,
      stop: handleStopLiveDrip,
    })
  }, [isDripRunning, dripSentSession, dripCountdown, handleStopLiveDrip, onDripStateChange])

  if (!isOpen) return null

  const handleToggleMasterSwitch = async () => {
    if (!data) return
    const nextEnabled = !data.settings.is_enabled
    setBusyAction('toggle')
    setBanner(null)
    try {
      const res = await fetch('/api/admin/outreach/automation', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ is_enabled: nextEnabled }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Failed to toggle switch')
      setData(json)
      syncFormFromPreview(json)
      window.dispatchEvent(new CustomEvent('mercian-autopilot-changed'))
      setBanner({
        type: nextEnabled ? 'success' : 'info',
        message: nextEnabled
          ? 'Email Autopilot is now ON. Safe 1-by-1 drip active inside your UK send window.'
          : 'Email Autopilot PAUSED. Master Kill Switch is OFF — zero automated emails will send.',
      })
    } catch (err: any) {
      setBanner({ type: 'error', message: err?.message || 'Toggle failed.' })
    } finally {
      setBusyAction(null)
    }
  }

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setBusyAction('save_settings')
    setBanner(null)
    try {
      const res = await fetch('/api/admin/outreach/automation', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({
          daily_day1_cap: day1Cap,
          daily_total_cap: totalCap,
          window_start_hour: startHour,
          window_end_hour: endHour,
          min_spacing_minutes: spacingMins,
          send_new_day1: sendNewDay1,
          send_followups: sendFollowups,
          weekdays_only: weekdaysOnly,
        }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Save failed')
      setData(json)
      syncFormFromPreview(json)
      window.dispatchEvent(new CustomEvent('mercian-autopilot-changed'))
      setBanner({ type: 'success', message: 'Autopilot caps, UK window & spacing saved.' })
    } catch (err: any) {
      setBanner({ type: 'error', message: err?.message || 'Save failed.' })
    } finally {
      setBusyAction(null)
    }
  }

  const handleTestGmail = async () => {
    setBusyAction('test_gmail')
    setBanner(null)
    try {
      const res = await fetch('/api/admin/outreach/automation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'test_gmail' }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        setBanner({ type: 'error', message: json.error || 'Gmail connection check failed.' })
      } else {
        setBanner({
          type: 'success',
          message: `Gmail SMTP + IMAP verified live for ${json.user}! Same-thread sending & inbox reply detection are ready.`,
        })
      }
    } catch (err: any) {
      setBanner({ type: 'error', message: err?.message || 'Connection test failed.' })
    } finally {
      setBusyAction(null)
    }
  }

  const handleCheckReplies = async () => {
    setBusyAction('check_replies')
    setBanner(null)
    try {
      const res = await fetch('/api/admin/outreach/automation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'check_replies' }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok || !json.ok) {
        setBanner({ type: 'error', message: json.error || 'Reply scan failed.' })
      } else {
        if (json.preview) setData(json.preview)
        const rCount = json.repliesFound?.length || 0
        const bCount = json.bouncesFound?.length || 0
        if (rCount > 0 || bCount > 0) onLeadsUpdated()
        setBanner({
          type: rCount > 0 ? 'success' : 'info',
          message: `Scanned ${json.checked} contacted leads in Gmail Inbox: ${rCount} repl${rCount === 1 ? 'y' : 'ies'} auto-paused, ${bCount} bounce${bCount === 1 ? '' : 's'} stopped.`,
        })
      }
    } catch (err: any) {
      setBanner({ type: 'error', message: err?.message || 'Reply check failed.' })
    } finally {
      setBusyAction(null)
    }
  }

  const handleSendOneNow = async (): Promise<{ sent: boolean; stopDrip: boolean; message: string }> => {
    setBusyAction('send_next')
    try {
      const res = await fetch('/api/admin/outreach/automation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify({ action: 'send_next', enforceWindow: false, enforceSpacing: false }),
      })
      const json = await res.json().catch(() => ({}))
      if (json.preview) setData(json.preview)
      if (!res.ok || !json.ok) {
        const msg = json.error || json.message || 'Send failed'
        setBanner({ type: 'error', message: msg })
        return { sent: false, stopDrip: true, message: msg }
      }
      const msg = json.message || 'Action completed'
      setBanner({ type: json.action === 'sent' ? 'success' : 'info', message: msg })
      if (json.action === 'sent' || json.action === 'skipped_duplicate' || json.action === 'skipped_replied') {
        onLeadsUpdated()
        window.dispatchEvent(new CustomEvent('mercian-autopilot-changed'))
      }
      const stopDrip = json.action === 'queue_empty' || json.action === 'unconfigured'
      return { sent: json.action === 'sent', stopDrip, message: msg }
    } catch (err: any) {
      const msg = err?.message || 'Send failed'
      setBanner({ type: 'error', message: msg })
      return { sent: false, stopDrip: true, message: msg }
    } finally {
      setBusyAction(null)
    }
  }

  const handleStartLiveDrip = async () => {
    if (dripRunningRef.current) return
    dripRunningRef.current = true
    setIsDripRunning(true)
    setDripSentSession(0)

    while (dripRunningRef.current) {
      const res = await handleSendOneNow()
      if (res.sent) {
        setDripSentSession((c) => c + 1)
      }
      if (res.stopDrip || !dripRunningRef.current) {
        break
      }
      // Safe human spacing between sends (e.g. 4 mins = 240s + 0-25s jitter)
      const waitSeconds = Math.max(60, (spacingMins || 4) * 60) + Math.floor(Math.random() * 25)
      for (let s = waitSeconds; s > 0; s--) {
        if (!dripRunningRef.current) break
        setDripCountdown(s)
        await new Promise((r) => setTimeout(r, 1000))
      }
      setDripCountdown(0)
    }

    dripRunningRef.current = false
    setIsDripRunning(false)
    setDripCountdown(0)
  }

  const isEnabled = Boolean(data?.settings.is_enabled)
  const gmailConfigured = Boolean(data?.gmail.configured)

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/85 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-label="Email Autopilot Control Center"
    >
      <div className="relative w-full max-w-4xl bg-[#0B0B0D] border border-white/10 rounded-t-2xl sm:rounded-2xl shadow-2xl flex flex-col max-h-[92dvh] overflow-hidden">
        {/* Header */}
        <div className="px-4 sm:px-6 py-4 border-b border-white/10 bg-[#141417] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#DAA640]/15 border border-[#DAA640]/35 text-[#DAA640] flex items-center justify-center shrink-0">
              <Zap size={20} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-sm sm:text-lg font-serif font-bold text-white leading-tight">
                  Email Autopilot
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                    isEnabled
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                  }`}
                >
                  {isEnabled ? 'AUTOPILOT ON' : 'PAUSED (SAFE)'}
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400">
                Plain-text Gmail SMTP + IMAP reply &amp; duplicate guard · {data?.ukNowLabel || 'Loading…'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="min-h-[44px] min-w-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close Email Autopilot"
          >
            <X size={18} />
          </button>
        </div>

        {/* Top Kill Switch & Connection Bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-[#0F0F12] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleToggleMasterSwitch}
              disabled={busyAction !== null || !data}
              className={`px-3.5 py-2 min-h-[40px] rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer disabled:opacity-40 ${
                isEnabled
                  ? 'bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/40 text-rose-200'
                  : 'bg-emerald-500 hover:bg-emerald-400 text-black'
              }`}
            >
              {isEnabled ? <Pause size={13} /> : <Play size={13} />}
              <span>{isEnabled ? 'Pause Autopilot (Kill Switch)' : 'Turn Autopilot ON'}</span>
            </button>

            <button
              type="button"
              onClick={handleTestGmail}
              disabled={busyAction !== null}
              className="px-3 py-2 min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Mail size={13} className="text-sky-400" />
              <span>{busyAction === 'test_gmail' ? 'Testing…' : 'Test Gmail'}</span>
            </button>

            <button
              type="button"
              onClick={handleCheckReplies}
              disabled={busyAction !== null}
              className="px-3 py-2 min-h-[40px] rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-semibold text-zinc-200 flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
            >
              <Inbox size={13} className="text-amber-400" />
              <span>{busyAction === 'check_replies' ? 'Scanning Inbox…' : 'Scan Replies'}</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-lg text-[11px] font-mono border ${
                gmailConfigured
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-amber-500/10 border-amber-500/30 text-amber-300'
              }`}
            >
              {gmailConfigured
                ? `Gmail Ready (${data?.gmail.user})`
                : 'Needs GMAIL_APP_PASSWORD in Vercel'}
            </span>
            <button
              type="button"
              onClick={fetchState}
              disabled={loading}
              className="p-2 min-h-[38px] min-w-[38px] rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 text-zinc-300 cursor-pointer flex items-center justify-center"
              title="Refresh preview"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {banner && (
            <div
              className={`p-3.5 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                banner.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-200'
                  : banner.type === 'error'
                  ? 'bg-rose-500/10 border-rose-500/30 text-rose-200'
                  : 'bg-sky-500/10 border-sky-500/30 text-sky-200'
              }`}
            >
              {banner.type === 'error' ? (
                <AlertTriangle size={15} className="shrink-0 text-rose-400" />
              ) : (
                <CheckCircle2 size={15} className="shrink-0 text-emerald-400" />
              )}
              <span>{banner.message}</span>
            </div>
          )}

          {/* 7-Layer Anti-Duplicate Protection Proof Strip */}
          {data && (
            <div className="p-3.5 rounded-xl bg-emerald-500/[0.06] border border-emerald-500/25 space-y-2">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                  <ShieldCheck size={15} />
                  <span>Zero Double-Send Protection Active (Postgres UNIQUE Receipts + Live Gmail Sent Guard)</span>
                </div>
                <span className="text-[11px] font-mono text-zinc-400">
                  Today: <strong className="text-white">{data.todayDay1Sent}/{data.settings.daily_day1_cap}</strong> Day-1 ·{' '}
                  <strong className="text-white">{data.todayTotalSent}/{data.settings.daily_total_cap}</strong> Total
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
                <div className="p-2 rounded-lg bg-black/40 border border-white/10">
                  <div className="text-zinc-400 flex items-center gap-1"><Lock size={10} className="text-emerald-400" /> Day-1 Locked</div>
                  <div className="text-sm font-bold text-white">{data.protectedCounts.lockedDay1Receipts}</div>
                </div>
                <div className="p-2 rounded-lg bg-black/40 border border-white/10">
                  <div className="text-zinc-400 flex items-center gap-1"><Lock size={10} className="text-sky-400" /> Follow-Ups Locked</div>
                  <div className="text-sm font-bold text-white">{data.protectedCounts.lockedFollowUpReceipts}</div>
                </div>
                <div className="p-2 rounded-lg bg-black/40 border border-white/10">
                  <div className="text-zinc-400">Hold / Replied Paused</div>
                  <div className="text-sm font-bold text-amber-300">
                    {data.protectedCounts.holdBlocked} Hold · {data.protectedCounts.repliedPaused} Replied
                  </div>
                </div>
                <div className="p-2 rounded-lg bg-black/40 border border-white/10">
                  <div className="text-zinc-400">Cooling / Wk-2 Calls</div>
                  <div className="text-sm font-bold text-zinc-200">
                    {data.protectedCounts.coolingCount} Cooling · {data.protectedCounts.week2ColdCalls} Calls
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tabs */}
          <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/10 w-fit">
            {[
              { id: 'queue' as const, label: `Dry-Run Queue (${(data?.followUpQueue.length || 0) + (data?.day1Queue.length || 0)})` },
              { id: 'receipts' as const, label: `Send Receipts (${data?.recentReceipts.length || 0})` },
              { id: 'settings' as const, label: 'Caps & UK Window' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-all ${
                  activeTab === t.id ? 'bg-[#DAA640] text-black' : 'text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* TAB 1: DRY-RUN QUEUE PREVIEW */}
          {activeTab === 'queue' && data && (
            <div className="space-y-4">
              {/* Live Drip Control Box */}
              <div className="p-3.5 rounded-xl bg-[#141417] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-0.5">
                  <div className="text-xs font-bold text-white flex items-center gap-2">
                    <Send size={13} className="text-[#DAA640]" />
                    <span>
                      {isDripRunning
                        ? `Live Drip Running (${dripSentSession} sent this session${dripCountdown > 0 ? ` · next in ${Math.floor(dripCountdown / 60)}m ${dripCountdown % 60}s` : ' · sending…'})`
                        : data.nextCandidate
                        ? `Next Up: ${data.nextCandidate.stepLabel} -> ${data.nextCandidate.businessName}`
                        : 'Queue clear right now (all due sends finished or quota reached)'}
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Every send checks Postgres UNIQUE receipts + Gmail Sent folder + Gmail Inbox replies before sending.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0 flex-wrap">
                  {!isDripRunning ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleSendOneNow()}
                        disabled={busyAction !== null || !data.nextCandidate || !gmailConfigured}
                        className="px-3.5 py-2 min-h-[40px] rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                      >
                        <Send size={12} />
                        <span>{busyAction === 'send_next' ? 'Sending 1…' : 'Send Next 1 Now'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleStartLiveDrip}
                        disabled={busyAction !== null || !data.nextCandidate || !gmailConfigured}
                        className="px-3.5 py-2 min-h-[40px] rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
                      >
                        <Play size={12} />
                        <span>Start Safe Drip (1/{spacingMins}m)</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={handleStopLiveDrip}
                      className="px-4 py-2 min-h-[40px] rounded-xl bg-rose-500 hover:bg-rose-400 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Square size={12} />
                      <span>Stop Live Drip</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Priority 1: Due Follow-Ups */}
              <div className="space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-amber-300 font-bold">
                  Priority 1 · Due Follow-Ups (Same-Thread Re:) — {data.followUpQueue.length} Ready
                </div>
                {data.followUpQueue.length === 0 ? (
                  <p className="text-xs text-zinc-500 p-3 rounded-xl bg-[#141417] border border-white/5">
                    Zero due follow-ups right now — all contacted leads are cooling down safely until their 44h window opens.
                  </p>
                ) : (
                  <div className="rounded-xl border border-white/10 overflow-hidden bg-[#141417] divide-y divide-white/5">
                    {data.followUpQueue.map((c) => (
                      <div key={`${c.leadId}-${c.stepKey}`} className="p-3 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">
                            {c.businessName} <span className="text-zinc-400 font-normal">({c.contactName})</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 truncate">
                            {c.email} · {c.subject}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-400/20 text-amber-300 border border-amber-400/35 shrink-0">
                          {c.stepLabel}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Priority 2: Fresh Grade A/B Day-1 Queue */}
              <div className="space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-emerald-300 font-bold">
                  Priority 2 · Fresh Verified Day-1 Queue (Never Previously Contacted) — {data.day1Queue.length} Eligible (Cap {data.remainingDay1Quota} left today)
                </div>
                {data.day1Queue.length === 0 ? (
                  <p className="text-xs text-zinc-500 p-3 rounded-xl bg-[#141417] border border-white/5">
                    No uncontacted Grade A/B leads remaining in queue.
                  </p>
                ) : (
                  <div className="rounded-xl border border-white/10 overflow-hidden bg-[#141417] divide-y divide-white/5 max-h-[260px] overflow-y-auto">
                    {data.day1Queue.map((c, idx) => (
                      <div key={c.leadId} className="p-3 flex items-center justify-between gap-3 text-xs">
                        <div className="min-w-0">
                          <div className="font-semibold text-white truncate">
                            {idx + 1}. {c.businessName} <span className="text-zinc-400 font-normal">({c.contactName})</span>
                          </div>
                          <div className="text-[11px] text-zinc-400 truncate">
                            {c.email} · {c.subject}
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                          Grade {c.grade} · Day 1
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: SEND RECEIPTS LEDGER */}
          {activeTab === 'receipts' && data && (
            <div className="rounded-xl border border-white/10 overflow-hidden bg-[#141417]">
              {/* Mobile card stack (0 horizontal scroll at 390px) */}
              <div className="sm:hidden max-h-[340px] overflow-y-auto divide-y divide-white/5">
                {data.recentReceipts.map((r: any) => (
                  <div key={r.id} className="p-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-white font-medium truncate">{r.recipient_email}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border shrink-0 ${
                          r.status === 'sent'
                            ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                            : r.status === 'skipped_replied'
                            ? 'bg-amber-400/20 text-amber-300 border-amber-400/35'
                            : r.status === 'failed'
                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                            : 'bg-white/10 text-zinc-300 border-white/15'
                        }`}
                      >
                        {r.status}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 truncate">{r.subject || r.error_message || '—'}</div>
                    <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                      <span className="uppercase">{r.step_key} (Cycle {r.cycle})</span>
                      <span>
                        {new Date(r.sent_at || r.claimed_at).toLocaleString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              {/* Desktop table */}
              <div className="hidden sm:block max-h-[340px] overflow-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead className="sticky top-0 bg-[#1B1B20] border-b border-white/10 text-[10px] font-mono uppercase text-zinc-400">
                    <tr>
                      <th className="p-2.5">Recipient</th>
                      <th className="p-2.5">Step</th>
                      <th className="p-2.5">Status</th>
                      <th className="p-2.5">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.recentReceipts.map((r: any) => (
                      <tr key={r.id} className="hover:bg-white/[0.02]">
                        <td className="p-2.5">
                          <div className="text-white font-medium truncate max-w-[240px]">{r.recipient_email}</div>
                          <div className="text-[10px] text-zinc-500 truncate max-w-[240px]">{r.subject || r.error_message || '—'}</div>
                        </td>
                        <td className="p-2.5 font-mono uppercase text-[11px] text-zinc-300">
                          {r.step_key} (C{r.cycle})
                        </td>
                        <td className="p-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                              r.status === 'sent'
                                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                                : r.status === 'skipped_replied'
                                ? 'bg-amber-400/20 text-amber-300 border-amber-400/35'
                                : r.status === 'failed'
                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                : 'bg-white/10 text-zinc-300 border-white/15'
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="p-2.5 font-mono text-[11px] text-zinc-400 whitespace-nowrap">
                          {new Date(r.sent_at || r.claimed_at).toLocaleString('en-GB', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CAPS & UK WINDOW SETTINGS */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="p-4 rounded-xl bg-[#141417] border border-white/10 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400 font-semibold">Max New Day-1 Emails / Day</span>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={day1Cap}
                    onChange={(e) => setDay1Cap(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-base sm:text-sm text-white"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400 font-semibold">Max Total Emails / Day (Day 1 + Follow-Ups)</span>
                  <input
                    type="number"
                    min={1}
                    max={40}
                    value={totalCap}
                    onChange={(e) => setTotalCap(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-base sm:text-sm text-white"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400 font-semibold">UK Send Window Start Hour (0–23)</span>
                  <input
                    type="number"
                    min={0}
                    max={23}
                    value={startHour}
                    onChange={(e) => setStartHour(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-base sm:text-sm text-white"
                  />
                </label>
                <label className="space-y-1 text-xs">
                  <span className="text-zinc-400 font-semibold">UK Send Window End Hour (1–24)</span>
                  <input
                    type="number"
                    min={1}
                    max={24}
                    value={endHour}
                    onChange={(e) => setEndHour(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-base sm:text-sm text-white"
                  />
                </label>
                <label className="space-y-1 text-xs sm:col-span-2">
                  <span className="text-zinc-400 font-semibold">Minimum Human Spacing Between Sends (minutes)</span>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={spacingMins}
                    onChange={(e) => setSpacingMins(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl bg-black/50 border border-white/10 text-base sm:text-sm text-white"
                  />
                </label>
              </div>

              <div className="flex flex-wrap gap-4 text-xs text-zinc-200">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sendNewDay1} onChange={(e) => setSendNewDay1(e.target.checked)} className="accent-[#DAA640] w-4 h-4" />
                  <span>Auto-send fresh Day-1 leads</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={sendFollowups} onChange={(e) => setSendFollowups(e.target.checked)} className="accent-[#DAA640] w-4 h-4" />
                  <span>Auto-send due Day 3 / Day 5 / Day 7 follow-ups</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={weekdaysOnly} onChange={(e) => setWeekdaysOnly(e.target.checked)} className="accent-[#DAA640] w-4 h-4" />
                  <span>Mon–Fri UK business days only</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={busyAction === 'save_settings'}
                className="px-4 py-2.5 min-h-[44px] rounded-xl bg-[#DAA640] hover:bg-[#F5D90A] text-black font-bold text-xs cursor-pointer disabled:opacity-50"
              >
                {busyAction === 'save_settings' ? 'Saving…' : 'Save Autopilot Rules'}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-6 py-3.5 border-t border-white/10 bg-[#141417] flex items-center justify-between gap-3 shrink-0 pb-[max(14px,env(safe-area-inset-bottom))]">
          <div className="text-[11px] font-mono text-zinc-400 flex items-center gap-1.5 truncate">
            <Clock size={12} className="text-amber-400 shrink-0" />
            <span className="truncate">
              {data?.settings.last_run_summary || 'Ready — starts PAUSED until you enable or click Send Next 1.'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 min-h-[40px] rounded-xl border border-white/10 hover:bg-white/5 text-xs font-semibold text-zinc-300 cursor-pointer shrink-0"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
