'use client'

import { useEffect, useRef } from 'react'

export interface GlobePin {
  id: string
  city: string
  country: string
  lat: number
  lng: number
  label: string
  valueText?: string
  tone: 'gold' | 'emerald' | 'zinc'
  pulse?: boolean
}

interface HalftoneGlobeProps {
  pins: GlobePin[]
  focusTarget?: { lat: number; lng: number; nonce: number } | null
}

/**
 * Lightweight continent land-mask heuristic (lat/lng bounding polygons)
 * so the 3D Fibonacci halftone dot sphere unmistakably displays UK, Europe,
 * North & South America, Africa, Asia, and Australia with zero external image fetches.
 */
function isLand(lat: number, lng: number): boolean {
  // United Kingdom & Ireland
  if (lat >= 50 && lat <= 59 && lng >= -10 && lng <= 2) return true
  // Western, Central & Southern Europe
  if (lat >= 36 && lat <= 60 && lng >= -9 && lng <= 30) return true
  if (lat >= 55 && lat <= 70 && lng >= 5 && lng <= 32) return true // Scandinavia
  // North America (USA, Canada, Mexico)
  if (lat >= 25 && lat <= 50 && lng >= -125 && lng <= -67) return true
  if (lat >= 50 && lat <= 68 && lng >= -140 && lng <= -60) return true
  if (lat >= 15 && lat <= 28 && lng >= -108 && lng <= -86) return true
  // Greenland
  if (lat >= 60 && lat <= 80 && lng >= -52 && lng <= -18) return true
  // South America
  if (lat >= -18 && lat <= 11 && lng >= -79 && lng <= -35) return true
  if (lat >= -52 && lat <= -18 && lng >= -74 && lng <= -48) return true
  // Africa
  if (lat >= 5 && lat <= 35 && lng >= -17 && lng <= 42) return true
  if (lat >= -34 && lat <= 5 && lng >= 10 && lng <= 41) return true
  // Middle East & Asia
  if (lat >= 14 && lat <= 42 && lng >= 35 && lng <= 60) return true
  if (lat >= 8 && lat <= 58 && lng >= 60 && lng <= 135) return true
  if (lat >= 50 && lat <= 70 && lng >= 30 && lng <= 165) return true
  if (lat >= 31 && lat <= 45 && lng >= 129 && lng <= 146) return true // Japan
  // Australia
  if (lat >= -38 && lat <= -12 && lng >= 114 && lng <= 153) return true
  return false
}

function latLngToXYZ(lat: number, lng: number) {
  const phi = ((90 - lat) * Math.PI) / 180
  const theta = ((lng + 180) * Math.PI) / 180
  return {
    x: -Math.sin(phi) * Math.cos(theta),
    y: Math.cos(phi),
    z: Math.sin(phi) * Math.sin(theta),
  }
}

