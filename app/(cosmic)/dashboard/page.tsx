/**
 * Dashboard — mission-control overview.
 *
 * Data sources (all server-cached):
 *   /api/nasa/apod       → NASA Astronomy Picture of the Day
 *   /api/noaa/weather    → NOAA K-index, solar flares, solar wind
 *   /api/noaa/moon       → Moon phase (astronomy-engine, JPL accuracy)
 *   /api/ai/narrative    → Streaming GPT-4o cosmic briefing
 */

'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Zap, Activity, Moon, Satellite, Eye, TrendingUp, type LucideProps } from 'lucide-react'
import { CosmicHeader } from '@/components/cosmic/CosmicHeader'
import { GlassPanel, CosmicBadge, CosmicDivider, PulsingDot } from '@/components/ui/GlassPanel'
import { SectionLabel, DataRow, IconBadge } from '@/components/ui/Primitives'
import { useCosmicStore } from '@/store'
import { getKpLevel, getFlareColor, iconGlow, EASE_OUT_EXPO } from '@/lib/design'
import type { APODData } from '@/types'

// ─── Metric card ──────────────────────────────────────────────────────────────

function MetricCard({
  icon: Icon,
  label,
  value,
  sub,
  color,
  alert,
}: {
  icon: React.FC<LucideProps>
  label: string
  value: string
  sub?: string
  color: string
  alert?: boolean
}) {
  return (
    <GlassPanel className="p-8 flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <IconBadge icon={<Icon size={16} color={color} />} color={color} />
        {alert && <PulsingDot color={color} />}
      </div>
      <div className="flex flex-col gap-1.5">
        <SectionLabel>{label}</SectionLabel>
        <span
          className="text-2xl font-display font-bold text-white leading-none"
          style={{ textShadow: `0 0 20px ${color}55` }}
        >
          {value}
        </span>
        {sub && <span className="text-xs font-mono text-slate-500">{sub}</span>}
      </div>
    </GlassPanel>
  )
}

// ─── K-index bar chart ────────────────────────────────────────────────────────

/** 48-hour geomagnetic K-index history rendered as a bar chart. */
function KpChart({ data }: { data: Array<{ time: string; kp: number }> }) {
  if (!data.length) {
    return <div className="h-16 flex items-center justify-center text-xs font-mono text-slate-600">Loading telemetry…</div>
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-end gap-px h-16">
        {data.slice(-48).map((d, i) => {
          const { color } = getKpLevel(d.kp)
          return (
            <motion.div
              key={i}
              className="flex-1 min-w-[2px] rounded-t-sm"
              style={{ backgroundColor: color, opacity: 0.7 }}
              initial={{ height: 0 }}
              animate={{ height: `${(d.kp / 9) * 100}%` }}
              transition={{ delay: i * 0.006, duration: 0.25, ease: EASE_OUT_EXPO }}
            />
          )
        })}
      </div>
      <div className="flex justify-between">
        <span className="text-xs font-mono text-slate-600">48h ago</span>
        <span className="text-xs font-mono text-slate-600">Now</span>
      </div>
    </div>
  )
}

// ─── Solar flare log ──────────────────────────────────────────────────────────

