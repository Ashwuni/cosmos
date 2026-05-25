/**
 * Feed — Cosmic Intelligence Feed.
 *
 * Aggregates live NOAA space-weather events, moon phase, and planetary transits.
 * Each card expands to show an AI-generated analysis. All interpretations are
 * explicitly labelled; no astrological claim is presented as scientific fact.
 */

'use client'

import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Radio, ChevronDown, Filter, RefreshCw,
  Zap, Moon, Globe2, AlertTriangle, Brain,
  type LucideProps,
} from 'lucide-react'
import { CosmicHeader } from '@/components/cosmic/CosmicHeader'
import { GlassPanel, CosmicBadge, PulsingDot } from '@/components/ui/GlassPanel'
import { SectionLabel, StatusPill, EmptyState } from '@/components/ui/Primitives'
import { useCosmicStore } from '@/store'
import { buildFeed } from '@/lib/feed/builder'
import { SEVERITY_COLOR, EASE_OUT_EXPO } from '@/lib/design'
import { timeAgo } from '@/lib/utils'
import type { CosmicFeedItem } from '@/types'

// ─── Constants ────────────────────────────────────────────────────────────────

const FEED_ICONS: Record<string, React.FC<LucideProps>> = {
  transit:    Globe2,
  weather:    Zap,
  asteroid:   AlertTriangle,
  moon:       Moon,
  ai_insight: Brain,
  sync_event: Radio,
}

const FILTER_OPTIONS = [
  { label: 'All',      value: null,         color: undefined     },
  { label: 'Critical', value: 'critical',   color: '#ff4444'     },
  { label: 'Weather',  value: 'weather',    color: '#ffdd44'     },
  { label: 'Lunar',    value: 'moon',       color: '#8899ff'     },
  { label: 'AI',       value: 'ai_insight', color: '#aa44ff'     },
  { label: 'Transits', value: 'transit',    color: '#44ccff'     },
] as const

type FilterValue = typeof FILTER_OPTIONS[number]['value']

// ─── Feed card ────────────────────────────────────────────────────────────────

function FeedCard({ item, onExpand }: { item: CosmicFeedItem; onExpand: () => void }) {
  const Icon  = FEED_ICONS[item.type] ?? Radio
  const color = SEVERITY_COLOR[item.severity] ?? '#44ccff'

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 14, scale: 0.98 }}
      animate={{ opacity: 1, y: 0,  scale: 1    }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
    >
      <GlassPanel
        animate={false}
        variant={
          item.severity === 'critical'     ? 'alert'        :
          item.severity === 'transcendent' ? 'transcendent' : 'default'
        }
        className="p-8 hover:bg-white/[0.06] transition-colors"
        onClick={onExpand}
        style={item.expanded ? { borderColor: `${color}40` } : undefined}
      >
        <div className="flex items-start gap-4">
          {/* Icon */}
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
            style={{
              backgroundColor: `${color}18`,
              boxShadow: item.severity !== 'info' ? `0 0 14px ${color}30` : 'none',
            }}
          >
            <Icon size={16} color={color} />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-3 mb-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="text-sm font-display font-medium text-white/90 leading-snug">
                  {item.title}
                </span>
                {item.severity !== 'info' && (
                  <CosmicBadge color={color}>{item.severity}</CosmicBadge>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-xs font-mono text-slate-500">{timeAgo(item.timestamp)}</span>
                <motion.div animate={{ rotate: item.expanded ? 180 : 0 }} transition={{ duration: 0.2 }}>
                  <ChevronDown size={13} className="text-slate-500" />
                </motion.div>
              </div>
            </div>

            <p className="text-xs font-sans text-slate-400 leading-relaxed line-clamp-2">
              {item.content}
            </p>

            {item.tags.length > 0 && (
              <div className="flex gap-2 mt-2.5 flex-wrap">
                {item.tags.slice(0, 4).map((tag) => (
                  <span key={tag} className="text-xs font-mono text-slate-600">#{tag}</span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Expanded AI analysis */}
        <AnimatePresence>
          {item.expanded && item.streamContent && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.28 }}
              className="overflow-hidden"
            >
              <div className="mt-4 pt-4 border-t border-white/[0.08]">
                <div className="flex items-center gap-2 mb-3">
                  <Brain size={12} color={color} />
                  <SectionLabel style={{ color }} className="normal-case tracking-normal">
                    AI Analysis
                  </SectionLabel>
                </div>
                <p className="text-xs font-sans text-slate-300 leading-relaxed">
                  {item.streamContent}
                </p>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </GlassPanel>
    </motion.article>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function FeedPage() {
  const { spaceWeather, moonPhase, feedItems, setFeedItems, expandFeedItem } = useCosmicStore()
  const [filter, setFilter] = useState<FilterValue>(null)

  // Rebuild feed when space-weather data changes
  useEffect(() => {
    if (spaceWeather || moonPhase) {
      setFeedItems(buildFeed(spaceWeather, moonPhase))
    }
  // Re-run only on meaningful value changes, not reference changes
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spaceWeather?.kpIndex, moonPhase?.phase])

  const refresh = useCallback(() => {
    setFeedItems(buildFeed(spaceWeather, moonPhase))
  }, [spaceWeather, moonPhase, setFeedItems])

  const filtered = filter == null
    ? feedItems
    : feedItems.filter((f) => f.type === filter || f.severity === filter)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <CosmicHeader
        title="Cosmic Intelligence Feed"
        subtitle="Planetary · Solar · Lunar · AI Events"
        actions={
          <button type="button"
            onClick={refresh}
            className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/[0.06] transition-colors cursor-pointer"
            aria-label="Refresh feed"
          >
            <RefreshCw size={13} className="text-slate-400" />
          </button>
        }
      />

      {/* Filter bar */}
      <div className="px-6 py-3 flex items-center gap-3 border-b border-white/[0.05] shrink-0">
        <Filter size={12} className="text-slate-600 shrink-0" />

        <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
          {FILTER_OPTIONS.map(({ label, value, color }) => {
            const isActive = filter === value
            return (
              <button type="button"
                key={String(value)}
                onClick={() => setFilter(value)}
                className={`shrink-0 px-3 py-1.5 rounded-lg text-xs font-mono tracking-wide uppercase transition-all border cursor-pointer text-center ${
                  isActive
                    ? 'bg-white/[0.08] text-white border-white/[0.15]'
                    : 'text-slate-500 hover:text-slate-300 border-transparent hover:border-white/[0.06]'
                }`}
                style={isActive && color ? { borderColor: `${color}40`, color } : undefined}
              >
                {label}
              </button>
            )
          })}
        </div>

        <div className="ml-auto shrink-0">
          <StatusPill label="Live" color="#44ff88" pulse />
        </div>
      </div>

      {/* Feed */}
      <div className="flex-1 overflow-y-auto p-8 flex flex-col gap-3">
        {filtered.length === 0 ? (
          <EmptyState
            icon={<Radio size={28} />}
            title="Scanning cosmic frequencies…"
            description="Feed populates once space-weather data loads. Check your connection if this persists."
          />
        ) : (
          <AnimatePresence>
            {filtered.map((item) => (
              <FeedCard
                key={item.id}
                item={item}
                onExpand={() => expandFeedItem(item.id)}
              />
            ))}
          </AnimatePresence>
        )}
      </div>
    </div>
  )
}