export function HalftoneGlobe({ pins, focusTarget }: HalftoneGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const pinsRef = useRef<GlobePin[]>(pins)
  pinsRef.current = pins

  // Initial rotation aimed cleanly at the Atlantic (showing BOTH UK/Europe AND USA!)
  const rotRef = useRef({ yaw: -0.55, pitch: 0.42, targetYaw: null as number | null, targetPitch: null as number | null })
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 })

  useEffect(() => {
    if (!focusTarget) return
    // Smoothly pan globe toward the event's longitude & latitude
    const targetYaw = -((focusTarget.lng + 90) * Math.PI) / 180
    const targetPitch = Math.max(-0.55, Math.min(0.75, (focusTarget.lat * Math.PI) / 180 * 0.72))
    rotRef.current.targetYaw = targetYaw
    rotRef.current.targetPitch = targetPitch
  }, [focusTarget])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Precompute Fibonacci sphere halftone dots once (4,200 points = 60fps silky smooth)
    const N = 4200
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    const spherePoints: Array<{ x: number; y: number; z: number; land: boolean }> = []
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      const x = Math.cos(theta) * r
      const z = Math.sin(theta) * r
      const lat = (Math.asin(y) * 180) / Math.PI
      const lng = (Math.atan2(z, -x) * 180) / Math.PI - 180
      const normLng = ((lng + 540) % 360) - 180
      spherePoints.push({ x, y, z, land: isLand(lat, normLng) })
    }

    let animId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(280, rect.width)
      height = Math.max(280, rect.height)
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(width * dpr)
      canvas.height = Math.floor(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(container)

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY }
      rotRef.current.targetYaw = null
      rotRef.current.targetPitch = null
    }
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return
      const dx = e.clientX - dragRef.current.lastX
      const dy = e.clientY - dragRef.current.lastY
      dragRef.current.lastX = e.clientX
      dragRef.current.lastY = e.clientY
      rotRef.current.yaw += dx * 0.0055
      rotRef.current.pitch = Math.max(-0.75, Math.min(0.85, rotRef.current.pitch + dy * 0.0055))
    }
    const onPointerUp = () => {
      dragRef.current.active = false
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const render = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height)
      const cx = width / 2
      const cy = height / 2
      const radius = Math.min(width, height) * 0.41

      // Smooth ambient rotation or target easing
      if (!dragRef.current.active) {
        if (rotRef.current.targetYaw !== null && rotRef.current.targetPitch !== null) {
          rotRef.current.yaw += (rotRef.current.targetYaw - rotRef.current.yaw) * 0.045
          rotRef.current.pitch += (rotRef.current.targetPitch - rotRef.current.pitch) * 0.045
          if (Math.abs(rotRef.current.targetYaw - rotRef.current.yaw) < 0.01) {
            rotRef.current.targetYaw = null
            rotRef.current.targetPitch = null
          }
        } else {
          rotRef.current.yaw += 0.0018
        }
      }

      const cosY = Math.cos(rotRef.current.yaw)
      const sinY = Math.sin(rotRef.current.yaw)
      const cosP = Math.cos(rotRef.current.pitch)
      const sinP = Math.sin(rotRef.current.pitch)

      // 1. Atmospheric outer halo (Shopify Live View style, tailored to Obsidian + Champagne Gold/Ice)
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.72, cx, cy, radius * 1.24)
      halo.addColorStop(0, 'rgba(218, 166, 64, 0.06)')
      halo.addColorStop(0.55, 'rgba(56, 189, 248, 0.09)')
      halo.addColorStop(0.82, 'rgba(218, 166, 64, 0.05)')
      halo.addColorStop(1, 'rgba(5, 6, 10, 0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.24, 0, Math.PI * 2)
      ctx.fill()

      // 2. Dark obsidian globe sphere base
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.28,
        cy - radius * 0.28,
        radius * 0.1,
        cx,
        cy,
        radius
      )
      sphereGrad.addColorStop(0, '#141925')
      sphereGrad.addColorStop(0.65, '#0A0D14')
      sphereGrad.addColorStop(1, '#06070B')
      ctx.fillStyle = sphereGrad
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.fill()

      // Subtle rim ring
      ctx.strokeStyle = 'rgba(218, 166, 64, 0.22)'
      ctx.lineWidth = 1.2
      ctx.stroke()

      // 3. Project halftone dots
      for (let i = 0; i < spherePoints.length; i++) {
        const pt = spherePoints[i]
        const x1 = pt.x * cosY - pt.z * sinY
        const z1 = pt.x * sinY + pt.z * cosY
        const y2 = pt.y * cosP - z1 * sinP
        const z2 = pt.y * sinP + z1 * cosP
        if (z2 < -0.05) continue

        const depth = Math.max(0, (z2 + 0.05) / 1.05)
        const sx = cx + x1 * radius
        const sy = cy - y2 * radius

        if (pt.land) {
          const dotR = 1.15 + depth * 0.95
          ctx.fillStyle = `rgba(214, 224, 240, ${(0.18 + depth * 0.62).toFixed(2)})`
          ctx.beginPath()
          ctx.arc(sx, sy, dotR, 0, Math.PI * 2)
          ctx.fill()
        } else if (i % 3 === 0) {
          ctx.fillStyle = `rgba(100, 116, 139, ${(0.05 + depth * 0.1).toFixed(2)})`
          ctx.fillRect(sx, sy, 1, 1)
        }
      }

      // 4. Project live UK & USA floating pins
      const activePins = pinsRef.current.slice(0, 7)
      const pulsePhase = (timeMs % 2200) / 2200

      for (const pin of activePins) {
        const p3 = latLngToXYZ(pin.lat, pin.lng)
        const x1 = p3.x * cosY - p3.z * sinY
        const z1 = p3.x * sinY + p3.z * cosY
        const y2 = p3.y * cosP - z1 * sinP
        const z2 = p3.y * sinP + z1 * cosP
        if (z2 < 0.08) continue

        const alpha = Math.min(1, (z2 - 0.08) * 3)
        const sx = cx + x1 * radius
        const sy = cy - y2 * radius
        const accent =
          pin.tone === 'emerald' ? '#10B981' : pin.tone === 'gold' ? '#DAA640' : '#94A3B8'

        // Pulsing ripple ring
        if (pin.pulse) {
          const ringR = 5 + pulsePhase * 18
          ctx.strokeStyle =
            pin.tone === 'emerald'
              ? `rgba(16, 185, 129, ${(1 - pulsePhase) * 0.65 * alpha})`
              : `rgba(218, 166, 64, ${(1 - pulsePhase) * 0.7 * alpha})`
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.arc(sx, sy, ringR, 0, Math.PI * 2)
          ctx.fillStyle = 'transparent'
          ctx.stroke()
        }

        // Core dot
        ctx.fillStyle = accent
        ctx.globalAlpha = alpha
        ctx.beginPath()
        ctx.arc(sx, sy, 3.8, 0, Math.PI * 2)
        ctx.fill()

        // Floating dark-glass pin card
        const cardW = 148
        const cardH = 38
        const offsetX = sx > cx ? 12 : -(cardW + 12)
        const bx = Math.max(8, Math.min(width - cardW - 8, sx + offsetX))
        const by = Math.max(8, Math.min(height - cardH - 8, sy - cardH / 2))

        // Connector tick
        ctx.strokeStyle = `rgba(255,255,255,${0.22 * alpha})`
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(sx > cx ? bx : bx + cardW, by + cardH / 2)
        ctx.stroke()

        // Card background
        ctx.fillStyle = 'rgba(12, 14, 20, 0.88)'
        ctx.strokeStyle =
          pin.tone === 'gold'
            ? 'rgba(218, 166, 64, 0.45)'
            : pin.tone === 'emerald'
            ? 'rgba(16, 185, 129, 0.45)'
            : 'rgba(255, 255, 255, 0.14)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect(bx, by, cardW, cardH, 8)
        ctx.fill()
        ctx.stroke()

        // Card text
        ctx.fillStyle = '#F8FAFC'
        ctx.font = '600 11px Inter, system-ui, sans-serif'
        ctx.fillText(`${pin.city}, ${pin.country}`, bx + 10, by + 15)

        ctx.fillStyle = pin.tone === 'emerald' ? '#34D399' : '#F5D68E'
        ctx.font = '600 10px ui-monospace, SFMono-Regular, monospace'
        const sub = (pin.valueText || pin.label).slice(0, 22)
        ctx.fillText(sub, bx + 10, by + 30)

        ctx.globalAlpha = 1
      }

      animId = requestAnimationFrame(render)
    }

    animId = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(animId)
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      className="relative w-full h-full min-h-[380px] lg:min-h-[540px] cursor-grab active:cursor-grabbing select-none"
      title="Drag to rotate globe"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-black/50 border border-white/10 text-[10px] font-mono uppercase tracking-widest text-zinc-400">
        UK &amp; USA Live Telemetry · Drag to Rotate
      </div>
    </div>
  )
}
