'use client'

import { useEffect, useRef, useState } from 'react'
import { Bell, BellRing, Check, Loader2, Send, Share, Smartphone, X } from 'lucide-react'

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4)
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/')
  const rawData = window.atob(base64)
  const outputArray = new Uint8Array(rawData.length)
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i)
  }
  return outputArray
}

/**
 * 1-Tap PWA Web Push button in the Admin top bar.
 * Enables true iOS (Add to Home Screen) & Android/Desktop lock-screen push notifications.
 */
export function PushSubscribeButton() {
  const [status, setStatus] = useState<'loading' | 'unsupported' | 'ios-needs-pwa' | 'off' | 'on'>('loading')
  const [busy, setBusy] = useState(false)
  const [testing, setTesting] = useState(false)
  const [popoverOpen, setPopoverOpen] = useState(false)
  const [feedback, setFeedback] = useState<string | null>(null)
  const wrapperRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const onOutsideClick = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setPopoverOpen(false)
      }
    }
    document.addEventListener('mousedown', onOutsideClick)
    return () => document.removeEventListener('mousedown', onOutsideClick)
  }, [])

  useEffect(() => {
    let active = true
    const init = async () => {
      if (typeof window === 'undefined') return
      const ua = navigator.userAgent || ''
      const isIOS = /iPhone|iPad|iPod/i.test(ua)
      const isStandalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        (navigator as any).standalone === true

      if (isIOS && !isStandalone) {
        if (active) setStatus('ios-needs-pwa')
        return
      }

      if (!('serviceWorker' in navigator) || !('PushManager' in window) || !('Notification' in window)) {
        if (active) setStatus('unsupported')
        return
      }

      try {
        const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' })
        const existingSub = await reg.pushManager.getSubscription()
        if (existingSub && Notification.permission === 'granted') {
          // Silently ensure server DB has this device's subscription
          const json = existingSub.toJSON()
          fetch('/api/admin/push/subscribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(json),
          }).catch(() => {})
          if (active) setStatus('on')
        } else {
          if (active) setStatus('off')
        }
      } catch {
        if (active) setStatus('off')
      }
    }
    init()
    return () => {
      active = false
    }
  }, [])

  const handleEnablePush = async () => {
    if (status === 'ios-needs-pwa') {
      setPopoverOpen(true)
      return
    }
    if (status === 'on') {
      setPopoverOpen((prev) => !prev)
      return
    }

    setBusy(true)
    setFeedback(null)
    try {
      const perm = await Notification.requestPermission()
      if (perm !== 'granted') {
        setFeedback('Notification permission was blocked in browser settings.')
        setPopoverOpen(true)
        setBusy(false)
        return
      }

      const keyRes = await fetch('/api/admin/push/subscribe', { cache: 'no-store' })
      const keyJson = await keyRes.json()
      if (!keyRes.ok || !keyJson?.publicKey) {
        throw new Error(keyJson?.error || 'Could not fetch push key')
      }

      const reg = await navigator.serviceWorker.register('/sw.js', { scope: '/' })
      await navigator.serviceWorker.ready

      let sub = await reg.pushManager.getSubscription()
      if (!sub) {
        const appServerKey = urlBase64ToUint8Array(keyJson.publicKey)
        sub = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: appServerKey.buffer as ArrayBuffer,
        })
      }

      const saveRes = await fetch('/api/admin/push/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(sub.toJSON()),
      })

      if (!saveRes.ok) {
        const err = await saveRes.json().catch(() => ({}))
        throw new Error(err?.error || 'Failed to save push subscription')
      }

      setStatus('on')
      setFeedback('Lock-screen push enabled on this device.')
      setPopoverOpen(true)
    } catch (err: any) {
      setFeedback(err?.message || 'Could not enable push on this device.')
      setPopoverOpen(true)
    } finally {
      setBusy(false)
    }
  }

  const handleSendTest = async () => {
    setTesting(true)
    setFeedback(null)
    try {
      const res = await fetch('/api/admin/push/test', { method: 'POST' })
      const json = await res.json()
      if (res.ok && json?.ok) {
        const sent = Number(json?.push?.sent || 0)
        setFeedback(
          sent > 0
            ? `Test ping sent to ${sent} device${sent === 1 ? '' : 's'}!`
            : 'In-app ping sent (tap Enable Push on your phone to receive lock-screen pings).'
        )
      } else {
        setFeedback(json?.error || 'Test ping failed.')
      }
    } catch {
      setFeedback('Network error sending test ping.')
    } finally {
      setTesting(false)
    }
  }

  if (status === 'loading' || status === 'unsupported') return null

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={handleEnablePush}
        disabled={busy}
        title={
          status === 'on'
            ? 'Lock-screen Push Notifications Active'
            : status === 'ios-needs-pwa'
            ? 'Install to Home Screen for iPhone Lock-Screen Push'
            : 'Enable Lock-Screen Push Notifications'
        }
        className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold transition-all ${
          status === 'on'
            ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
            : 'border-[#DAA640]/40 bg-[#DAA640]/10 text-[#F5D68E] hover:bg-[#DAA640]/20'
        }`}
      >
        {busy ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : status === 'on' ? (
          <BellRing className="w-3.5 h-3.5 text-emerald-400" />
        ) : status === 'ios-needs-pwa' ? (
          <Smartphone className="w-3.5 h-3.5 text-[#F5D68E]" />
        ) : (
          <Bell className="w-3.5 h-3.5 text-[#F5D68E]" />
        )}
        <span className="hidden sm:inline">
          {status === 'on' ? 'Push On' : status === 'ios-needs-pwa' ? 'Phone Push' : 'Enable Push'}
        </span>
      </button>

      {popoverOpen && (
        <div className="absolute right-0 mt-2 w-[300px] rounded-2xl border border-[#DAA640]/35 bg-[#0D111C]/95 backdrop-blur-xl p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85)] z-50">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-[#DAA640]/15 border border-[#DAA640]/35 flex items-center justify-center text-[#F5D68E]">
                <Smartphone className="w-3.5 h-3.5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white">
                  {status === 'ios-needs-pwa'
                    ? 'Enable iPhone Lock-Screen Push'
                    : status === 'on'
                    ? 'Device Push Active'
                    : 'Enable Push Alerts'}
                </div>
                <div className="text-[10px] text-zinc-400">
                  Shopify-style 24/7 alerts
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPopoverOpen(false)}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              aria-label="Close"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {status === 'ios-needs-pwa' ? (
            <div className="mt-3 space-y-2 text-[11px] text-zinc-300 leading-relaxed">
              <p className="text-zinc-400">
                Apple iOS requires adding Mercian Wealth to your Home Screen for lock-screen push alerts:
              </p>
              <ol className="space-y-1.5 list-decimal list-inside text-zinc-200">
                <li>
                  Tap the Safari <span className="inline-flex items-center gap-0.5 font-semibold text-[#F5D68E]"><Share className="w-3 h-3 inline" /> Share</span> button at the bottom.
                </li>
                <li>
                  Tap <span className="font-semibold text-white">Add to Home Screen</span> → <span className="font-semibold text-white">Add</span>.
                </li>
                <li>
                  Open <span className="font-semibold text-[#F5D68E]">Mercian Wealth</span> from your Home Screen and tap <span className="font-semibold text-white">Enable Push</span>.
                </li>
              </ol>
            </div>
          ) : (
            <div className="mt-3 space-y-2.5">
              {status === 'on' && (
                <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3 py-2 text-[11px] text-emerald-300">
                  <Check className="w-3.5 h-3.5 shrink-0" />
                  <span>This device will receive lock-screen pings for audits, leads, replies &amp; sales.</span>
                </div>
              )}

              {feedback && (
                <p className="text-[11px] text-[#F5D68E] leading-snug">{feedback}</p>
              )}

              <button
                type="button"
                onClick={handleSendTest}
                disabled={testing}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#DAA640] hover:bg-[#E5B85C] text-[#050505] font-bold text-xs py-2 px-3 transition-colors disabled:opacity-50"
              >
                {testing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                <span>Send Test Lock-Screen Ping</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
