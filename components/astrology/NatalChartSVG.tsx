/**
 * NatalChartSVG — 2D astrological wheel chart.
 *
 * Renders a traditional Western natal chart as an SVG:
 *   outer ring  — zodiac band (30° segments, element-coloured)
 *   middle ring — planetary symbols at their ecliptic longitude
 *   inner area  — aspect lines connecting planets
 *   sectors     — house cusps with numbered labels
 *
 * Convention: ASC anchored at 180° (9 o'clock), zodiac proceeds
 * counter-clockwise as ecliptic longitude increases.
 */

'use client'

import { useMemo } from 'react'
import type { NatalChart } from '@/types'
import { ZODIAC_SIGNS, PLANETS_CONFIG } from '@/lib/utils'

// ─── Layout constants ─────────────────────────────────────────────────────────

const CX = 250
const CY = 250
const R_OUTER  = 230   // outer edge of zodiac band
const R_SIGN   = 188   // inner edge of zodiac band / outer chart ring
const R_PLANET = 158   // primary planet symbol radius
const R_ASPECT = 124   // aspect line endpoint radius (also planet dot)
const R_HOUSE  = 80    // house number label radius
const R_CENTER = 44    // inner circle radius

// ─── Coordinate helpers ───────────────────────────────────────────────────────

/**
 * Ecliptic longitude → SVG angle (radians).
 * ASC longitude maps to π (left / 9 o'clock).
 * Increasing longitude goes counter-clockwise on screen.
 */
function lonToAngle(lon: number, asc: number): number {
  return (((180 - (lon - asc)) % 360 + 360) % 360) * (Math.PI / 180)
}

const px = (a: number, r: number) => CX + r * Math.cos(a)
const py = (a: number, r: number) => CY + r * Math.sin(a)

/**
 * SVG path for an annular sector (band segment from lonStart to lonEnd).
 * Sweep direction matches counter-clockwise zodiac convention.
 */
function bandPath(lonStart: number, lonEnd: number, asc: number, ri: number, ro: number): string {
  const a0 = lonToAngle(lonStart, asc)
  const a1 = lonToAngle(lonEnd,   asc)
  return [
    `M ${px(a0, ro).toFixed(2)} ${py(a0, ro).toFixed(2)}`,
    `A ${ro} ${ro} 0 0 0 ${px(a1, ro).toFixed(2)} ${py(a1, ro).toFixed(2)}`,
    `L ${px(a1, ri).toFixed(2)} ${py(a1, ri).toFixed(2)}`,
    `A ${ri} ${ri} 0 0 1 ${px(a0, ri).toFixed(2)} ${py(a0, ri).toFixed(2)}`,
    'Z',
  ].join(' ')
}

// ─── Design tokens ────────────────────────────────────────────────────────────

const ELEMENT_FILL: Record<string, { fill: string; stroke: string }> = {
  fire:  { fill: 'rgba(255,60,40,0.07)',   stroke: 'rgba(255,80,60,0.30)'  },
  earth: { fill: 'rgba(60,180,60,0.07)',   stroke: 'rgba(60,160,60,0.30)'  },
  air:   { fill: 'rgba(220,190,30,0.07)',  stroke: 'rgba(200,170,30,0.30)' },
  water: { fill: 'rgba(50,130,255,0.07)',  stroke: 'rgba(60,130,255,0.30)' },
}

const ASPECT_STYLE: Record<string, { color: string; dash?: string }> = {
  conjunction: { color: '#ffffff' },
  sextile:     { color: '#44aaff', dash: '4 2'  },
  square:      { color: '#ff8844' },
  trine:       { color: '#44ff88' },
  opposition:  { color: '#ff4444' },
  quincunx:    { color: '#aa44ff', dash: '2 4'  },
}

// ─── Component ────────────────────────────────────────────────────────────────

interface NatalChartSVGProps {
  chart: NatalChart
}

