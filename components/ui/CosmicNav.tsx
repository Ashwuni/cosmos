/**
 * CosmicNav — collapsible sidebar navigation.
 *
 * Animates between 220 px (expanded) and 64 px (icon-only) with a Framer
 * Motion shared layout indicator that slides between active routes.
 */

'use client'

import { motion, AnimatePresence } from 'framer-motion'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  Telescope, LayoutDashboard, Radio, Orbit,
  Globe2, Star, Search, GitBranch,
  ChevronLeft, Volume2, VolumeX,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useCosmicStore } from '@/store'
import { GlassPanel } from './GlassPanel'
import { EASE_OUT_EXPO } from '@/lib/design'

// ─── Route definitions ────────────────────────────────────────────────────────

const NAV_ITEMS = [
  { href: '/dashboard',     icon: LayoutDashboard, label: 'Dashboard',     color: '#8899ff' },
  { href: '/feed',          icon: Radio,           label: 'Cosmic Feed',   color: '#44ddff' },
  { href: '/astrology',     icon: Orbit,           label: 'Astrology',     color: '#aa88ff' },
  { href: '/world',         icon: Globe2,          label: 'My World',      color: '#44ff88' },
  { href: '/galaxy',        icon: Star,            label: 'Galaxy',        color: '#ffdd44' },
  { href: '/research',      icon: Search,          label: 'Research',      color: '#ff8844' },
  { href: '/synchronicity', icon: GitBranch,       label: 'Synchronicity', color: '#ff4488' },
] as const

// ─── Sub-components ───────────────────────────────────────────────────────────

function FadeLabel({ children, show }: { children: React.ReactNode; show: boolean }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          initial={{ opacity: 0, x: -4 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -4 }}
          transition={{ duration: 0.15 }}
          className="text-xs font-mono tracking-wide truncate"
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  )
}

// ─── Component ────────────────────────────────────────────────────────────────

export function CosmicNav() {
  const pathname    = usePathname()
  const { ui, toggleSidebar, toggleSound } = useCosmicStore()
  const { sidebarOpen, soundEnabled } = ui

  return (
    <motion.aside
      initial={false}
      animate={{ width: sidebarOpen ? 220 : 64 }}
      transition={{ duration: 0.38, ease: EASE_OUT_EXPO }}
      className="relative shrink-0 h-screen z-40"
    >
      <GlassPanel
        animate={false}
        variant="dark"
        className="h-full rounded-none border-r border-white/[0.06] flex flex-col py-5 overflow-hidden"
      >
        {/* ── Logo ─────────────────────────────────── */}
        <div className="px-4 mb-6 flex items-center gap-3 min-h-[36px]">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
            className="w-9 h-9 shrink-0 rounded-full border border-blue-400/30 flex items-center justify-center bg-blue-500/10"
            style={{ boxShadow: '0 0 16px #3355ff22' }}
          >
            <Telescope className="w-4 h-4 text-blue-300" />
          </motion.div>

          <FadeLabel show={sidebarOpen}>
            <div>
              <div className="text-sm font-display font-bold text-white tracking-[0.22em]">COSMOS</div>
              <div className="text-xs font-mono text-blue-400/50 tracking-widest mt-0.5">Intelligence OS</div>
            </div>
          </FadeLabel>
        </div>

        {/* ── Navigation links ──────────────────────── */}
        <nav className="flex-1 flex flex-col gap-0.5 px-2">
          {NAV_ITEMS.map(({ href, icon: Icon, label, color }) => {
            const isActive = pathname === href || pathname.startsWith(`${href}/`)
            return (
              <Link key={href} href={href}>
                <motion.div
                  whileHover={{ x: isActive ? 0 : 2 }}
                  whileTap={{ scale: 0.97 }}
                  className={cn(
                    'relative flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors',
                    isActive ? 'bg-white/[0.07]' : 'hover:bg-white/[0.04]',
                  )}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-indicator"
                      className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-full"
                      style={{ backgroundColor: color }}
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}

                  <Icon
                    size={16}
                    className="shrink-0 transition-all duration-200"
                    style={{
                      color:  isActive ? color : '#5566aa',
                      filter: isActive ? `drop-shadow(0 0 5px ${color}88)` : 'none',
                    }}
                  />

                  <FadeLabel show={sidebarOpen}>
                    <span className={isActive ? 'text-white' : 'text-slate-400'}>
                      {label}
                    </span>
                  </FadeLabel>
                </motion.div>
              </Link>
            )
          })}
        </nav>

        {/* ── Bottom controls ───────────────────────── */}
        <div className="px-2 pt-3 mt-1 border-t border-white/[0.05] flex flex-col gap-0.5">
          <button type="button"
            onClick={toggleSound}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer w-full text-left"
          >
            {soundEnabled
              ? <Volume2 size={16} className="text-green-400 shrink-0" />
              : <VolumeX size={16} className="text-slate-500 shrink-0" />
            }
            <FadeLabel show={sidebarOpen}>
              <span className="text-slate-400">{soundEnabled ? 'Sound On' : 'Sound Off'}</span>
            </FadeLabel>
          </button>

          <button type="button"
            onClick={toggleSidebar}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-white/[0.04] transition-colors cursor-pointer w-full text-left"
          >
            <motion.div animate={{ rotate: sidebarOpen ? 0 : 180 }} transition={{ duration: 0.3 }}>
              <ChevronLeft size={16} className="text-slate-500 shrink-0" />
            </motion.div>
            <FadeLabel show={sidebarOpen}>
              <span className="text-slate-500">Collapse</span>
            </FadeLabel>
          </button>
        </div>
      </GlassPanel>
    </motion.aside>
  )
}
