/**
 * Astrology — natal chart generator and interactive explorer.
 *
 * Uses astronomy-engine (JPL DE430 accuracy) via /api/astrology/chart.
 * Shows a randomised sample chart until the user enters their own birth data.
 * Location search uses OpenStreetMap Nominatim — no API key required.
 */

'use client'

import { useState, useCallback, useEffect, Fragment } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Orbit, Clock, MapPin, ChevronRight, RotateCcw, Info, Shuffle } from 'lucide-react'
import { CosmicHeader } from '@/components/cosmic/CosmicHeader'
import { GlassPanel, CosmicBadge, CosmicDivider } from '@/components/ui/GlassPanel'
import { SectionLabel, IconBadge } from '@/components/ui/Primitives'
import { NatalChartSVG } from '@/components/astrology/NatalChartSVG'
import { LocationSearch } from '@/components/astrology/LocationSearch'
import { useCosmicStore } from '@/store'
import { ZODIAC_SIGNS, PLANETS_CONFIG } from '@/lib/utils'
import { EASE_OUT_EXPO } from '@/lib/design'
import type { NatalChart } from '@/types'

// ─── Types ────────────────────────────────────────────────────────────────────

interface ChartInput {
  birthDate: string
  birthTime: string
  lat: number
  lng: number
}

type DetailTab = 'planets' | 'houses' | 'aspects'

// ─── Sample birth data for random chart demo ──────────────────────────────────

const SAMPLE_BIRTHS: ChartInput[] = [
  { birthDate: '1990-06-15', birthTime: '14:30', lat:  40.7128,  lng: -74.0060  },
  { birthDate: '1985-03-21', birthTime: '09:15', lat:  48.8566,  lng:   2.3522  },
  { birthDate: '1978-11-08', birthTime: '22:00', lat:  51.5074,  lng:  -0.1278  },
  { birthDate: '1995-08-12', birthTime: '07:45', lat:  35.6762,  lng: 139.6503  },
  { birthDate: '2001-02-14', birthTime: '00:30', lat: -33.8688,  lng: 151.2093  },
  { birthDate: '1968-07-20', birthTime: '17:50', lat:  28.6139,  lng:  77.2090  },
]

const ASPECT_COLOR: Record<string, string> = {
  conjunction: '#ffffff',
  sextile:     '#44aaff',
  square:      '#ff8844',
  trine:       '#44ff88',
  opposition:  '#ff4444',
  quincunx:    '#aa44ff',
}

// ─── API helper ───────────────────────────────────────────────────────────────

async function fetchChart(data: ChartInput): Promise<NatalChart> {
  const res = await fetch('/api/astrology/chart', {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify(data),
  })
  if (!res.ok) throw new Error(await res.text())
  return res.json()
}

// ─── Birth data form ──────────────────────────────────────────────────────────

function BirthDataForm({
  onSubmit,
  loading,
}: {
  onSubmit: (d: ChartInput) => void
  loading: boolean
}) {
  const [birthDate, setBirthDate] = useState('')
  const [birthTime, setBirthTime] = useState('12:00')
  const [location, setLocation]   = useState<{ lat: number; lng: number } | null>(null)

  const canSubmit = Boolean(birthDate && location)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!canSubmit || !location) return
    onSubmit({ birthDate, birthTime, lat: location.lat, lng: location.lng })
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {/* Date + time row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-1.5">
          <SectionLabel>Date</SectionLabel>
          <input
            type="date"
            value={birthDate}
            onChange={(e) => setBirthDate(e.target.value)}
            required
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-violet-400/40 transition-colors"
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <SectionLabel className="flex items-center gap-1">
            <Clock size={9} /> Time
          </SectionLabel>
          <input
            type="time"
            value={birthTime}
            onChange={(e) => setBirthTime(e.target.value)}
            className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 text-xs text-white font-mono focus:outline-none focus:border-violet-400/40 transition-colors"
          />
        </div>
      </div>

      {/* Location */}
      <div className="flex flex-col gap-1.5">
        <SectionLabel className="flex items-center gap-1">
          <MapPin size={9} /> Birth Place
        </SectionLabel>
        <LocationSearch
          onSelect={(loc) => setLocation({ lat: loc.lat, lng: loc.lng })}
          placeholder="Search city, town, or address…"
        />
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={loading || !canSubmit}
        className="flex items-center justify-center gap-2 py-3 rounded-xl text-xs font-mono tracking-wider text-white bg-gradient-to-r from-violet-600/70 to-blue-600/70 border border-violet-400/20 hover:from-violet-600 hover:to-blue-600 transition-all disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer mt-1"
        style={{ boxShadow: '0 0 24px #8844ff1a' }}
      >
        {loading ? (
          <>
            <span className="w-3 h-3 rounded-full border-2 border-white/30 border-t-white animate-spin" />
            Calculating…
          </>
        ) : (
          <>Calculate Chart <ChevronRight size={12} /></>
        )}
      </button>

      {!canSubmit && (
        <p className="text-[10px] font-mono text-amber-600/60 text-center leading-relaxed">
          {!birthDate ? '↑ Enter a birth date to continue' : '↑ Search and select a birth location'}
        </p>
      )}

      <p className="text-[10px] font-mono text-slate-700 text-center leading-relaxed">
        JPL accuracy · Sun–Saturn &lt;1&prime; · Outer planets &lt;5&prime;
      </p>
    </form>
  )
}

