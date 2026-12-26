'use client'

/**
 * Pure Web Audio API Executive Sound Engine for Mercian Wealth Live View.
 * Zero external audio assets — synthesized cleanly on demand with graceful browser autoplay handling.
 */

let sharedCtx: AudioContext | null = null

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
  if (!AudioCtx) return null
  if (!sharedCtx) {
    sharedCtx = new AudioCtx()
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {})
  }
  return sharedCtx
}

export function unlockLiveViewAudio(): boolean {
  const ctx = getAudioContext()
  if (!ctx) return false
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {})
  }
  return true
}

/**
 * Luxury "Cha-Ching" harmonic bell chord for Paid Invoices & Won Retainers.
 */
export function playPaymentChime(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  const notes = [1046.5, 1318.5, 1567.98, 2093.0] // C6, E6, G6, C7
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = idx === 3 ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(freq, now + idx * 0.055)
    gain.gain.setValueAtTime(0.0001, now + idx * 0.055)
    gain.gain.exponentialRampToValueAtTime(idx === 3 ? 0.14 : 0.1, now + idx * 0.055 + 0.015)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.85)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + idx * 0.055)
    osc.stop(now + idx * 0.055 + 0.9)
  })
}

/**
 * Executive ascending triad for New Website Leads & Booked Calls.
 */
export function playLeadTriad(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  const notes = [587.33, 739.99, 880.0] // D5, F#5, A5
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(freq, now + idx * 0.075)
    gain.gain.setValueAtTime(0.0001, now + idx * 0.075)
    gain.gain.exponentialRampToValueAtTime(0.11, now + idx * 0.075 + 0.018)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.45)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now + idx * 0.075)
    osc.stop(now + idx * 0.075 + 0.5)
  })
}

/**
 * Crisp glass tap for Prospect Reply Detected.
 */
export function playReplyPing(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(1174.66, now) // D6
  osc.frequency.exponentialRampToValueAtTime(1396.91, now + 0.08)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.1, now + 0.012)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.38)
}

/**
 * Subtle ambient click for background n8n 6x19 audits.
 */
export function playAuditTick(): void {
  const ctx = getAudioContext()
  if (!ctx) return
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'triangle'
  osc.frequency.setValueAtTime(660, now)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.035, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12)
  osc.connect(gain)
  gain.connect(ctx.destination)
  osc.start(now)
  osc.stop(now + 0.14)
}