export function NatalChartSVG({ chart }: NatalChartSVGProps) {
  const asc = chart.ascendant
  const mc  = chart.midheaven

  const derived = useMemo(() => {
    // ── Planets with angles and optional radial offset for stacking ──────────
    const raw = chart.planets.map((p) => ({
      ...p,
      angle:  lonToAngle(p.longitude, asc),
      symbol: PLANETS_CONFIG.find((c) => c.name === p.name)?.symbol ?? p.name[0],
    }))

    // Sort by angle; offset stacked planets radially so symbols don't overlap
    const sorted = [...raw].sort((a, b) => a.angle - b.angle)
    const planets = sorted.map((p, i) => {
      let r = R_PLANET
      for (let j = 0; j < i; j++) {
        const diff = Math.min(
          Math.abs(p.angle - sorted[j].angle),
          Math.PI * 2 - Math.abs(p.angle - sorted[j].angle),
        )
        if (diff < (8 * Math.PI) / 180) { r -= 18; break }
      }
      return { ...p, _r: Math.max(R_CENTER + 16, r) }
    })

    // ── Houses ───────────────────────────────────────────────────────────────
    const houses = chart.houses.map((h, i) => {
      const next   = chart.houses[(i + 1) % 12]
      const nCusp  = next.cusp < h.cusp ? next.cusp + 360 : next.cusp
      const midLon = ((h.cusp + nCusp) / 2) % 360
      return {
        ...h,
        angle:    lonToAngle(h.cusp, asc),
        midAngle: lonToAngle(midLon, asc),
      }
    })

    // ── Aspect lines ─────────────────────────────────────────────────────────
    const aspects = chart.aspects.slice(0, 24).flatMap((asp) => {
      const p1 = raw.find((p) => p.name === asp.planet1)
      const p2 = raw.find((p) => p.name === asp.planet2)
      if (!p1 || !p2) return []
      const style = ASPECT_STYLE[asp.type]
      return [{
        x1:      px(p1.angle, R_ASPECT),
        y1:      py(p1.angle, R_ASPECT),
        x2:      px(p2.angle, R_ASPECT),
        y2:      py(p2.angle, R_ASPECT),
        color:   style?.color  ?? '#ffffff',
        dash:    style?.dash,
        opacity: 0.18 + asp.strength * 0.38,
      }]
    })

    return { planets, houses, aspects }
  }, [chart, asc])

  const ascA = lonToAngle(asc, asc)  // always π (left)
  const mcA  = lonToAngle(mc,  asc)

  const AXIS_LABELS = [
    { label: 'ASC', a: ascA,            color: '#aabbff' },
    { label: 'DSC', a: ascA + Math.PI,  color: '#aabbff' },
    { label: 'MC',  a: mcA,             color: '#ffcc88' },
    { label: 'IC',  a: mcA + Math.PI,   color: '#ffcc88' },
  ]

  return (
    <svg
      viewBox="0 0 500 500"
      className="w-full h-full"
      style={{ maxHeight: '100%' }}
      aria-label="Natal chart wheel"
    >
      <defs>
        <filter id="nc-glow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <radialGradient id="nc-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%"   stopColor="#0a0020" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#000010" stopOpacity="0.9" />
        </radialGradient>
      </defs>

      {/* ── Background ── */}
      <circle cx={CX} cy={CY} r={R_OUTER} fill="url(#nc-bg)" />

      {/* ── Structural rings ── */}
      <circle cx={CX} cy={CY} r={R_OUTER}  fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
      <circle cx={CX} cy={CY} r={R_SIGN}   fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="0.75" />
      <circle cx={CX} cy={CY} r={R_ASPECT} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="0.5" />
      <circle cx={CX} cy={CY} r={R_CENTER} fill="#080018" stroke="rgba(136,153,255,0.15)" strokeWidth="0.75" />

      {/* ── Zodiac band — element colour segments ── */}
      {ZODIAC_SIGNS.map((sign, i) => {
        const es = ELEMENT_FILL[sign.element]
        return (
          <path
            key={sign.name}
            d={bandPath(i * 30, (i + 1) * 30, asc, R_SIGN, R_OUTER)}
            fill={es.fill}
            stroke={es.stroke}
            strokeWidth="0.5"
          />
        )
      })}

      {/* ── 5° tick marks inside zodiac band ── */}
      {Array.from({ length: 72 }, (_, i) => {
        if (i % 6 === 0) return null   // sign boundaries drawn by band segments
        const a   = lonToAngle(i * 5, asc)
        const len = i % 2 === 0 ? 5 : 3
        return (
          <line
            key={i}
            x1={px(a, R_OUTER - len)} y1={py(a, R_OUTER - len)}
            x2={px(a, R_OUTER)}       y2={py(a, R_OUTER)}
            stroke="rgba(255,255,255,0.18)" strokeWidth="0.4"
          />
        )
      })}

      {/* ── Zodiac sign glyphs ── */}
      {ZODIAC_SIGNS.map((sign, i) => {
        const a = lonToAngle(i * 30 + 15, asc)
        const r = (R_SIGN + R_OUTER) / 2
        return (
          <text
            key={sign.name}
            x={px(a, r)} y={py(a, r)}
            textAnchor="middle" dominantBaseline="central"
            fontSize="13" fill={sign.color} opacity="0.9"
          >
            {sign.symbol}
          </text>
        )
      })}

      {/* ── ASC / DSC / MC / IC axis lines (full diameter) ── */}
      <line
        x1={px(ascA, R_OUTER)} y1={py(ascA, R_OUTER)}
        x2={px(ascA + Math.PI, R_OUTER)} y2={py(ascA + Math.PI, R_OUTER)}
        stroke="rgba(136,153,255,0.22)" strokeWidth="0.6"
      />
      <line
        x1={px(mcA, R_OUTER)} y1={py(mcA, R_OUTER)}
        x2={px(mcA + Math.PI, R_OUTER)} y2={py(mcA + Math.PI, R_OUTER)}
        stroke="rgba(136,153,255,0.14)" strokeWidth="0.5"
      />

      {/* ── House cusp lines ── */}
      {derived.houses.map((h) => {
        const angular = [1, 4, 7, 10].includes(h.number)
        return (
          <line
            key={h.number}
            x1={px(h.angle, R_CENTER)} y1={py(h.angle, R_CENTER)}
            x2={px(h.angle, R_SIGN)}   y2={py(h.angle, R_SIGN)}
            stroke={angular ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.10)'}
            strokeWidth={angular ? '0.75' : '0.5'}
            strokeDasharray={angular ? undefined : '3 4'}
          />
        )
      })}

      {/* ── House numbers ── */}
      {derived.houses.map((h) => (
        <text
          key={h.number}
          x={px(h.midAngle, R_HOUSE)} y={py(h.midAngle, R_HOUSE)}
          textAnchor="middle" dominantBaseline="central"
          fontSize="9.5" fill="rgba(255,255,255,0.32)" fontFamily="monospace"
        >
          {h.number}
        </text>
      ))}

      {/* ── Aspect lines ── */}
      {derived.aspects.map((a, i) => (
        <line
          key={i}
          x1={a.x1.toFixed(2)} y1={a.y1.toFixed(2)}
          x2={a.x2.toFixed(2)} y2={a.y2.toFixed(2)}
          stroke={a.color}
          strokeWidth="0.7"
          strokeOpacity={a.opacity}
          strokeDasharray={a.dash}
        />
      ))}

      {/* ── Planet connection dots on aspect circle ── */}
      {derived.planets.map((p) => (
        <circle
          key={`dot-${p.name}`}
          cx={px(p.angle, R_ASPECT).toFixed(2)}
          cy={py(p.angle, R_ASPECT).toFixed(2)}
          r="2.5" fill={p.color} opacity="0.75"
          filter="url(#nc-glow)"
        />
      ))}

      {/* ── Planet tick lines (dot → symbol) ── */}
      {derived.planets.map((p) => (
        <line
          key={`tick-${p.name}`}
          x1={px(p.angle, R_ASPECT + 4).toFixed(2)}
          y1={py(p.angle, R_ASPECT + 4).toFixed(2)}
          x2={px(p.angle, p._r - 10).toFixed(2)}
          y2={py(p.angle, p._r - 10).toFixed(2)}
          stroke={p.color} strokeWidth="0.4" strokeOpacity="0.35"
        />
      ))}

      {/* ── Planet glyphs ── */}
      {derived.planets.map((p) => (
        <g key={p.name} filter="url(#nc-glow)">
          <text
            x={px(p.angle, p._r).toFixed(2)}
            y={py(p.angle, p._r).toFixed(2)}
            textAnchor="middle" dominantBaseline="central"
            fontSize="13.5" fill={p.color}
          >
            {p.symbol}
          </text>
          {p.retrograde && (
            <text
              x={(px(p.angle, p._r) + 10).toFixed(2)}
              y={(py(p.angle, p._r) - 7).toFixed(2)}
              textAnchor="middle" dominantBaseline="central"
              fontSize="7" fill={p.color} opacity="0.8"
            >
              ℞
            </text>
          )}
        </g>
      ))}

      {/* ── ASC / DSC / MC / IC labels (outside ring) ── */}
      {AXIS_LABELS.map(({ label, a, color }) => (
        <text
          key={label}
          x={px(a, R_OUTER + 16).toFixed(2)}
          y={py(a, R_OUTER + 16).toFixed(2)}
          textAnchor="middle" dominantBaseline="central"
          fontSize="8" fill={color} fontFamily="monospace"
          fontWeight="600" letterSpacing="0.06em"
        >
          {label}
        </text>
      ))}

      {/* ── Centre glyph ── */}
      <text
        x={CX} y={CY}
        textAnchor="middle" dominantBaseline="central"
        fontSize="20" fill="rgba(136,153,255,0.25)"
      >
        ✦
      </text>
    </svg>
  )
}
