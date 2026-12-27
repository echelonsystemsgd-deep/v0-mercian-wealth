'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Mail, Phone, MapPin, ShieldAlert, X } from 'lucide-react'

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

export interface ProspectPing {
  id: string
  lat: number
  lng: number
  tone: 'gold' | 'emerald' | 'zinc'
  phaseOffset: number
  businessName: string
  maskedName: string
  city: string
  country: string
  niche: string
  grade: string
  status: string
  tier: string
  estimatedValueGbp: number
  estimatedMrrGbp: number
  website?: string | null
  email?: string | null
  phone?: string | null
  friction?: string | null
  href: string
}

interface HalftoneGlobeProps {
  pins: GlobePin[]
  prospectPings?: ProspectPing[]
  privacyMode?: boolean
  focusTarget?: { lat: number; lng: number; nonce: number } | null
}

/**
 * Compact 72x36 equirectangular world land-mask bitmap (real coastlines for UK,
 * Ireland, Europe, North/South America, Africa, Asia, Japan, Australia).
 */
const WORLD_MASK_36 = [
  '........................................................................',
  '........................................................................',
  '.............#######..........######....................................',
  '...........###########.......########...............##########..........',
  '......################......########.............##################.....',
  '.....###################.....######........########################.....',
  '....#####################.....###.......##############################..',
  '....######################............################################..',
  '.....####################...........#.#################################.',
  '......##################..........###.################################..',
  '.......################..........###.#################################..',
  '........##############...........##.################################....',
  '.........############............##################################.....',
  '..........##########.............###..############################......',
  '...........########...............#...######.####################.......',
  '............######...................#########..###############.........',
  '.............####...................###########..#############..........',
  '..............###...................############...#########............',
  '...............##...................############....#######.............',
  '................##..................###########......#####..............',
  '.................####...............##########........###...............',
  '..................######.............########..........##...............',
  '...................#######...........#######............................',
  '....................#######...........#####.............####............',
  '....................#######...........#####............#######..........',
  '.....................#####............####............#########.........',
  '.....................####..............###............#########.........',
  '.....................###...............##..............#######..........',
  '.....................##..................................###............',
  '.....................#..................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
  '........................................................................',
]