// ─── Sun / Moon / Rising summary ─────────────────────────────────────────────

function BigThree({ chart }: { chart: NatalChart }) {
  const items = [
    { label: '☉ Sun',    value: chart.sunSign,    color: '#FFD700' },
    { label: '☽ Moon',   value: chart.moonSign,   color: '#C0C0E0' },
    { label: '↑ Rising', value: chart.risingSign, color: '#8899ff' },
  ]
  return (
    <div className="grid grid-cols-3 gap-2">
      {items.map(({ label, value, color }) => {
        const sign = ZODIAC_SIGNS.find((z) => z.name === value)
        return (
          <div key={label} className="flex flex-col items-center gap-1.5 p-2.5 rounded-xl bg-white/[0.03] border border-white/[0.06]">
            <span className="text-[9px] font-mono text-slate-600 uppercase tracking-wider">{label}</span>
            <span className="text-lg">{sign?.symbol}</span>
            <span className="text-[10px] font-mono font-semibold" style={{ color }}>{value}</span>
          </div>
        )
      })}
    </div>
  )
}

// ─── Planet row (Fragment — cells live directly in parent single-grid) ────────

function PlanetRow({ planet, last }: { planet: NatalChart['planets'][0]; last?: boolean }) {
  const cfg  = PLANETS_CONFIG.find((p) => p.name === planet.name)
  const sign = ZODIAC_SIGNS.find((z) => z.name === planet.sign)
  const row  = `py-1.5 flex items-center${last ? '' : ' border-b border-white/[0.04]'}`
  return (
    <>
      <span className={`${row} justify-center text-sm leading-none`} style={{ color: planet.color }}>
        {cfg?.symbol}
      </span>
      <span className={`${row} gap-1.5 text-xs font-mono text-slate-200`}>
        {planet.name}
        {planet.retrograde && <span className="text-[10px] text-orange-400/80">℞</span>}
      </span>
      <span className={`${row} gap-1 text-xs font-mono`} style={{ color: sign?.color }}>
        {sign?.symbol} {planet.sign}
      </span>
      {/* spacer — pushes house+deg to right edge */}
      <span className={row} />
      <span className={`${row} justify-center text-xs font-mono text-slate-400`}>
        H{planet.house}
      </span>
      <span className={`${row} justify-end text-xs font-mono text-slate-500 tabular-nums`}>
        {String(planet.degree).padStart(2, '0')}°{String(planet.minute).padStart(2, '0')}′
      </span>
    </>
  )
}

// ─── Detail tabs ──────────────────────────────────────────────────────────────

