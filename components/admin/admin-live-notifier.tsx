'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Bell, X } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  playAuditTick,
  playLeadTriad,
  playPaymentChime,
  playReplyPing,
  unlockLiveViewAudio,
} from '@/lib/live-view-audio'

interface LiveToast {
  id: string
  title: string
  description: string
  link: string
}

/**
 * Global Shopify-style Live Notification Listener mounted in app/(admin)/layout.tsx.
 * Listens via Supabase Realtime to public.user_notifications across EVERY /admin/* page
 * (on both mobile and laptop) so n8n audits, replies, errors, scorecards, website leads,
 * and sales ping instantly with a sleek toast, Web Audio chime, and optional OS alert.
 */
export function AdminLiveNotifier({ userId }: { userId: string }) {
  const [toast, setToast] = useState<LiveToast | null>(null)

  useEffect(() => {
    const unlockOnce = () => {
      try {
        if (localStorage.getItem('mw_live_sound') !== 'false') {
          unlockLiveViewAudio()
        }
      } catch {}
    }
    window.addEventListener('pointerdown', unlockOnce, { once: true })
    window.addEventListener('touchend', unlockOnce, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlockOnce)
      window.removeEventListener('touchend', unlockOnce)
    }
  }, [])

  useEffect(() => {
    if (!userId) return
    const supabase = createClient()
    const seenIds = new Set<string>()
    let initialized = false

    const triggerToast = (row: any) => {
      const id = String(row.id || Date.now())
      if (seenIds.has(id)) return
      seenIds.add(id)

      const title = String(row.title || 'Mercian Wealth Update')
      const description = String(row.description || '')
      const link = String(row.link || '/admin/notifications')

      setToast({ id, title, description, link })
      setTimeout(() => {
        setToast((cur) => (cur?.id === id ? null : cur))
      }, 7000)

      try {
        const soundOn = localStorage.getItem('mw_live_sound') !== 'false'
        if (soundOn) {
          const lower = (title + ' ' + description).toLowerCase()
          if (/sale|paid|invoice|won|£/.test(lower)) playPaymentChime()
          else if (/lead|book|call|closer|reply/.test(lower)) playLeadTriad()
          else if (/error|fail/.test(lower)) playReplyPing()
          else playAuditTick()
        }
        const alertsOn = localStorage.getItem('mw_live_alerts') !== 'false'
        if (
          alertsOn &&
          typeof window !== 'undefined' &&
          'Notification' in window &&
          Notification.permission === 'granted'
        ) {
          new Notification(title, { body: description.slice(0, 140), icon: '/icon-192.png' })
        }
      } catch {}
    }

    // 1. Seed existing IDs via server-verified API (never blocked by RLS) & poll every 10s + on mobile tab focus
    const syncLatest = async () => {
      try {
        const res = await fetch('/api/admin/notifications/latest', { cache: 'no-store' })
        if (!res.ok) return
        const json = await res.json()
        const data = Array.isArray(json?.notifications) ? json.notifications : []
        if (!initialized) {
          data.forEach((r: any) => seenIds.add(String(r.id)))
          initialized = true
          return
        }
        for (const row of [...data].reverse()) {
          if (!seenIds.has(String(row.id))) triggerToast(row)
        }
      } catch {}
    }
    syncLatest()
    const pollId = setInterval(syncLatest, 10000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') syncLatest()
    }
    document.addEventListener('visibilitychange', onVisible)

    // 2. Instant Supabase Realtime push
    const channel = supabase
      .channel(`admin-global-notifs-${userId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'user_notifications',
          filter: `user_id=eq.${userId}`,
        },
        (payload: any) => {
          triggerToast(payload.new || {})
        }
      )
      .subscribe()

    return () => {
      clearInterval(pollId)
      document.removeEventListener('visibilitychange', onVisible)
      supabase.removeChannel(channel)
    }
  }, [userId])

  if (!toast) return null

  return (
    <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 left-4 sm:left-auto sm:w-[360px] z-[9998] rounded-2xl bg-[#0D111C]/95 backdrop-blur-xl border border-[#DAA640]/45 shadow-[0_18px_48px_rgba(0,0,0,0.75)] p-3.5 animate-in fade-in slide-in-from-bottom-3">
      <div className="flex items-start gap-3">
        <div className="w-8 h-8 rounded-lg bg-[#DAA640]/15 border border-[#DAA640]/40 flex items-center justify-center text-[#F5D68E] shrink-0">
          <Bell className="w-4 h-4" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold text-white truncate">{toast.title}</div>
          {toast.description && (
            <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2 leading-snug">
              {toast.description}
            </p>
          )}
          <Link
            href={toast.link}
            onClick={() => setToast(null)}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#F5D68E] hover:underline mt-1.5"
          >
            <span>Open in Dashboard</span>
            <ArrowUpRight className="w-3 h-3" />
          </Link>
        </div>
        <button
          type="button"
          onClick={() => setToast(null)}
          className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 shrink-0"
          aria-label="Dismiss notification"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}
