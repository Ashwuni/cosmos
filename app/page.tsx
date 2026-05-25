/**
 * Landing page — the first thing visitors see.
 *
 * Shows a cinematic boot sequence, then resolves into a 3D starfield hero
 * with navigation and feature strip. Optimised for first-impression impact.
 */

'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import dynamic from 'next/dynamic'

// motion(Link) renders an animated <a> directly — avoids the block-in-inline
// structure that occurs when wrapping a <motion.div> inside <Link>.
const MotionLink = motion(Link)
import { ArrowRight, Orbit, Zap, Globe2, Brain, Star } from 'lucide-react'
import { GlassPanel, GlowText, CosmicBadge, PulsingDot } from '@/components/ui/GlassPanel'
import {
  LOADING_STEP_MS,
  LOADING_DONE_MS,
  CANVAS_INIT_DELAY_MS,
  EASE_OUT_EXPO,
} from '@/lib/design'

// Three.js canvas — excluded from SSR bundle
const CosmicCanvas = dynamic(
  () => import('@/components/three/CosmicCanvas').then((m) => m.CosmicCanvas),
  { ssr: false },
)

// ─── Boot sequence ────────────────────────────────────────────────────────────

const BOOT_LINES = [
  'INITIALIZING COSMOS INTELLIGENCE SYSTEM…',
  'CALIBRATING EPHEMERIS ENGINE…',
  'CONNECTING TO NASA DATA STREAMS…',
  'SYNCHRONIZING STELLAR COORDINATES…',
  'SYSTEM READY.',
] as const

function BootSequence({ onComplete }: { onComplete: () => void }) {
  const [phase, setPhase] = useState(0)

  useEffect(() => {
    if (phase < BOOT_LINES.length - 1) {
      const t = setTimeout(() => setPhase((p) => p + 1), LOADING_STEP_MS)
      return () => clearTimeout(t)
    }
    const t = setTimeout(onComplete, LOADING_DONE_MS)
    return () => clearTimeout(t)
  }, [phase, onComplete])

  return (
    <motion.div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#00010a]"
      exit={{ opacity: 0 }}
      transition={{ duration: 0.7 }}
    >
      <div className="flex flex-col gap-2 w-96 max-w-[90vw]">
        <p className="text-xs font-mono text-blue-400/40 mb-4 tracking-widest">
          ◈ COSMOS v2.0 INTELLIGENCE OS
        </p>
        {BOOT_LINES.slice(0, phase + 1).map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-xs font-mono"
            style={{ color: i < phase ? '#44ff8844' : '#44ff88' }}
          >
            {'>'} {line}
          </motion.p>
        ))}
        <div className="mt-5 h-px bg-white/[0.06] overflow-hidden rounded-full">
          <motion.div
            className="h-full bg-gradient-to-r from-blue-500 to-violet-500 rounded-full"
            initial={{ scaleX: 0, originX: 0 }}
            animate={{ scaleX: (phase + 1) / BOOT_LINES.length }}
            transition={{ duration: 0.28 }}
          />
        </div>
      </div>
    </motion.div>
  )
}

// ─── Feature strip items ──────────────────────────────────────────────────────

const FEATURES = [
  { icon: Orbit,  label: 'Natal Charts',     desc: 'JPL-accurate ephemeris',       color: '#aa88ff' },
  { icon: Zap,    label: 'Space Weather',     desc: 'NASA & NOAA live feeds',       color: '#ffcc44' },
  { icon: Globe2, label: 'Personality World', desc: 'Procedural 3D environments',   color: '#44ff88' },
  { icon: Star,   label: 'Social Galaxy',     desc: 'Synastry compatibility graph',  color: '#44ccff' },
  { icon: Brain,  label: 'AI Research',       desc: 'GPT-4o cosmic intelligence',   color: '#ff8844' },
] as const

// ─── Navigation links ─────────────────────────────────────────────────────────

