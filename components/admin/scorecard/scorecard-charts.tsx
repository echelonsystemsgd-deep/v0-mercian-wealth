'use client'

import { useMemo, useState } from 'react'
import { motion } from 'framer-motion'

export interface AreaPoint {
  dateLabel: string
  fullDate: string
  discovered: number
  audited: number
}

export interface FunnelStage {
  label: string
  count: number
  pct: number
}

export interface RadarAxis {
  label: string
  gradeA: number
  gradeB: number
}

/**
 * 1. Bklit-inspired Composable Area Chart (Obsidian & Champagne Gold + Emerald)
 * Smooth cubic bezier curves, vertical hover scrubber, floating tooltip, and pill active date marker.
 */
export function MercianAreaChart({ data }: { data: AreaPoint[] }) {
  const [activeIdx, setActiveIdx] = useState<number>(Math.max(0, data.length - 1))

  const W = 680
  const H = 220
  const padL = 12
  const padR = 12
  const padT = 18
  const padB = 18

  const { maxVal, discPath, discArea, audPath, audArea, pts } = useMemo(() => {
    const safe = data.length > 1 ? data : [
      { dateLabel: '14d ago', fullDate: '14d ago', discovered: 0, audited: 0 },
      { dateLabel: 'Today', fullDate: 'Today', discovered: 1, audited: 1 },
    ]
    const mv = Math.max(10, ...safe.flatMap((d) => [d.discovered, d.audited]))
    const innerW = W - padL - padR
    const innerH = H - padT - padB

    const mapped = safe.map((d, i) => ({
      ...d,
      x: padL + (i / (safe.length - 1)) * innerW,
      yDisc: padT + innerH - (d.discovered / mv) * innerH,
      yAud: padT + innerH - (d.audited / mv) * innerH,
    }))

    const buildSmooth = (coords: Array<{ x: number; y: number }>) => {
      if (coords.length < 2) return ''
      let d = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`
      for (let i = 0; i < coords.length - 1; i++) {
        const p0 = coords[i]
        const p1 = coords[i + 1]
        const cx = ((p0.x + p1.x) / 2).toFixed(1)
        d += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`
      }
      return d
    }

    const dLine = buildSmooth(mapped.map((p) => ({ x: p.x, y: p.yDisc })))
    const aLine = buildSmooth(mapped.map((p) => ({ x: p.x, y: p.yAud })))
    const baseY = H - padB
    const dArea = `${dLine} L ${mapped[mapped.length - 1].x.toFixed(1)} ${baseY} L ${mapped[0].x.toFixed(1)} ${baseY} Z`
    const aArea = `${aLine} L ${mapped[mapped.length - 1].x.toFixed(1)} ${baseY} L ${mapped[0].x.toFixed(1)} ${baseY} Z`

    return { maxVal: mv, discPath: dLine, discArea: dArea, audPath: aLine, audArea: aArea, pts: mapped }
  }, [data])

  const active = pts[Math.min(activeIdx, pts.length - 1)]
  const xLabels = useMemo(() => {
    if (pts.length <= 5) return pts.map((p, i) => ({ i, label: p.dateLabel, xPct: (p.x / W) * 100 }))
    const idxs = [0, Math.floor(pts.length * 0.25), Math.floor(pts.length * 0.5), Math.floor(pts.length * 0.75), pts.length - 1]
    return [...new Set(idxs)].map((i) => ({ i, label: pts[i].dateLabel, xPct: (pts[i].x / W) * 100 }))
  }, [pts])

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0D111C]/90 p-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-sm font-bold text-white">14-Day Acquisition &amp; Audit Velocity</h2>
          <p className="text-[11px] text-zinc-400">Hover or tap any day to inspect daily intake vs. 6×19 audits</p>
        </div>
        <div className="flex items-center gap-4 text-[11px]">
          <span className="inline-flex items-center gap-1.5 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-[#DAA640]" />
            Discovered
          </span>
          <span className="inline-flex items-center gap-1.5 text-zinc-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
            Audited (6×19)
          </span>
        </div>
      </div>

      <div className="relative select-none">
        {/* Floating Tooltip */}
        {active && (
          <div
            className="pointer-events-none absolute top-1 z-20 rounded-xl border border-[#DAA640]/35 bg-[#070A12]/95 backdrop-blur-md px-3.5 py-2.5 shadow-[0_12px_32px_rgba(0,0,0,0.75)] transition-all duration-150"
            style={{
              left: active.x / W > 0.65 ? undefined : `calc(${(active.x / W) * 100}% + 12px)`,
              right: active.x / W > 0.65 ? `calc(${(1 - active.x / W) * 100}% + 12px)` : undefined,
            }}
          >
            <div className="text-[11px] font-bold text-white mb-1.5">{active.fullDate}</div>
            <div className="flex items-center justify-between gap-5 text-[11px]">
              <span className="inline-flex items-center gap-1.5 text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-[#DAA640]" />
                Discovered
              </span>
              <span className="font-mono font-bold text-white tabular-nums">{active.discovered}</span>
            </div>
            <div className="flex items-center justify-between gap-5 text-[11px] mt-1">
              <span className="inline-flex items-center gap-1.5 text-zinc-400">
                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                Audited
              </span>
              <span className="font-mono font-bold text-emerald-300 tabular-nums">{active.audited}</span>
            </div>
          </div>
        )}

        <svg
          viewBox={`0 0 ${W} ${H}`}
          className="w-full h-[210px] overflow-visible cursor-crosshair"
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect()
            const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width))
            setActiveIdx(Math.round(ratio * (pts.length - 1)))
          }}
          onTouchMove={(e) => {
            const touch = e.touches[0]
            if (!touch) return
            const rect = e.currentTarget.getBoundingClientRect()
            const ratio = Math.max(0, Math.min(1, (touch.clientX - rect.left) / rect.width))
            setActiveIdx(Math.round(ratio * (pts.length - 1)))
          }}
        >
          <defs>
            <linearGradient id="mwGoldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#DAA640" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#DAA640" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="mwEmeraldArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#34D399" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {/* Subtle horizontal dashed grid */}
          {[0.2, 0.45, 0.7, 0.92].map((r) => (
            <line
              key={r}
              x1={padL}
              x2={W - padR}
              y1={H * r}
              y2={H * r}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="3 4"
            />
          ))}

          {/* Area fills */}
          <path d={discArea} fill="url(#mwGoldArea)" />
          <path d={audArea} fill="url(#mwEmeraldArea)" />

          {/* Smooth strokes */}
          <motion.path
            d={discPath}
            fill="none"
            stroke="#DAA640"
            strokeWidth="2.2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          />
          <motion.path
            d={audPath}
            fill="none"
            stroke="#34D399"
            strokeWidth="2"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, delay: 0.1, ease: 'easeOut' }}
          />

          {/* Vertical scrubber hairline + glowing active nodes */}
          {active && (
            <>
              <line
                x1={active.x}
                x2={active.x}
                y1={padT - 6}
                y2={H - padB + 4}
                stroke="rgba(218,166,64,0.45)"
                strokeWidth="1.2"
              />
              <circle cx={active.x} cy={active.yDisc} r="5.5" fill="#0D111C" stroke="#DAA640" strokeWidth="2.5" />
              <circle cx={active.x} cy={active.yAud} r="5" fill="#0D111C" stroke="#34D399" strokeWidth="2.5" />
            </>
          )}
        </svg>

        {/* Bottom Axis with Pill Active Date Marker */}
        <div className="relative mt-2 h-7 flex items-center justify-between text-[11px] text-zinc-500 px-1">
          {xLabels.map((l) => (
            <button
              key={l.i}
              type="button"
              onClick={() => setActiveIdx(l.i)}
              className="hover:text-zinc-300 transition-colors"
            >
              {l.label}
            </button>
          ))}
          {active && (
            <div
              className="pointer-events-none absolute top-0 -translate-x-1/2 rounded-full bg-[#DAA640] text-[#050505] font-bold text-[11px] px-3 py-0.5 shadow-md transition-all duration-150 whitespace-nowrap"
              style={{
                left: `clamp(40px, ${(active.x / W) * 100}%, calc(100% - 40px))`,
              }}
            >
              {active.dateLabel}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

/**
 * 2. Bklit-inspired Multi-Layer Halo Funnel Chart (Obsidian & Champagne Gold)
 * Animated staggered entrance, 3-layer concentric halo rings, smooth curved necks, and pill % badges.
 */
export function MercianFunnelChart({ stages }: { stages: FunnelStage[] }) {
  const [hovered, setHovered] = useState<number | null>(null)
  const W = 720
  const H = 220
  const midY = H / 2
  const maxHalf = 78
  const gap = 8
  const colW = (W - gap * (stages.length - 1)) / stages.length

  const buildBandPath = (i: number, hLeft: number, hRight: number) => {
    const x0 = i * (colW + gap)
    const x1 = x0 + colW
    const cx = x0 + colW * 0.55
    return `M ${x0} ${midY - hLeft} C ${cx} ${midY - hLeft}, ${cx} ${midY - hRight}, ${x1} ${midY - hRight} L ${x1} ${midY + hRight} C ${cx} ${midY + hRight}, ${cx} ${midY + hLeft}, ${x0} ${midY + hLeft} Z`
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0D111C]/90 p-5">
      <div className="mb-4">
        <h2 className="text-sm font-bold text-white">Pipeline Conversion Funnel</h2>
        <p className="text-[11px] text-zinc-400">Live progression from discovery through 6×19 qualification and verified reachability</p>
      </div>

      {/* Top numeric counts */}
      <div className="grid gap-2 mb-1" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
        {stages.map((s, i) => (
          <div
            key={s.label}
            className={`text-center transition-colors ${hovered === i ? 'text-[#F5D68E]' : 'text-white'}`}
          >
            <div className="text-base sm:text-lg font-bold tabular-nums">{s.count.toLocaleString('en-GB')}</div>
          </div>
        ))}
      </div>

      <div className="relative">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-[185px] sm:h-[210px] overflow-visible">
          {stages.map((s, i) => {
            const pctLeft = Math.max(8, s.pct) / 100
            const nextPct = i < stages.length - 1 ? Math.max(8, stages[i + 1].pct) / 100 : pctLeft * 0.92
            const hL = maxHalf * pctLeft
            const hR = maxHalf * nextPct
            const isHov = hovered === i

            return (
              <motion.g
                key={s.label}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, delay: i * 0.08 }}
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
                className="cursor-pointer"
              >
                {/* Outer halo ring */}
                <path
                  d={buildBandPath(i, hL + 13, hR + 10)}
                  fill={isHov ? 'rgba(218,166,64,0.16)' : 'rgba(218,166,64,0.08)'}
                  className="transition-colors duration-200"
                />
                {/* Mid halo ring */}
                <path
                  d={buildBandPath(i, hL + 6, hR + 5)}
                  fill={isHov ? 'rgba(218,166,64,0.28)' : 'rgba(218,166,64,0.16)'}
                  className="transition-colors duration-200"
                />
                {/* Core solid band */}
                <path
                  d={buildBandPath(i, hL, hR)}
                  fill={isHov ? 'rgba(218,166,64,0.52)' : 'rgba(218,166,64,0.34)'}
                  stroke="rgba(245,214,142,0.45)"
                  strokeWidth="0.9"
                  className="transition-colors duration-200"
                />
              </motion.g>
            )
          })}
        </svg>

        {/* Centered Pill % Badges */}
        <div
          className="pointer-events-none absolute inset-0 grid items-center gap-2"
          style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}
        >
          {stages.map((s, i) => (
            <div key={s.label} className="flex justify-center">
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums border transition-all ${
                  hovered === i
                    ? 'bg-[#DAA640] text-[#050505] border-[#F5D68E] scale-105'
                    : 'bg-[#05070E]/95 text-white border-white/15'
                }`}
              >
                {s.pct}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom stage labels */}
      <div className="grid gap-2 mt-1" style={{ gridTemplateColumns: `repeat(${stages.length}, minmax(0, 1fr))` }}>
        {stages.map((s, i) => (
          <div
            key={s.label}
            className={`text-center text-[11px] font-medium truncate ${
              hovered === i ? 'text-[#F5D68E]' : 'text-zinc-400'
            }`}
          >
            {s.label}
          </div>
        ))}
      </div>
    </div>
  )
}

/**
 * 3. Bklit-inspired Multi-Series Radar Chart (Grade A vs Grade B across 6×19 Categories)
 */
export function MercianRadarChart({ axes }: { axes: RadarAxis[] }) {
  const [focusSeries, setFocusSeries] = useState<'all' | 'gradeA' | 'gradeB'>('all')
  const size = 280
  const cx = size / 2
  const cy = size / 2
  const radius = 92
  const n = axes.length

  const pointAt = (index: number, pct: number) => {
    const angle = -Math.PI / 2 + (index * 2 * Math.PI) / n
    const r = (Math.max(8, Math.min(100, pct)) / 100) * radius
    return { x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) }
  }

  const rings = [20, 40, 60, 80, 100]
  const polyA = axes.map((a, i) => pointAt(i, a.gradeA))
  const polyB = axes.map((a, i) => pointAt(i, a.gradeB))
  const toPath = (pts: Array<{ x: number; y: number }>) =>
    pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ') + ' Z'

  const avgA = Math.round(axes.reduce((s, a) => s + a.gradeA, 0) / Math.max(1, n))
  const avgB = Math.round(axes.reduce((s, a) => s + a.gradeB, 0) / Math.max(1, n))

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0D111C]/90 p-5">
      <div className="mb-3">
        <h2 className="text-sm font-bold text-white">6×19 Friction Profile Radar</h2>
        <p className="text-[11px] text-zinc-400">Distribution across Missing, Broken, Outdated, Underperforming &amp; Email Reachability</p>
      </div>

      <div className="flex flex-col sm:flex-row items-center justify-around gap-6">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-[260px] h-[260px] shrink-0 overflow-visible">
          {/* Concentric polygons */}
          {rings.map((ring) => (
            <polygon
              key={ring}
              points={axes
                .map((_, i) => {
                  const p = pointAt(i, ring)
                  return `${p.x.toFixed(1)},${p.y.toFixed(1)}`
                })
                .join(' ')}
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
            />
          ))}

          {/* Axis spokes + labels */}
          {axes.map((axis, i) => {
            const outer = pointAt(i, 100)
            const labelPt = pointAt(i, 124)
            return (
              <g key={axis.label}>
                <line x1={cx} y1={cy} x2={outer.x} y2={outer.y} stroke="rgba(255,255,255,0.08)" />
                <text
                  x={labelPt.x}
                  y={labelPt.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  className="fill-zinc-400 text-[10px] font-medium"
                >
                  {axis.label}
                </text>
              </g>
            )
          })}

          {/* Grade B Polygon (Emerald) */}
          <motion.path
            d={toPath(polyB)}
            fill="rgba(52,211,153,0.18)"
            stroke="#34D399"
            strokeWidth="2"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: focusSeries === 'gradeA' ? 0.25 : 1, scale: 1 }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            transition={{ duration: 0.55 }}
          />
          {polyB.map((p, i) => (
            <circle
              key={`b-${i}`}
              cx={p.x}
              cy={p.y}
              r="3.5"
              fill="#34D399"
              opacity={focusSeries === 'gradeA' ? 0.3 : 1}
            />
          ))}

          {/* Grade A Polygon (Champagne Gold) */}
          <motion.path
            d={toPath(polyA)}
            fill="rgba(218,166,64,0.22)"
            stroke="#DAA640"
            strokeWidth="2.2"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: focusSeries === 'gradeB' ? 0.25 : 1, scale: 1 }}
            style={{ transformOrigin: `${cx}px ${cy}px` }}
            transition={{ duration: 0.55, delay: 0.08 }}
          />
          {polyA.map((p, i) => (
            <circle
              key={`a-${i}`}
              cx={p.x}
              cy={p.y}
              r="4"
              fill="#F5D68E"
              stroke="#0D111C"
              strokeWidth="1.2"
              opacity={focusSeries === 'gradeB' ? 0.3 : 1}
            />
          ))}
        </svg>

        {/* Interactive Legend */}
        <div className="space-y-3 min-w-[190px]">
          <div className="text-xs font-bold text-white uppercase tracking-wider">Cohort Intensity</div>
          <button
            type="button"
            onMouseEnter={() => setFocusSeries('gradeA')}
            onMouseLeave={() => setFocusSeries('all')}
            onClick={() => setFocusSeries((cur) => (cur === 'gradeA' ? 'all' : 'gradeA'))}
            className="w-full flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-[#DAA640]/45 px-3.5 py-2.5 text-xs transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-zinc-200 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-[#DAA640]" />
              Grade A Firms
            </span>
            <span className="font-mono font-bold text-[#F5D68E]">{avgA}%</span>
          </button>

          <button
            type="button"
            onMouseEnter={() => setFocusSeries('gradeB')}
            onMouseLeave={() => setFocusSeries('all')}
            onClick={() => setFocusSeries((cur) => (cur === 'gradeB' ? 'all' : 'gradeB'))}
            className="w-full flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-white/[0.02] hover:border-emerald-400/45 px-3.5 py-2.5 text-xs transition-colors"
          >
            <span className="inline-flex items-center gap-2 text-zinc-200 font-medium">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              Grade B Firms
            </span>
            <span className="font-mono font-bold text-emerald-300">{avgB}%</span>
          </button>

          <div className="pt-1 space-y-1 text-[11px] text-zinc-400">
            {axes.map((ax) => (
              <div key={ax.label} className="flex items-center justify-between">
                <span>{ax.label}</span>
                <span className="font-mono text-zinc-300">
                  A:{ax.gradeA}% · B:{ax.gradeB}%
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
