'use client'

/**
 * Mobile-Bulletproof Web Audio API Executive Sound Engine for Mercian Wealth Live View.
 * Properly unlocks iOS Safari & Android Chrome audio hardware via silent buffer priming
 * and awaits AudioContext.resume() before scheduling every chime note.
 */

let sharedCtx: AudioContext | null = null
let audioUnlocked = false

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AudioCtx = window.AudioContext || (window as any).webkitAudioContext
  if (!AudioCtx) return null
  if (!sharedCtx) {
    sharedCtx = new AudioCtx()
  }
  return sharedCtx
}

/**
 * Must be called inside a user gesture (click / touchend) on iOS & Android
 * to unlock the audio hardware permanently for the session.
 */
export function unlockLiveViewAudio(): boolean {
  const ctx = getAudioContext()
  if (!ctx) return false
  try {
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {})
    }
    if (!audioUnlocked) {
      // Prime iOS Safari / Android Chrome audio pipeline with a 1-sample silent buffer
      const buffer = ctx.createBuffer(1, 1, 22050)
      const source = ctx.createBufferSource()
      source.buffer = buffer
      source.connect(ctx.destination)
      source.start(0)
      audioUnlocked = true
    }
    return true
  } catch {
    return false
  }
}

function runWithAudio(fn: (ctx: AudioContext) => void): void {
  const ctx = getAudioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') {
    ctx
      .resume()
      .then(() => {
        try {
          fn(ctx)
        } catch {}
      })
      .catch(() => {})
  } else {
    try {
      fn(ctx)
    } catch {}
  }
}

/**
 * Luxury "Cha-Ching" harmonic bell chord for Paid Invoices, Won Deals & Test Pulse.
 */
export function playPaymentChime(): void {
  unlockLiveViewAudio()
  runWithAudio((ctx) => {
    const now = ctx.currentTime + 0.01
    const notes = [1046.5, 1318.5, 1567.98, 2093.0] // C6, E6, G6, C7
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = idx === 3 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.055)
      gain.gain.setValueAtTime(0.0001, now + idx * 0.055)
      gain.gain.exponentialRampToValueAtTime(idx === 3 ? 0.22 : 0.16, now + idx * 0.055 + 0.015)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.055 + 0.85)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.055)
      osc.stop(now + idx * 0.055 + 0.9)
    })
  })
}

/**
 * Executive ascending triad for New Website Leads & Booked Calls.
 */
export function playLeadTriad(): void {
  unlockLiveViewAudio()
  runWithAudio((ctx) => {
    const now = ctx.currentTime + 0.01
    const notes = [587.33, 739.99, 880.0] // D5, F#5, A5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + idx * 0.075)
      gain.gain.setValueAtTime(0.0001, now + idx * 0.075)
      gain.gain.exponentialRampToValueAtTime(0.18, now + idx * 0.075 + 0.018)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.075 + 0.45)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + idx * 0.075)
      osc.stop(now + idx * 0.075 + 0.5)
    })
  })
}

/**
 * Crisp glass tap for Prospect Reply Detected & Sound-On confirmation.
 */
export function playReplyPing(): void {
  unlockLiveViewAudio()
  runWithAudio((ctx) => {
    const now = ctx.currentTime + 0.01
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.setValueAtTime(1174.66, now)
    osc.frequency.exponentialRampToValueAtTime(1396.91, now + 0.08)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.18, now + 0.012)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.38)
  })
}

/**
 * Subtle ambient click for background n8n 6x19 audits.
 */
export function playAuditTick(): void {
  runWithAudio((ctx) => {
    const now = ctx.currentTime + 0.01
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'triangle'
    osc.frequency.setValueAtTime(660, now)
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(0.06, now + 0.008)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12)
    osc.connect(gain)
    gain.connect(ctx.destination)
    osc.start(now)
    osc.stop(now + 0.14)
  })
}