/** NOAA X/M/C-class solar flare event list. */
function FlareLog({
  flares,
}: {
  flares: Array<{ classType: string; beginTime: string; peakTime?: string }>
}) {
  if (!flares.length) {
    return (
      <div className="flex items-center justify-center py-6">
        <span className="text-xs font-mono text-slate-600">No active flares detected</span>
      </div>
    )
  }

  return (
    <div className="flex flex-col divide-y divide-white/[0.05]">
      {flares.slice(0, 4).map((flare, i) => {
        const color = getFlareColor(flare.classType)
        return (
          <div key={i} className="flex items-center gap-3 py-3 first:pt-0 last:pb-0">
            <CosmicBadge color={color}>{flare.classType}</CosmicBadge>
            <div className="flex flex-col flex-1 min-w-0">
              <span className="text-xs font-mono text-slate-300 truncate">
                {new Date(flare.beginTime).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' })}
              </span>
              {flare.peakTime && (
                <span className="text-xs font-mono text-slate-500">
                  Peak {new Date(flare.peakTime).toLocaleTimeString(undefined, { timeStyle: 'short' })}
                </span>
              )}
            </div>
            <div className="w-1.5 h-1.5 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: color }} />
          </div>
        )
      })}
    </div>
  )
}

// ─── AI narrative hook ────────────────────────────────────────────────────────

function useCosmicNarrative(
  kpIndex?: number,
  moonPhase?: string,
  flareCount?: number,
  latestFlare?: string,
) {
  const [text, setText]           = useState('')
  const [streaming, setStreaming] = useState(false)

  useEffect(() => {
    if (kpIndex == null) return

    const stream = async () => {
      try {
        setStreaming(true)
        setText('')
        const res = await fetch('/api/ai/narrative', {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            kpIndex,
            moonPhase,
            solarActivity: flareCount
              ? `${flareCount} recent flares, latest class ${latestFlare}`
              : 'calm',
          }),
        })
        const reader  = res.body?.getReader()
        const decoder = new TextDecoder()
        if (!reader) return

        let full = ''
        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          full += decoder.decode(value, { stream: true })
          setText(full)
        }
      } catch {
        setText('The cosmos maintains its eternal rhythm, beyond current telemetry.')
      } finally {
        setStreaming(false)
      }
    }

    stream()
  }, [kpIndex, moonPhase, flareCount, latestFlare])

  return { text, streaming }
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function DashboardPage() {
  const { spaceWeather, moonPhase, issPosition, natalChart } = useCosmicStore()
  const [apod, setApod] = useState<APODData | null>(null)

  const latestFlare = spaceWeather?.flares[0]
  const { text: narrative, streaming } = useCosmicNarrative(
    spaceWeather?.kpIndex,
    moonPhase?.phase,
    spaceWeather?.flares.length,
    latestFlare?.classType,
  )

  useEffect(() => {
    fetch('/api/nasa/apod').then((r) => r.json()).then(setApod).catch(() => null)
  }, [])

  const kp      = spaceWeather?.kpIndex ?? 0
  const kpLevel = getKpLevel(kp)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <CosmicHeader title="Mission Control" subtitle="COSMOS Intelligence Dashboard" />

      <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-5">

        {/* AI Cosmic Narrative */}
        <GlassPanel variant="transcendent" glow glowColor="#8844ff" className="p-8">
          <div className="flex items-start gap-4">
            <IconBadge
              icon={<Eye size={16} className="text-violet-400" />}
              color="#8844ff"
            />
            <div className="flex flex-col gap-2 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <SectionLabel>Cosmic Intelligence Briefing</SectionLabel>
                {streaming && <PulsingDot color="#8844ff" />}
              </div>
              <p className="text-sm font-sans text-slate-300 leading-relaxed">
                {narrative || (
                  <span className="text-slate-500 animate-pulse">Synthesizing cosmic data streams…</span>
                )}
                {streaming && narrative && (
                  <span className="inline-block w-0.5 h-4 bg-violet-400 ml-0.5 animate-pulse align-middle" />
                )}
              </p>
            </div>
          </div>
        </GlassPanel>

        {/* Metric strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            icon={Zap}
            label="K-Index"
            value={kp.toFixed(1)}
            sub={kpLevel.label}
            color={kpLevel.color}
            alert={kp >= 5}
          />
          <MetricCard
            icon={Moon}
            label="Moon Phase"
            value={moonPhase?.emoji ?? '🌑'}
            sub={moonPhase ? `${moonPhase.illumination}% illuminated` : undefined}
            color="#8899ff"
          />
          <MetricCard
            icon={Activity}
            label="Solar Flares"
            value={String(spaceWeather?.flares.length ?? 0)}
            sub="Last 30 days"
            color="#ff8844"
            alert={(spaceWeather?.flares.length ?? 0) > 0}
          />
          <MetricCard
            icon={Satellite}
            label="ISS Altitude"
            value={`${issPosition?.altitude ?? 408} km`}
            sub={issPosition
              ? `${issPosition.latitude.toFixed(2)}°, ${issPosition.longitude.toFixed(2)}°`
              : 'Tracking…'}
            color="#44ccff"
          />
        </div>

        {/* K-index chart + Flare log */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <GlassPanel className="p-8 lg:col-span-2 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <SectionLabel>Geomagnetic Activity</SectionLabel>
                <p className="text-sm font-display text-white font-semibold">K-Index · 48h History</p>
              </div>
              <CosmicBadge color={kpLevel.color}>{kpLevel.label}</CosmicBadge>
            </div>
            <KpChart data={spaceWeather?.kpForecast ?? []} />
          </GlassPanel>

          <GlassPanel className="p-8 flex flex-col gap-4">
            <div className="flex items-start justify-between">
              <div className="flex flex-col gap-1">
                <SectionLabel>Solar Events</SectionLabel>
                <p className="text-sm font-display text-white font-semibold">Flare Log</p>
              </div>
              {(spaceWeather?.flares.length ?? 0) > 0 && <PulsingDot color="#ff8844" />}
            </div>
            <FlareLog flares={spaceWeather?.flares ?? []} />
          </GlassPanel>
        </div>

        {/* APOD + Lunar panel */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {apod && (
            <GlassPanel className="p-8 lg:col-span-2 flex flex-col gap-4">
              <SectionLabel>Astronomy Picture of the Day</SectionLabel>
              <div className="flex gap-4">
                {apod.media_type === 'image' && (
                  <div className="shrink-0 w-28 h-20 rounded-xl overflow-hidden border border-white/[0.08]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={apod.url} alt={apod.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="flex flex-col gap-2 min-w-0">
                  <p className="text-sm font-display font-semibold text-white leading-snug">{apod.title}</p>
                  <p className="text-xs font-sans text-slate-400 leading-relaxed line-clamp-3">{apod.explanation}</p>
                  {apod.copyright && (
                    <span className="text-xs font-mono text-slate-600">© {apod.copyright}</span>
                  )}
                </div>
              </div>
            </GlassPanel>
          )}

          {moonPhase && (
            <GlassPanel className="p-8 flex flex-col gap-4">
              <SectionLabel>Lunar Status</SectionLabel>
              <div className="text-5xl text-center py-1">{moonPhase.emoji}</div>
              <CosmicDivider />
              <div className="flex flex-col gap-3">
                {[
                  { label: 'Phase',        value: moonPhase.phase },
                  { label: 'Illumination', value: `${moonPhase.illumination}%` },
                  { label: 'Age',          value: `${moonPhase.age}d` },
                  { label: 'Distance',     value: `${moonPhase.distance.toLocaleString()} km` },
                  { label: 'Next Full',    value: new Date(moonPhase.nextFullMoon).toLocaleDateString() },
                ].map((row) => (
                  <DataRow key={row.label} label={row.label} value={row.value} />
                ))}
              </div>
            </GlassPanel>
          )}
        </div>

        {/* CTA: generate natal chart */}
        {!natalChart && (
          <GlassPanel variant="bright" className="p-8">
            <div className="flex items-center gap-5">
              <IconBadge
                icon={<TrendingUp size={16} className="text-violet-400" />}
                color="#8844ff"
                size="lg"
              />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-display font-semibold text-white">Complete Your Cosmic Profile</p>
                <p className="text-xs font-sans text-slate-400 mt-1 leading-relaxed">
                  Calculate your natal chart to unlock AI insights, compatibility matching, and your procedural personality world.
                </p>
              </div>
              <a
                href="/astrology"
                className="shrink-0 px-5 py-2.5 rounded-xl text-xs font-mono tracking-wider text-white border border-violet-400/30 bg-violet-500/10 hover:bg-violet-500/20 transition-colors whitespace-nowrap cursor-pointer text-center"
              >
                Generate Chart →
              </a>
            </div>
          </GlassPanel>
        )}
      </div>
    </div>
  )
}
