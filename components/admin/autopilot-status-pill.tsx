'use client'

import React, { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'

interface AutopilotPillState {
  loaded: boolean
  enabled: boolean
  todayDay1: number
  day1Cap: number
  todayTotal: number
  totalCap: number
  dueFollowUps: number
  windowLabel: string
}

export function AutopilotStatusPill() {
  const [state, setState] = useState<AutopilotPillState>({
    loaded: false,
    enabled: false,
    todayDay1: 0,
    day1Cap: 10,
    todayTotal: 0,
    totalCap: 25,
    dueFollowUps: 0,
    windowLabel: '08:00–13:00 UK',
  })

  const refresh = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/outreach/automation', {
        cache: 'no-store',
        credentials: 'same-origin',
      })
      if (!res.ok) return
      const json = await res.json().catch(() => null)
      if (!json?.settings) return
      const s = json.settings
      setState({
        loaded: true,
        enabled: Boolean(s.is_enabled),
        todayDay1: Number(json.todayDay1Sent || 0),
        day1Cap: Number(s.daily_day1_cap || 10),
        todayTotal: Number(json.todayTotalSent || 0),
        totalCap: Number(s.daily_total_cap || 25),
        dueFollowUps: Array.isArray(json.followUpQueue) ? json.followUpQueue.length : 0,
        windowLabel: `${String(s.window_start_hour ?? 8).padStart(2, '0')}:00–${String(s.window_end_hour ?? 13).padStart(2, '0')} UK`,
      })
    } catch {
      // silent non-blocking telemetry
    }
  }, [])

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 60_000)
    const onChange = () => refresh()
    window.addEventListener('mercian-autopilot-changed', onChange)
    window.addEventListener('focus', onChange)
    return () => {
      clearInterval(interval)
      window.removeEventListener('mercian-autopilot-changed', onChange)
      window.removeEventListener('focus', onChange)
    }
  }, [refresh])

  if (!state.loaded) {
    return (
      <Link
        href="/admin/leads?autopilot=1"
        className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/5 border border-white/10 text-[11px] font-mono text-zinc-400 hover:text-white transition-colors"
      >
        <span className="w-2 h-2 rounded-full bg-zinc-500" />
        <span className="hidden sm:inline">Autopilot…</span>
      </Link>
    )
  }

  return (
    <Link
      href="/admin/leads?autopilot=1"
      title={
        state.enabled
          ? `Automated Emails ACTIVE (${state.todayDay1}/${state.day1Cap} Day-1 · ${state.todayTotal}/${state.totalCap} Total · ${state.dueFollowUps} Follow-Ups Due · Window ${state.windowLabel}) — Click to manage`
          : 'Automated Emails PAUSED — Click to manage'
      }
      className={`inline-flex items-center gap-2 px-2.5 sm:px-3 py-1.5 rounded-xl border text-[11px] font-mono font-bold transition-all ${
        state.enabled
          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 shadow-sm shadow-emerald-500/10'
          : 'bg-amber-500/10 border-amber-500/30 text-amber-300 hover:bg-amber-500/20'
      }`}
    >
      <span className="relative flex h-2 w-2 shrink-0">
        {state.enabled && (
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
        )}
        <span
          className={`relative inline-flex rounded-full h-2 w-2 ${
            state.enabled ? 'bg-emerald-400' : 'bg-amber-400'
          }`}
        />
      </span>
      <span className="hidden md:inline">
        {state.enabled
          ? state.dueFollowUps > 0
            ? `Auto-Emails ON · ${state.todayTotal}/${state.totalCap} · ${state.dueFollowUps} FU Due`
            : `Auto-Emails ON · ${state.todayTotal}/${state.totalCap} Sent`
          : 'Auto-Emails Paused'}
      </span>
      <span className="hidden sm:inline md:hidden">
        {state.enabled ? `ON ${state.todayTotal}/${state.totalCap}` : 'Paused'}
      </span>
    </Link>
  )
}
