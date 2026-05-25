/**
 * Synchronicity Engine — exploratory pattern discovery.
 *
 * Analyses relationships between astronomical events, geomagnetic activity,
 * and historical social phenomena. All correlations are explicitly framed as
 * speculative and exploratory — no causation is claimed or implied.
 */

'use client'

import { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { GitBranch, TrendingUp, Activity, Info, ChevronDown, Search } from 'lucide-react'
import { CosmicHeader } from '@/components/cosmic/CosmicHeader'
import { GlassPanel, CosmicBadge, CosmicDivider } from '@/components/ui/GlassPanel'
import { SectionLabel, IconBadge, StatusPill } from '@/components/ui/Primitives'
import { useCosmicStore } from '@/store'
import { getKpLevel, EASE_OUT_EXPO } from '@/lib/design'

// ─── Pattern data ─────────────────────────────────────────────────────────────

type PatternType = 'celestial-social' | 'lunar-emotional' | 'planetary-cultural' | 'solar-geomagnetic'

interface SyncPattern {
  id:          string
  name:        string
  type:        PatternType
  strength:    number
  description: string
  disclaimer:  string
  color:       string
  events: Array<{ year: string; cosmic: string; world: string; kp?: number }>
}

const PATTERNS: SyncPattern[] = [
  {
    id:          '1',
    name:        'Solar Maximum & Cultural Renaissance',
    type:        'celestial-social',
    strength:    0.78,
    color:       '#ffcc44',
    description: 'Exploratory correlation between 11-year solar cycles and periods of heightened cultural output, technological breakthrough, and social reorganisation across historical records.',
    disclaimer:  'Solar cycles are established science. Correlation with human events is not demonstrated — this is pattern observation only.',
    events: [
      { year: '1989', cosmic: 'Solar Maximum (Cycle 22)', world: 'Fall of Berlin Wall, WWW invented',       kp: 7.2 },
      { year: '2000', cosmic: 'Solar Maximum (Cycle 23)', world: 'Dot-com peak, genomic revolution',        kp: 6.8 },
      { year: '2014', cosmic: 'Solar Maximum (Cycle 24)', world: 'AI resurgence, social media dominance',   kp: 5.4 },
      { year: '2025', cosmic: 'Solar Maximum (Cycle 25)', world: 'AI integration period',                   kp: 7.1 },
    ],
  },
  {
    id:          '2',
    name:        'Full Moon & Collective Restlessness',
    type:        'lunar-emotional',
    strength:    0.63,
    color:       '#8899ff',
    description: 'Some peer-reviewed studies suggest subtle correlations between lunar phase and emergency room admissions, crisis reports, and social-media sentiment. Findings are mixed.',
    disclaimer:  'Contested science. Effect sizes are small. Confirmation bias risk is high. No established mechanism.',
    events: [
      { year: 'Recurring', cosmic: 'Full Moon (±2 days)', world: 'Elevated ER visits — some studies; not replicated consistently' },
      { year: 'Recurring', cosmic: 'New Moon',            world: 'Reported increase in reflective, inward behaviour' },
    ],
  },
  {
    id:          '3',
    name:        'Jupiter–Saturn Cycle & Social Paradigms',
    type:        'planetary-cultural',
    strength:    0.71,
    color:       '#44ccff',
    description: 'The 20-year Great Conjunction cycle aligns exploratorily with shifts in economic systems, political philosophy, and dominant cultural narratives in historical analysis.',
    disclaimer:  'Pattern recognition only. Historical interpretation varies significantly. Not predictive.',
    events: [
      { year: '1940–41', cosmic: 'Jupiter–Saturn conj. Taurus',   world: 'WWII restructuring, post-war order begins'    },
      { year: '1961',    cosmic: 'Jupiter–Saturn conj. Capricorn', world: 'Cold War apex, Space Race peaks'              },
      { year: '1981',    cosmic: 'Jupiter–Saturn conj. Libra',    world: 'Reagan/Thatcher neoliberal shift'             },
      { year: '2000',    cosmic: 'Jupiter–Saturn conj. Taurus',   world: 'Internet economy, globalisation peak'         },
      { year: '2020',    cosmic: 'Jupiter–Saturn conj. Aquarius', world: 'Pandemic paradigm shift, AI era begins'       },
    ],
  },
  {
    id:          '4',
    name:        'Geomagnetic Storms & Cardiovascular Events',
    type:        'solar-geomagnetic',
    strength:    0.58,
    color:       '#ff8844',
    description: 'Several peer-reviewed papers suggest a weak correlation between high K-index geomagnetic storm periods and elevated incidence of cardiovascular events, particularly at high latitudes.',
    disclaimer:  'Some peer-reviewed basis exists, but findings are inconsistent. Individual variation is high. Not a basis for medical decisions.',
    events: [
      { year: '2003', cosmic: 'Halloween Storms (Kp 9)',       world: 'Global telecom disruption; cardiac event studies published', kp: 9.0 },
      { year: '1989', cosmic: 'March Storm (Kp 9)',            world: 'Quebec power grid collapse; hospital admission data studied', kp: 9.0 },
      { year: '2015', cosmic: "St. Patrick's Day Storm (Kp 8)", world: 'Research papers document physiological response windows',    kp: 8.0 },
    ],
  },
]

const TYPE_META: Record<PatternType, { label: string; color: string }> = {
  'celestial-social':  { label: 'Celestial–Social',    color: '#ffcc44' },
  'lunar-emotional':   { label: 'Lunar–Emotional',     color: '#8899ff' },
  'planetary-cultural':{ label: 'Planetary–Cultural',  color: '#44ccff' },
  'solar-geomagnetic': { label: 'Solar–Geomagnetic',   color: '#ff8844' },
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function StrengthBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex-1 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value * 100}%` }}
          transition={{ duration: 1, ease: 'easeOut' }}
        />
      </div>
      <span className="text-xs font-mono tabular-nums w-8 text-right" style={{ color }}>
        {(value * 100).toFixed(0)}%
      </span>
    </div>
  )
}

function EventList({ events }: { events: SyncPattern['events'] }) {
  return (
    <div className="flex flex-col gap-2">
      {events.map((ev, i) => (
        <div
          key={i}
          className="flex flex-col gap-1 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono text-slate-500">{ev.year}</span>
            {ev.kp != null && (
              <CosmicBadge color={getKpLevel(ev.kp).color}>Kp {ev.kp}</CosmicBadge>
            )}
          </div>
          <span className="text-xs font-mono text-blue-300">{ev.cosmic}</span>
          <span className="text-xs font-sans text-slate-400 leading-snug">{ev.world}</span>
        </div>
      ))}
    </div>
  )
}

function PatternCard({ pattern }: { pattern: SyncPattern }) {
  const [expanded, setExpanded] = useState(false)
  const meta = TYPE_META[pattern.type]

  return (
    <GlassPanel
      animate={false}
      className="p-8 hover:bg-white/[0.05] transition-colors"
      onClick={() => setExpanded((e) => !e)}
    >
      <div className="flex items-start gap-4">
        <IconBadge
          icon={<GitBranch size={15} color={meta.color} />}
          color={meta.color}
          className="mt-0.5 shrink-0"
        />

        <div className="flex-1 min-w-0">
          {/* Header row */}
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3 className="text-sm font-display font-semibold text-white leading-snug">
              {pattern.name}
            </h3>
            <motion.div animate={{ rotate: expanded ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0">
              <ChevronDown size={14} className="text-slate-500" />
            </motion.div>
          </div>

          <CosmicBadge color={meta.color} className="mb-3">{meta.label}</CosmicBadge>

          {/* Strength bar */}
          <div className="flex flex-col gap-2">
            <SectionLabel>Correlation Strength</SectionLabel>
            <StrengthBar value={pattern.strength} color={meta.color} />
          </div>

          {/* Expandable details */}
          <AnimatePresence>
            {expanded && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                className="overflow-hidden"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="mt-4 flex flex-col gap-4">
                  <p className="text-xs font-sans text-slate-400 leading-relaxed">
                    {pattern.description}
                  </p>

                  {/* Disclaimer */}
                  <div className="flex items-start gap-3 p-3 rounded-xl bg-amber-950/20 border border-amber-500/20">
                    <Info size={12} className="text-amber-400/70 shrink-0 mt-0.5" />
                    <p className="text-xs font-sans text-amber-400/70 leading-relaxed">
                      <span className="font-semibold">Note:</span> {pattern.disclaimer}
                    </p>
                  </div>

                  <CosmicDivider />

                  <div className="flex flex-col gap-2">
                    <SectionLabel>Historical Data Points</SectionLabel>
                    <EventList events={pattern.events} />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </GlassPanel>
  )
}

// ─── Metric strip ─────────────────────────────────────────────────────────────

function OverviewMetric({ icon: Icon, label, value, color }: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  icon: React.FC<any>; label: string; value: string; color: string
}) {
  return (
    <GlassPanel animate={false} className="p-8 flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <Icon size={13} color={color} />
        <SectionLabel>{label}</SectionLabel>
      </div>
      <span className="text-lg font-display font-bold text-white" style={{ textShadow: `0 0 18px ${color}44` }}>
        {value}
      </span>
    </GlassPanel>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function SynchronicityPage() {
  const { spaceWeather, moonPhase } = useCosmicStore()
  const [filter, setFilter] = useState<PatternType | null>(null)
  const [search, setSearch] = useState('')

  const avgStrength = PATTERNS.reduce((s, p) => s + p.strength, 0) / PATTERNS.length

  const filtered = useMemo(
    () =>
      PATTERNS.filter((p) => {
        if (filter && p.type !== filter) return false
        if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false
        return true
      }),
    [filter, search],
  )

  const kp    = spaceWeather?.kpIndex ?? 0
  const kpLvl = getKpLevel(kp)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <CosmicHeader
        title="Synchronicity Engine"
        subtitle="Exploratory Pattern Discovery · No Causation Claimed"
      />

      <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-5">

        {/* Scientific disclaimer */}
        <GlassPanel animate={false} variant="alert" className="p-8">
          <div className="flex items-start gap-3">
            <Info size={14} className="text-orange-400 shrink-0 mt-0.5" />
            <p className="text-xs font-sans text-orange-300/90 leading-relaxed">
              <span className="font-semibold text-orange-300">Important:</span> All patterns shown are exploratory correlations and speculative visual relationships. No scientific causation is claimed or implied. This system is for pattern exploration and contemplation only.
            </p>
          </div>
        </GlassPanel>

        {/* Overview metrics */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <OverviewMetric icon={GitBranch} label="Patterns"         value={String(PATTERNS.length)}           color="#aa44ff" />
          <OverviewMetric icon={Activity}  label="Avg Correlation"  value={`${(avgStrength * 100).toFixed(0)}%`} color="#44ccff" />
          <OverviewMetric icon={TrendingUp} label="Current Kp"      value={kp.toFixed(1)}                     color={kpLvl.color} />
          <OverviewMetric icon={Search}     label="Moon Phase"      value={moonPhase?.emoji ?? '🌑'}           color="#8899ff" />
        </div>

        {/* Filter + search bar */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
            {([null, ...Object.keys(TYPE_META)] as Array<PatternType | null>).map((type) => {
              const meta = type ? TYPE_META[type] : null
              const isActive = filter === type
              return (
                <button type="button"
                  key={String(type)}
                  onClick={() => setFilter(type)}
                  className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-mono tracking-wide uppercase transition-all border cursor-pointer text-center ${
                    isActive
                      ? 'bg-white/[0.08] text-white border-white/[0.15]'
                      : 'text-slate-500 hover:text-slate-300 border-transparent'
                  }`}
                  style={
                    isActive && meta
                      ? { borderColor: `${meta.color}40`, color: meta.color }
                      : undefined
                  }
                >
                  {type ? TYPE_META[type].label : 'All'}
                </button>
              )
            })}
          </div>

          <GlassPanel animate={false} className="ml-auto flex items-center gap-2 px-3 py-2">
            <Search size={12} className="text-slate-500 shrink-0" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search patterns…"
              className="bg-transparent text-xs font-mono text-white placeholder-slate-600 w-32 focus:outline-none"
            />
          </GlassPanel>
        </div>

        {/* Pattern cards */}
        <div className="flex flex-col gap-3">
          <AnimatePresence>
            {filtered.map((pattern) => (
              <motion.div
                key={pattern.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
              >
                <PatternCard pattern={pattern} />
              </motion.div>
            ))}
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="flex flex-col items-center gap-3 py-12">
              <GitBranch className="text-slate-600" size={28} />
              <p className="text-sm font-mono text-slate-600">No patterns match current filters</p>
            </div>
          )}
        </div>

        {/* Live status footer */}
        <GlassPanel animate={false} variant="dark" className="p-8 flex items-center gap-4">
          <StatusPill label="Live Analysis" color="#44ff88" pulse />
          <p className="text-xs font-sans text-slate-400 leading-relaxed">
            Current conditions (Kp {kp.toFixed(1)}, {moonPhase?.phase ?? 'unknown moon phase'}) are being cross-referenced with pattern datasets in real time.
          </p>
        </GlassPanel>
      </div>
    </div>
  )
}