const NAV_LINKS = [
  { label: 'Dashboard',     href: '/dashboard'     },
  { label: 'Astrology',     href: '/astrology'     },
  { label: 'Galaxy',        href: '/galaxy'        },
  { label: 'Research',      href: '/research'      },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  const [booted,      setBooted]      = useState(false)
  const [canvasReady, setCanvasReady] = useState(false)

  // Small delay before mounting WebGL to avoid layout jank during boot
  useEffect(() => {
    const t = setTimeout(() => setCanvasReady(true), CANVAS_INIT_DELAY_MS)
    return () => clearTimeout(t)
  }, [])

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#00010a]">
      {/* Boot overlay */}
      <AnimatePresence>
        {!booted && <BootSequence key="boot" onComplete={() => setBooted(true)} />}
      </AnimatePresence>

      {/* 3D starfield */}
      {canvasReady && (
        <div className="absolute inset-0">
          <CosmicCanvas showPlanets intensity="full" />
        </div>
      )}

      {/* Atmosphere overlays */}
      <div className="absolute inset-0 cosmos-grid opacity-25 pointer-events-none" />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: 'radial-gradient(ellipse at center, transparent 25%, #00010acc 100%)' }}
      />
      <div className="absolute inset-0 scanline opacity-20 pointer-events-none" />

      {/* Content */}
      <AnimatePresence>
        {booted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1, delay: 0.15 }}
            className="relative z-10 h-full flex flex-col"
          >
            {/* Top bar */}
            <header className="flex items-center justify-between px-8 py-5">
              {/* Logo */}
              <div className="flex items-center gap-3">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                  className="w-8 h-8 rounded-full border border-blue-400/35 flex items-center justify-center bg-blue-500/10"
                  style={{ boxShadow: '0 0 16px #3355ff22' }}
                >
                  <div className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
                </motion.div>
                <span className="font-display text-sm font-bold text-white tracking-[0.28em] uppercase">
                  COSMOS
                </span>
                <CosmicBadge color="#44ff88">
                  <PulsingDot color="#44ff88" size={5} />
                  Live
                </CosmicBadge>
              </div>

              {/* Nav */}
              <nav className="hidden md:flex items-center gap-7">
                {NAV_LINKS.map(({ label, href }) => (
                  <Link
                    key={href}
                    href={href}
                    className="text-xs font-mono text-slate-400 hover:text-white tracking-widest uppercase transition-colors"
                  >
                    {label}
                  </Link>
                ))}
              </nav>

              {/* CTA */}
              <MotionLink
                href="/dashboard"
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-xl text-xs font-mono tracking-widest uppercase text-white border border-blue-500/35 bg-blue-500/10 hover:bg-blue-500/18 transition-all"
                style={{ boxShadow: '0 0 18px #3355ff20' }}
              >
                Enter <ArrowRight size={12} />
              </MotionLink>
            </header>

            {/* Hero */}
            <main className="flex-1 flex flex-col items-center justify-center text-center px-6 -mt-8">
              <motion.div
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 0.3, ease: EASE_OUT_EXPO }}
                className="flex flex-col items-center gap-7"
              >
                <CosmicBadge color="#aa88ff">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                  Cosmic Intelligence Active
                </CosmicBadge>

                <div className="flex flex-col items-center gap-4">
                  <GlowText
                    as="h1"
                    color="#ffffff"
                    className="font-display text-7xl md:text-9xl font-bold tracking-[0.15em] leading-none"
                    style={{ textShadow: '0 0 80px #3355ff44, 0 0 160px #3355ff18' }}
                  >
                    COSMOS
                  </GlowText>
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: 1.2, delay: 0.8 }}
                    className="h-px w-72 bg-gradient-to-r from-transparent via-blue-400/50 to-transparent"
                  />
                  <p className="text-xs font-mono tracking-[0.55em] text-blue-400/60 uppercase">
                    Intelligence Operating System
                  </p>
                </div>

                <p className="max-w-md text-sm font-sans text-slate-400 leading-loose font-light">
                  Where astronomy meets intelligence. Realtime NASA data, JPL-accurate
                  astrology, procedural worlds, and AI insights — rendered as a
                  next-generation cosmic OS.
                </p>

                <div className="flex items-center gap-4">
                  <MotionLink
                    href="/dashboard"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center justify-center gap-2.5 px-8 py-3.5 rounded-2xl text-sm font-mono tracking-widest uppercase text-white bg-gradient-to-r from-blue-600/65 to-violet-600/65 border border-blue-400/25 hover:from-blue-600/85 hover:to-violet-600/85 transition-all"
                    style={{ boxShadow: '0 0 36px #3355ff33, inset 0 1px 0 rgba(255,255,255,0.08)' }}
                  >
                    Launch COSMOS <ArrowRight size={14} />
                  </MotionLink>

                  <MotionLink
                    href="/astrology"
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-2xl text-sm font-mono tracking-widest uppercase text-slate-300 border border-white/[0.08] hover:border-white/[0.15] bg-white/[0.03] hover:bg-white/[0.06] transition-all"
                  >
                    My Chart
                  </MotionLink>
                </div>
              </motion.div>
            </main>

            {/* Feature strip */}
            <footer className="px-8 pb-8">
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 1.1 }}
                className="flex gap-3 overflow-x-auto"
                style={{ scrollbarWidth: 'none' }}
              >
                {FEATURES.map(({ icon: Icon, label, desc, color }, i) => (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.1 + i * 0.07, duration: 0.4 }}
                    className="shrink-0"
                  >
                    <GlassPanel
                      animate={false}
                      className="flex items-center gap-3 px-4 py-3.5 min-w-[170px] hover:bg-white/[0.06] transition-colors"
                    >
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: `${color}18`,
                          boxShadow:       `0 0 10px ${color}28`,
                        }}
                      >
                        <Icon size={13} color={color} />
                      </div>
                      <div className="flex flex-col gap-0.5">
                        <span className="text-xs font-mono text-white/90 tracking-wide">{label}</span>
                        <span className="text-xs font-sans text-slate-500">{desc}</span>
                      </div>
                    </GlassPanel>
                  </motion.div>
                ))}
              </motion.div>
            </footer>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