function DetailTabs({ chart }: { chart: NatalChart }) {
  const [active, setActive] = useState<DetailTab>('planets')

  const tabs: Array<{ id: DetailTab; label: string }> = [
    { id: 'planets', label: 'Planets' },
    { id: 'houses',  label: 'Houses'  },
    { id: 'aspects', label: 'Aspects' },
  ]

  return (
    <GlassPanel className="p-5 flex flex-col gap-3 flex-shrink-0">
      {/* Tab strip */}
      <div className="flex gap-1">
        {tabs.map(({ id, label }) => (
          <button type="button"
            key={id}
            onClick={() => setActive(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono tracking-wide uppercase transition-all cursor-pointer text-center ${
              active === id
                ? 'bg-violet-500/20 text-violet-300 border border-violet-400/25'
                : 'text-slate-500 hover:text-slate-300 border border-transparent'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div
        className="overflow-y-auto"
        style={{ maxHeight: '200px', scrollbarWidth: 'thin', scrollbarColor: '#ffffff14 transparent' }}
      >
        <AnimatePresence mode="wait">

          {active === 'planets' && (
            <motion.div key="planets"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
            >
              {/* Single grid — 6 cols: glyph | name | sign | 1fr-spacer | house | deg */}
              <div className="grid grid-cols-[1.5rem_max-content_minmax(7rem,max-content)_1fr_3rem_5rem] gap-x-4">
                {/* header */}
                <span />
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06]">Planet</span>
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06]">Sign</span>
                <span className="pb-2 border-b border-white/[0.06]" />
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06] text-center">House</span>
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06] text-right">Deg</span>
                {/* rows */}
                {chart.planets.map((p, i) => (
                  <PlanetRow key={p.name} planet={p} last={i === chart.planets.length - 1} />
                ))}
              </div>
            </motion.div>
          )}

          {active === 'houses' && (
            <motion.div key="houses"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
            >
              <div className="grid grid-cols-[2rem_minmax(7rem,max-content)_3.5rem_1fr] gap-x-4">
                {/* header */}
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06] text-center">#</span>
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06]">Sign</span>
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06] text-right">Cusp</span>
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06]">Planets</span>
                {/* rows */}
                {chart.houses.map((h, i) => {
                  const sign    = ZODIAC_SIGNS.find((z) => z.name === h.sign)
                  const angular = [1, 4, 7, 10].includes(h.number)
                  const row     = `py-1.5 flex items-center${i === chart.houses.length - 1 ? '' : ' border-b border-white/[0.04]'}`
                  return (
                    <Fragment key={h.number}>
                      <span className={`${row} justify-center text-xs font-mono ${angular ? 'text-violet-300 font-semibold' : 'text-slate-500'}`}>
                        {h.number}
                      </span>
                      <span className={`${row} gap-1 text-xs font-mono`} style={{ color: sign?.color }}>
                        {sign?.symbol} {h.sign}
                      </span>
                      <span className={`${row} justify-end text-xs font-mono text-slate-500 tabular-nums`}>
                        {String(Math.floor(h.cusp % 30)).padStart(2, '0')}°
                      </span>
                      <span className={`${row} text-xs font-mono text-slate-400 truncate`}>
                        {h.planets.length > 0 ? h.planets.join(', ') : '—'}
                      </span>
                    </Fragment>
                  )
                })}
              </div>
            </motion.div>
          )}

          {active === 'aspects' && (
            <motion.div key="aspects"
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.15, ease: EASE_OUT_EXPO }}
            >
              <div className="grid grid-cols-[1fr_minmax(6rem,max-content)_3.5rem] gap-x-4">
                {/* header */}
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06]">Planets</span>
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06] text-center">Aspect</span>
                <span className="pb-2 text-[9px] font-mono text-slate-600 uppercase tracking-wider border-b border-white/[0.06] text-right">Orb</span>
                {/* rows */}
                {chart.aspects.slice(0, 20).map((a, i) => {
                  const color = ASPECT_COLOR[a.type] ?? '#ffffff'
                  const p1    = PLANETS_CONFIG.find((c) => c.name === a.planet1)
                  const p2    = PLANETS_CONFIG.find((c) => c.name === a.planet2)
                  const row   = `py-1.5 flex items-center${i === Math.min(chart.aspects.length, 20) - 1 ? '' : ' border-b border-white/[0.04]'}`
                  return (
                    <Fragment key={i}>
                      <span className={`${row} text-xs font-mono text-slate-300`}>
                        {p1?.symbol} {a.planet1} · {p2?.symbol} {a.planet2}
                      </span>
                      <div className={`${row} justify-center`}>
                        <CosmicBadge color={color}>{a.type}</CosmicBadge>
                      </div>
                      <span className={`${row} justify-end text-xs font-mono text-slate-500 tabular-nums`}>
                        {a.orb.toFixed(1)}°
                      </span>
                    </Fragment>
                  )
                })}
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </GlassPanel>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AstrologyPage() {
  const { natalChart, setNatalChart, clearNatalChart } = useCosmicStore()

  const [loading,       setLoading]       = useState(false)
  const [error,         setError]         = useState<string | null>(null)
  const [sampleChart,   setSampleChart]   = useState<NatalChart | null>(null)
  const [sampleLoading, setSampleLoading] = useState(false)
  const [isUserChart,   setIsUserChart]   = useState(Boolean(natalChart))

  // Load a random sample chart on mount if user has no saved chart
  useEffect(() => {
    if (natalChart) { setIsUserChart(true); return }
    const seed = SAMPLE_BIRTHS[Math.floor(Math.random() * SAMPLE_BIRTHS.length)]
    setSampleLoading(true)
    fetchChart(seed)
      .then(setSampleChart)
      .catch(() => {})
      .finally(() => setSampleLoading(false))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const shuffleSample = useCallback(() => {
    const seed = SAMPLE_BIRTHS[Math.floor(Math.random() * SAMPLE_BIRTHS.length)]
    setSampleLoading(true)
    fetchChart(seed)
      .then(setSampleChart)
      .catch(() => {})
      .finally(() => setSampleLoading(false))
  }, [])

  const calculateChart = useCallback(async (data: ChartInput) => {
    setLoading(true)
    setError(null)
    try {
      const chart = await fetchChart(data)
      setNatalChart(chart)
      setIsUserChart(true)
    } catch {
      setError('Calculation failed. Check your birth data and try again.')
    } finally {
      setLoading(false)
    }
  }, [setNatalChart])

  const handleClear = useCallback(() => {
    clearNatalChart()
    setIsUserChart(false)
  }, [clearNatalChart])

  const displayChart = natalChart ?? sampleChart

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <CosmicHeader title="Astrology Engine" subtitle="Natal Chart · Transits · Synastry" />

      <div className="flex-1 overflow-hidden flex gap-5 p-5">

        {/* ── Left sidebar: form ───────────────────────────────── */}
        <div className="w-64 flex-shrink-0 flex flex-col gap-3 overflow-y-auto"
          style={{ scrollbarWidth: 'none' }}>

          <GlassPanel className="p-5 flex flex-col gap-4">
            <div className="flex items-center gap-2.5">
              <IconBadge icon={<Orbit size={13} className="text-violet-400" />} color="#8844ff" size="sm" />
              <div>
                <p className="text-sm font-display font-semibold text-white leading-tight">Birth Data</p>
                <p className="text-[10px] font-mono text-slate-600">Ephemeris Calculation</p>
              </div>
            </div>
            <CosmicDivider />
            <BirthDataForm onSubmit={calculateChart} loading={loading} />
          </GlassPanel>

          {/* Error */}
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
            >
              <GlassPanel variant="alert" animate={false} className="p-4">
                <p className="text-xs font-mono text-orange-300">⚠ {error}</p>
              </GlassPanel>
            </motion.div>
          )}

          {/* Sun / Moon / Rising — only for user's own chart */}
          {isUserChart && natalChart && (
            <motion.div
              initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
            >
              <GlassPanel className="p-5 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <CosmicBadge color="#44ff88">Your Chart</CosmicBadge>
                  <button type="button"
                    onClick={handleClear}
                    className="w-6 h-6 flex items-center justify-center rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer text-slate-500 hover:text-slate-300"
                    aria-label="Clear natal chart"
                  >
                    <RotateCcw size={11} />
                  </button>
                </div>
                <BigThree chart={natalChart} />
              </GlassPanel>
            </motion.div>
          )}

          {/* Accuracy note */}
          <div className="flex items-start gap-2 px-1">
            <Info size={10} className="text-slate-700 shrink-0 mt-0.5" />
            <p className="text-[10px] font-mono text-slate-700 leading-relaxed">
              Positions via astronomy-engine (JPL DE430). Sun–Saturn &lt;1 arcminute. Outer planets &lt;5 arcminutes.
            </p>
          </div>
        </div>

        {/* ── Right: chart + data tabs ─────────────────────────── */}
        <div className="flex-1 min-w-0 flex flex-col gap-3 overflow-hidden">

          {/* Chart — fills all available height */}
          <div className="flex-1 min-h-0 relative">
            <GlassPanel animate={false} className="h-full p-3 overflow-hidden">
              {(loading || sampleLoading) && !displayChart ? (
                /* Loading spinner while fetching any chart */
                <div className="w-full h-full flex items-center justify-center">
                  <span className="w-8 h-8 rounded-full border-2 border-white/10 border-t-violet-400 animate-spin" />
                </div>
              ) : loading ? (
                /* Recalculating — dim old chart + overlay spinner */
                <div className="relative w-full h-full">
                  <div className="opacity-30 pointer-events-none w-full h-full">
                    {displayChart && <NatalChartSVG chart={displayChart} />}
                  </div>
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                    <span className="w-8 h-8 rounded-full border-2 border-white/10 border-t-violet-400 animate-spin" />
                    <span className="text-xs font-mono text-slate-400">Calculating…</span>
                  </div>
                </div>
              ) : displayChart ? (
                <NatalChartSVG chart={displayChart} />
              ) : null}

              {/* Sample chart label + shuffle */}
              {!isUserChart && displayChart && (
                <div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-2 pointer-events-none">
                  <div className="flex items-center gap-2 bg-black/50 border border-white/[0.06] rounded-full px-3 py-1.5 pointer-events-auto">
                    <span className="text-[10px] font-mono text-slate-500 tracking-wider uppercase">
                      Sample chart
                    </span>
                    <button
                      type="button"
                      onClick={shuffleSample}
                      disabled={sampleLoading}
                      className="text-slate-500 hover:text-slate-300 transition-colors cursor-pointer disabled:opacity-30"
                      aria-label="Shuffle sample chart"
                    >
                      <Shuffle size={10} />
                    </button>
                  </div>
                </div>
              )}
            </GlassPanel>
          </div>

          {/* Data tabs — fixed height below chart */}
          {displayChart && <DetailTabs chart={displayChart} />}
        </div>

      </div>
    </div>
  )
}
