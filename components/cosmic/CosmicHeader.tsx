/**
 * CosmicHeader — top bar shared across all cosmic routes.
 *
 * Shows page title, live NOAA indicators (K-index, moon phase, flare alert),
 * a notification badge, and optional per-page action slots.
 */

'use client'

import { motion } from 'framer-motion'
import { Bell, Settings } from 'lucide-react'
import { useCosmicStore } from '@/store'
import { GlassPanel, PulsingDot } from '@/components/ui/GlassPanel'
import { SectionLabel, StatusPill } from '@/components/ui/Primitives'
import { getKpLevel } from '@/lib/design'

// ─── K-index bar ──────────────────────────────────────────────────────────────

function KpBar({ kp }: { kp: number }) {
  const { color, label } = getKpLevel(kp)
  const fillPercent = Math.min((kp / 9) * 100, 100)

  return (
    <div className="flex items-center gap-2.5">
      <SectionLabel>Kp</SectionLabel>
      <div className="w-20 h-1.5 rounded-full bg-white/[0.08] overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: color }}
          initial={{ width: 0 }}
          animate={{ width: `${fillPercent}%` }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />
      </div>
      <span className="text-xs font-mono tabular-nums" style={{ color }}>
        {kp.toFixed(1)}
      </span>
      <span className="text-xs font-mono text-slate-500 hidden xl:block">{label}</span>
    </div>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

interface CosmicHeaderProps {
  title: string
  subtitle?: string
  actions?: React.ReactNode
}

export function CosmicHeader({ title, subtitle, actions }: CosmicHeaderProps) {
  const { spaceWeather, moonPhase, feedItems } = useCosmicStore()

  const criticalCount = feedItems.filter((f) => f.severity === 'critical').length
  const latestFlare   = spaceWeather?.flares[0]

  return (
    <GlassPanel
      animate={false}
      variant="dark"
      className="rounded-none border-b border-white/[0.06] px-6 py-3.5 flex items-center gap-6"
    >
      {/* Page identity */}
      <div className="flex flex-col min-w-0 shrink-0">
        <motion.h1
          key={title}
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="text-sm font-display font-bold text-white tracking-widest uppercase leading-none"
        >
          {title}
        </motion.h1>
        {subtitle && (
          <p className="text-xs font-mono text-slate-500 tracking-wide mt-1 truncate">{subtitle}</p>
        )}
      </div>

      {/* Live telemetry strip */}
      <div className="flex-1 flex items-center justify-center gap-6 overflow-hidden">
        {spaceWeather && <KpBar kp={spaceWeather.kpIndex} />}

        {moonPhase && (
          <div className="hidden sm:flex items-center gap-2">
            <span className="text-base leading-none">{moonPhase.emoji}</span>
            <div className="flex flex-col leading-none gap-1">
              <span className="text-xs font-mono text-slate-300 tracking-wide leading-none">
                {moonPhase.phase}
              </span>
              <span className="text-xs font-mono text-slate-500">
                {moonPhase.illumination}% lit
              </span>
            </div>
          </div>
        )}

        {latestFlare && (
          <StatusPill
            label={`${latestFlare.classType} Flare`}
            color="#ff8844"
            pulse
            className="hidden md:flex"
          />
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        {actions}

        <button type="button"
          className="relative w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/[0.06] transition-colors cursor-pointer"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-slate-400" />
          {criticalCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-red-400" />
          )}
        </button>

        <button type="button"
          className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/[0.06] transition-colors cursor-pointer"
          aria-label="Settings"
        >
          <Settings className="w-4 h-4 text-slate-400" />
        </button>
      </div>
    </GlassPanel>
  )
}