function isLand(lat: number, lng: number): boolean {
  if (lat >= 50.0 && lat <= 58.8 && lng >= -6.2 && lng <= 1.8) return true
  if (lat >= 51.4 && lat <= 55.4 && lng >= -10.5 && lng <= -5.5) return true
  const row = Math.floor(((90 - lat) / 180) * 36)
  const col = Math.floor(((lng + 180) / 360) * 72)
  if (row < 0 || row >= 36 || col < 0 || col >= 72) return false
  return WORLD_MASK_36[row][col] === '#'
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

export function HalftoneGlobe({
  pins,
  prospectPings = [],
  privacyMode = false,
  focusTarget,
}: HalftoneGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const pinsRef = useRef<GlobePin[]>(pins)
  pinsRef.current = pins
  const pingsRef = useRef<ProspectPing[]>(prospectPings)
  pingsRef.current = prospectPings

  const [hovered, setHovered] = useState<{
    ping: ProspectPing
    x: number
    y: number
    locked: boolean
  } | null>(null)
  const hoveredRef = useRef<{ id: string; locked: boolean } | null>(null)
  const projectedPingsRef = useRef<Array<{ ping: ProspectPing; sx: number; sy: number }>>([])
  const hoveringCardRef = useRef(false)

  // Aimed across North Atlantic (UK/Europe + USA East Coast both visible on load)
  const rotRef = useRef({
    yaw: -0.62,
    pitch: 0.44,
    targetYaw: null as number | null,
    targetPitch: null as number | null,
  })
  const dragRef = useRef({ active: false, moved: false, lastX: 0, lastY: 0 })

  useEffect(() => {
    if (!focusTarget) return
    const p3 = latLngToXYZ(focusTarget.lat, focusTarget.lng)
    const targetYaw = Math.atan2(p3.x, p3.z)
    const targetPitch = Math.max(
      -0.55,
      Math.min(0.75, Math.atan2(p3.y, Math.hypot(p3.x, p3.z)) * 0.85)
    )
    rotRef.current.targetYaw = targetYaw
    rotRef.current.targetPitch = targetPitch
  }, [focusTarget])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const N = 9500
    const goldenAngle = Math.PI * (3 - Math.sqrt(5))
    const landPoints: Array<{ x: number; y: number; z: number }> = []
    const oceanPoints: Array<{ x: number; y: number; z: number }> = []

    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      const theta = goldenAngle * i
      const x = Math.cos(theta) * r
      const z = Math.sin(theta) * r
      const lat = (Math.asin(y) * 180) / Math.PI
      const lng = (Math.atan2(z, -x) * 180) / Math.PI - 180
      const normLng = ((lng + 540) % 360) - 180
      if (isLand(lat, normLng)) {
        landPoints.push({ x, y, z })
      } else if (i % 4 === 0) {
        oceanPoints.push({ x, y, z })
      }
    }

    let animId = 0
    let width = 0
    let height = 0

    const resize = () => {
      const rect = container.getBoundingClientRect()
      width = Math.max(320, rect.width)
      height = Math.max(320, rect.height)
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

    const findNearestPing = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect()
      const mx = clientX - rect.left
      const my = clientY - rect.top
      let best: { ping: ProspectPing; sx: number; sy: number; dist: number } | null = null
      for (const item of projectedPingsRef.current) {
        const dx = item.sx - mx
        const dy = item.sy - my
        const dist = Math.hypot(dx, dy)
        if (dist <= 13 && (!best || dist < best.dist)) {
          best = { ...item, dist }
        }
      }
      return best
    }

    const onPointerDown = (e: PointerEvent) => {
      dragRef.current = { active: true, moved: false, lastX: e.clientX, lastY: e.clientY }
      rotRef.current.targetYaw = null
      rotRef.current.targetPitch = null
    }

    const onPointerMove = (e: PointerEvent) => {
      if (dragRef.current.active) {
        const dx = e.clientX - dragRef.current.lastX
        const dy = e.clientY - dragRef.current.lastY
        if (Math.abs(dx) > 2 || Math.abs(dy) > 2) dragRef.current.moved = true
        dragRef.current.lastX = e.clientX
        dragRef.current.lastY = e.clientY
        // Natural trackball direction
        rotRef.current.yaw -= dx * 0.0045
        rotRef.current.pitch = Math.max(-0.75, Math.min(0.85, rotRef.current.pitch + dy * 0.0045))
        return
      }

      if (hoveringCardRef.current || hoveredRef.current?.locked) return

      const hit = findNearestPing(e.clientX, e.clientY)
      if (hit) {
        canvas.style.cursor = 'pointer'
        if (hoveredRef.current?.id !== hit.ping.id) {
          hoveredRef.current = { id: hit.ping.id, locked: false }
          setHovered({ ping: hit.ping, x: hit.sx, y: hit.sy, locked: false })
        }
      } else {
        canvas.style.cursor = 'grab'
        if (hoveredRef.current && !hoveredRef.current.locked) {
          hoveredRef.current = null
          setHovered(null)
        }
      }
    }

    const onPointerUp = (e: PointerEvent) => {
      const wasClick = dragRef.current.active && !dragRef.current.moved
      dragRef.current.active = false
      if (wasClick) {
        const hit = findNearestPing(e.clientX, e.clientY)
        if (hit) {
          hoveredRef.current = { id: hit.ping.id, locked: true }
          setHovered({ ping: hit.ping, x: hit.sx, y: hit.sy, locked: true })
        } else if (!hoveringCardRef.current) {
          hoveredRef.current = null
          setHovered(null)
        }
      }
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const render = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height)
      const cx = width * 0.5
      const cy = height * 0.52
      const radius = Math.min(width * 0.32, height * 0.44)

      const isPausedForHover = Boolean(hoveredRef.current) || hoveringCardRef.current
      if (!dragRef.current.active && !isPausedForHover) {
        if (rotRef.current.targetYaw !== null && rotRef.current.targetPitch !== null) {
          let dyaw = rotRef.current.targetYaw - rotRef.current.yaw
          while (dyaw > Math.PI) dyaw -= Math.PI * 2
          while (dyaw < -Math.PI) dyaw += Math.PI * 2
          rotRef.current.yaw += dyaw * 0.13
          rotRef.current.pitch += (rotRef.current.targetPitch - rotRef.current.pitch) * 0.13
          if (Math.abs(dyaw) < 0.008 && Math.abs(rotRef.current.targetPitch - rotRef.current.pitch) < 0.008) {
            rotRef.current.targetYaw = null
            rotRef.current.targetPitch = null
          }
        } else {
          rotRef.current.yaw += 0.0014
        }
      }

      const cosY = Math.cos(rotRef.current.yaw)
      const sinY = Math.sin(rotRef.current.yaw)
      const cosP = Math.cos(rotRef.current.pitch)
      const sinP = Math.sin(rotRef.current.pitch)

      // 1. Atmospheric outer halo
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.28)
      halo.addColorStop(0, 'rgba(96, 165, 250, 0.20)')
      halo.addColorStop(0.35, 'rgba(56, 189, 248, 0.14)')
      halo.addColorStop(0.7, 'rgba(30, 58, 138, 0.06)')
      halo.addColorStop(1, 'rgba(5, 8, 16, 0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2)
      ctx.fill()

      // 2. Midnight-navy 3D sphere base
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.25,
        cy - radius * 0.3,
        radius * 0.05,
        cx,
        cy,
        radius
      )
      sphereGrad.addColorStop(0, '#182438')
      sphereGrad.addColorStop(0.55, '#0D1422')
      sphereGrad.addColorStop(0.88, '#080C16')
      sphereGrad.addColorStop(1, '#0F1E36')
      ctx.fillStyle = sphereGrad
      ctx.beginPath()
      ctx.arc(cx, cy, radius, 0, Math.PI * 2)
      ctx.fill()

      ctx.strokeStyle = 'rgba(147, 197, 253, 0.32)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // 3. Faint ocean dots
      ctx.fillStyle = 'rgba(148, 163, 184, 0.08)'
      for (let i = 0; i < oceanPoints.length; i++) {
        const pt = oceanPoints[i]
        const x1 = pt.x * cosY - pt.z * sinY
        const z1 = pt.x * sinY + pt.z * cosY
        const y2 = pt.y * cosP - z1 * sinP
        const z2 = pt.y * sinP + z1 * cosP
        if (z2 < 0) continue
        ctx.fillRect(cx + x1 * radius, cy - y2 * radius, 1, 1)
      }

      // 4. High-density silver-ice halftone land dots
      for (let i = 0; i < landPoints.length; i++) {
        const pt = landPoints[i]
        const x1 = pt.x * cosY - pt.z * sinY
        const z1 = pt.x * sinY + pt.z * cosY
        const y2 = pt.y * cosP - z1 * sinP
        const z2 = pt.y * sinP + z1 * cosP
        if (z2 < -0.02) continue
        const depth = Math.max(0, (z2 + 0.02) / 1.02)
        const sx = cx + x1 * radius
        const sy = cy - y2 * radius
        const dotR = 0.95 + depth * 1.05
        const alpha = 0.22 + depth * 0.72
        ctx.fillStyle = `rgba(219, 234, 254, ${alpha.toFixed(2)})`
        ctx.beginPath()
        ctx.arc(sx, sy, dotR, 0, Math.PI * 2)
        ctx.fill()
      }

      // 4b. Render EVERY active prospect beacon & record screen coords for hover modal
      const allPings = pingsRef.current
      const visibleProjected: Array<{ ping: ProspectPing; sx: number; sy: number }> = []
      const activeHoverId = hoveredRef.current?.id || null

      for (let i = 0; i < allPings.length; i++) {
        const pg = allPings[i]
        const p3 = latLngToXYZ(pg.lat, pg.lng)
        const x1 = p3.x * cosY - p3.z * sinY
        const z1 = p3.x * sinY + p3.z * cosY
        const y2 = p3.y * cosP - z1 * sinP
        const z2 = p3.y * sinP + z1 * cosP
        if (z2 < 0.04) continue

        const depth = Math.min(1, (z2 - 0.04) * 2.2)
        const sx = cx + x1 * radius
        const sy = cy - y2 * radius
        visibleProjected.push({ ping: pg, sx, sy })

        const isHovered = pg.id === activeHoverId
        const wave = (timeMs * 0.00045 + pg.phaseOffset) % 1
        const isGold = pg.tone === 'gold'
        const isEmerald = pg.tone === 'emerald'

        if (isHovered) {
          ctx.strokeStyle = 'rgba(245, 214, 142, 0.95)'
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(sx, sy, 8.5, 0, Math.PI * 2)
          ctx.stroke()
        } else if (wave < 0.35) {
          const pFrac = wave / 0.35
          ctx.strokeStyle = isEmerald
            ? `rgba(52, 211, 153, ${((1 - pFrac) * 0.55 * depth).toFixed(2)})`
            : isGold
            ? `rgba(218, 166, 64, ${((1 - pFrac) * 0.6 * depth).toFixed(2)})`
            : `rgba(148, 163, 184, ${((1 - pFrac) * 0.35 * depth).toFixed(2)})`
          ctx.lineWidth = 1.1
          ctx.beginPath()
          ctx.arc(sx, sy, 2.2 + pFrac * 9.5, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.fillStyle = isHovered
          ? '#FFFFFF'
          : isEmerald
          ? `rgba(74, 222, 128, ${(0.55 + depth * 0.45).toFixed(2)})`
          : isGold
          ? `rgba(245, 214, 142, ${(0.55 + depth * 0.45).toFixed(2)})`
          : `rgba(148, 163, 184, ${(0.35 + depth * 0.45).toFixed(2)})`
        ctx.beginPath()
        ctx.arc(sx, sy, isHovered ? 4.2 : isGold || isEmerald ? 2.4 : 1.7, 0, Math.PI * 2)
        ctx.fill()
      }
      projectedPingsRef.current = visibleProjected

      // 5. Floating Shopify-style dark-glass geo-location pins (dim slightly if inspecting a prospect modal)
      const activePins = pinsRef.current.slice(0, 6)
      const pulsePhase = (timeMs % 2400) / 2400

      for (const pin of activePins) {
        const p3 = latLngToXYZ(pin.lat, pin.lng)
        const x1 = p3.x * cosY - p3.z * sinY
        const z1 = p3.x * sinY + p3.z * cosY
        const y2 = p3.y * cosP - z1 * sinP
        const z2 = p3.y * sinP + z1 * cosP
        if (z2 < 0.12) continue

        const baseAlpha = Math.min(1, (z2 - 0.12) * 3.2)
        const alpha = activeHoverId ? baseAlpha * 0.3 : baseAlpha
        const sx = cx + x1 * radius
        const sy = cy - y2 * radius
        const accent =
          pin.tone === 'emerald' ? '#22C55E' : pin.tone === 'gold' ? '#DAA640' : '#38BDF8'

        if (pin.pulse && !activeHoverId) {
          const ringR = 5 + pulsePhase * 22
          ctx.strokeStyle =
            pin.tone === 'emerald'
              ? `rgba(34, 197, 94, ${(1 - pulsePhase) * 0.7 * alpha})`
              : `rgba(218, 166, 64, ${(1 - pulsePhase) * 0.75 * alpha})`
          ctx.lineWidth = 1.6
          ctx.beginPath()
          ctx.arc(sx, sy, ringR, 0, Math.PI * 2)
          ctx.stroke()
        }

        ctx.globalAlpha = alpha
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(sx, sy, 3.6, 0, Math.PI * 2)
        ctx.fill()

        const cardW = 158
        const cardH = 40
        const bx = Math.max(12, Math.min(width - cardW - 12, sx + (sx > cx ? 12 : -(cardW + 12))))
        const by = Math.max(12, Math.min(height - cardH - 12, sy - cardH / 2))

        ctx.fillStyle = 'rgba(13, 18, 30, 0.90)'
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.roundRect(bx, by, cardW, cardH, 8)
        ctx.fill()
        ctx.stroke()

        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(bx + 11, by + 14, 2.8, 0, Math.PI * 2)
        ctx.fill()

        ctx.fillStyle = '#F8FAFC'
        ctx.font = '600 11.5px Inter, system-ui, sans-serif'
        ctx.fillText(pin.city, bx + 20, by + 17)

        ctx.fillStyle = '#94A3B8'
        ctx.font = '500 10px Inter, system-ui, sans-serif'
        ctx.fillText(pin.country, bx + 11, by + 32)

        const valStr = (pin.valueText || pin.label).slice(0, 14)
        ctx.fillStyle = pin.tone === 'emerald' ? '#4ADE80' : '#F5D68E'
        ctx.font = '600 10.5px ui-monospace, SFMono-Regular, monospace'
        const tw = ctx.measureText(valStr).width
        ctx.fillText(valStr, bx + cardW - tw - 10, by + 32)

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
      className="relative w-full h-full cursor-grab active:cursor-grabbing select-none"
      title="Drag to rotate · Hover or click any glowing prospect dot"
    >
      <canvas ref={canvasRef} className="block w-full h-full touch-none" />

      {/* HOVER / CLICK PROSPECT INTELLIGENCE MODAL (Bottom sheet on mobile, anchored card on desktop) */}
      {hovered && (
        <div
          onMouseEnter={() => {
            hoveringCardRef.current = true
          }}
          onMouseLeave={() => {
            hoveringCardRef.current = false
            if (!hovered.locked) {
              hoveredRef.current = null
              setHovered(null)
            }
          }}
          style={{
            left: `clamp(12px, ${Math.round(hovered.x + 18)}px, calc(100% - 312px))`,
            top: `clamp(12px, ${Math.round(hovered.y - 70)}px, calc(100% - 220px))`,
          }}
          className="fixed inset-x-3 bottom-3 sm:absolute sm:inset-auto z-40 sm:w-[300px] rounded-xl bg-[#0C101B]/95 backdrop-blur-xl border border-[#DAA640]/45 shadow-[0_18px_48px_rgba(0,0,0,0.8)] p-4 text-left pointer-events-auto"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 mb-1">
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold uppercase bg-[#DAA640]/20 text-[#F5D68E] border border-[#DAA640]/35">
                  Grade {hovered.ping.grade || 'B'}
                </span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-white/5 text-zinc-300 border border-white/10">
                  {hovered.ping.status}
                </span>
                {hovered.ping.estimatedValueGbp > 0 && (
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                    £{hovered.ping.estimatedValueGbp.toLocaleString('en-GB')}
                  </span>
                )}
              </div>
              <h3 className="text-sm font-bold text-white truncate">
                {privacyMode ? hovered.ping.maskedName : hovered.ping.businessName}
              </h3>
              <div className="text-[10.5px] font-medium text-[#F5D68E] mt-0.5">
                {hovered.ping.tier}
                {hovered.ping.estimatedMrrGbp > 0 ? ` · £${hovered.ping.estimatedMrrGbp}/mo` : ''}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
                <MapPin className="w-3 h-3 text-[#DAA640] shrink-0" />
                <span className="truncate">
                  {hovered.ping.city}, {hovered.ping.country} · {hovered.ping.niche}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                hoveringCardRef.current = false
                hoveredRef.current = null
                setHovered(null)
              }}
              className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10"
              aria-label="Close prospect card"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {hovered.ping.friction && (
            <div className="mt-2.5 rounded-lg bg-white/[0.04] border border-white/[0.07] px-2.5 py-2 text-[11px] text-zinc-300 leading-snug flex items-start gap-1.5">
              <ShieldAlert className="w-3.5 h-3.5 text-[#DAA640] shrink-0 mt-0.5" />
              <span className="line-clamp-2">{hovered.ping.friction}</span>
            </div>
          )}

          {!privacyMode && (hovered.ping.email || hovered.ping.phone) && (
            <div className="mt-2.5 space-y-1 text-[11px] text-zinc-400">
              {hovered.ping.email && (
                <div className="flex items-center gap-1.5 truncate">
                  <Mail className="w-3 h-3 text-[#DAA640] shrink-0" />
                  <span className="truncate">{hovered.ping.email}</span>
                </div>
              )}
              {hovered.ping.phone && (
                <div className="flex items-center gap-1.5 truncate">
                  <Phone className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate">{hovered.ping.phone}</span>
                </div>
              )}
            </div>
          )}

          <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-between">
            <span className="text-[10px] font-mono text-zinc-500">
              {hovered.locked ? 'Pinned · click globe to close' : 'Click dot to pin'}
            </span>
            <Link
              href={hovered.ping.href}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#DAA640]/20 hover:bg-[#DAA640]/30 border border-[#DAA640]/40 text-[11px] font-semibold text-[#F5D68E]"
            >
              <span>Open Prospect</span>
              <ArrowUpRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
