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

export interface ProspectPing {
  id: string
  lat: number
  lng: number
  tone: 'gold' | 'emerald' | 'zinc'
  phaseOffset: number
}

interface HalftoneGlobeProps {
  pins: GlobePin[]
  prospectPings?: ProspectPing[]
  focusTarget?: { lat: number; lng: number; nonce: number } | null
}

/**
 * Compact 72x36 equirectangular world land-mask bitmap (real coastlines for UK,
 * Ireland, Europe, North/South America, Africa, Asia, Japan, Australia) so the
 * 3D halftone dot-matrix globe matches Shopify Live View's iconic Earth silhouette.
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
  // Fine-tuned UK & Ireland islands for razor-sharp home market silhouette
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

export function HalftoneGlobe({ pins, prospectPings = [], focusTarget }: HalftoneGlobeProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const pinsRef = useRef<GlobePin[]>(pins)
  pinsRef.current = pins
  const pingsRef = useRef<ProspectPing[]>(prospectPings)
  pingsRef.current = prospectPings

  // Aimed cleanly across North Atlantic (UK/Europe + USA East Coast both visible on load)
  const rotRef = useRef({
    yaw: -0.62,
    pitch: 0.44,
    targetYaw: null as number | null,
    targetPitch: null as number | null,
  })
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 })

  useEffect(() => {
    if (!focusTarget) return
    const targetYaw = -((focusTarget.lng + 90) * Math.PI) / 180
    const targetPitch = Math.max(-0.5, Math.min(0.75, ((focusTarget.lat * Math.PI) / 180) * 0.72))
    rotRef.current.targetYaw = targetYaw
    rotRef.current.targetPitch = targetPitch
  }, [focusTarget])

  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // 9,500 high-density Fibonacci halftone dots — razor-sharp Shopify Live View aesthetic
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
      rotRef.current.yaw -= dx * 0.0045
      rotRef.current.pitch = Math.max(-0.75, Math.min(0.85, rotRef.current.pitch + dy * 0.0045))
    }
    const onPointerUp = () => {
      dragRef.current.active = false
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)

    const render = (timeMs: number) => {
      ctx.clearRect(0, 0, width, height)
      const cx = width * 0.5
      const cy = height * 0.52
      // Massive Shopify Live View globe scale (~45% of min dimension = huge 85% vertical fill)
      const radius = Math.min(width * 0.32, height * 0.44)

      if (!dragRef.current.active) {
        if (rotRef.current.targetYaw !== null && rotRef.current.targetPitch !== null) {
          rotRef.current.yaw += (rotRef.current.targetYaw - rotRef.current.yaw) * 0.045
          rotRef.current.pitch += (rotRef.current.targetPitch - rotRef.current.pitch) * 0.045
          if (Math.abs(rotRef.current.targetYaw - rotRef.current.yaw) < 0.008) {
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

      // 1. Iconic luminous Shopify Live View outer atmospheric halo (cool ice-blue rim)
      const halo = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.28)
      halo.addColorStop(0, 'rgba(96, 165, 250, 0.20)')
      halo.addColorStop(0.35, 'rgba(56, 189, 248, 0.14)')
      halo.addColorStop(0.7, 'rgba(30, 58, 138, 0.06)')
      halo.addColorStop(1, 'rgba(5, 8, 16, 0)')
      ctx.fillStyle = halo
      ctx.beginPath()
      ctx.arc(cx, cy, radius * 1.28, 0, Math.PI * 2)
      ctx.fill()

      // 2. Deep midnight-navy 3D sphere base with soft top-left specular shading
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

      // Crisp Fresnel rim light
      ctx.strokeStyle = 'rgba(147, 197, 253, 0.32)'
      ctx.lineWidth = 1.5
      ctx.stroke()

      // 3. Faint ocean grid micro-dots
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

      // 4. High-density luminous silver-ice halftone land dots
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

      // 4b. Render EVERY active prospect as a live glowing beacon ping on the globe
      const allPings = pingsRef.current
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
        const wave = ((timeMs * 0.00045 + pg.phaseOffset) % 1)
        const isGold = pg.tone === 'gold'
        const isEmerald = pg.tone === 'emerald'

        // Expanding ripple pulse every few seconds per prospect
        if (wave < 0.35) {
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

        // Core prospect beacon dot
        ctx.fillStyle = isEmerald
          ? `rgba(74, 222, 128, ${(0.5 + depth * 0.5).toFixed(2)})`
          : isGold
          ? `rgba(245, 214, 142, ${(0.48 + depth * 0.52).toFixed(2)})`
          : `rgba(148, 163, 184, ${(0.3 + depth * 0.45).toFixed(2)})`
        ctx.beginPath()
        ctx.arc(sx, sy, isGold || isEmerald ? 2.2 : 1.6, 0, Math.PI * 2)
        ctx.fill()
      }

      // 5. Floating Shopify-style dark-glass geo-location pins
      const activePins = pinsRef.current.slice(0, 6)
      const pulsePhase = (timeMs % 2400) / 2400

      for (const pin of activePins) {
        const p3 = latLngToXYZ(pin.lat, pin.lng)
        const x1 = p3.x * cosY - p3.z * sinY
        const z1 = p3.x * sinY + p3.z * cosY
        const y2 = p3.y * cosP - z1 * sinP
        const z2 = p3.y * sinP + z1 * cosP
        if (z2 < 0.12) continue

        const alpha = Math.min(1, (z2 - 0.12) * 3.2)
        const sx = cx + x1 * radius
        const sy = cy - y2 * radius
        const accent =
          pin.tone === 'emerald' ? '#22C55E' : pin.tone === 'gold' ? '#DAA640' : '#38BDF8'

        if (pin.pulse) {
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

        // Pin anchor dot
        ctx.globalAlpha = alpha
        ctx.fillStyle = accent
        ctx.beginPath()
        ctx.arc(sx, sy, 3.6, 0, Math.PI * 2)
        ctx.fill()

        // Crisp dark-glass pill card (exact match to Shopify's Fairbanks / Berlin pins)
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

        // Small status dot inside pill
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
      title="Drag to rotate 3D Live Globe"
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  )
}
