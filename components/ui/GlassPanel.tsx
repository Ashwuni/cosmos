/**
 * GlassPanel — core glassmorphism container used throughout COSMOS.
 *
 * All panels share backdrop-blur + translucent background. Padding is always
 * set at the callsite so each component controls its own density.
 */

'use client'

import { motion } from 'framer-motion'
import { cn } from '@/lib/utils'
import { EASE_OUT_EXPO } from '@/lib/design'

// ─── Types ────────────────────────────────────────────────────────────────────

interface GlassPanelProps {
  children?: React.ReactNode
  className?: string
  style?: React.CSSProperties
  onClick?: () => void
  variant?: 'default' | 'bright' | 'dark' | 'alert' | 'transcendent'
  glow?: boolean
  glowColor?: string
  border?: boolean
  /** false = skip entrance animation (nav, fixed headers, inner cards) */
  animate?: boolean
}

// ─── Variant maps ─────────────────────────────────────────────────────────────

const BG: Record<NonNullable<GlassPanelProps['variant']>, string> = {
  default:      'bg-white/[0.04] backdrop-blur-xl',
  bright:       'bg-white/[0.07] backdrop-blur-2xl',
  dark:         'bg-black/50    backdrop-blur-xl',
  alert:        'bg-orange-950/25 backdrop-blur-xl',
  transcendent: 'bg-violet-950/25 backdrop-blur-xl',
}

const BORDER_COLOR: Record<NonNullable<GlassPanelProps['variant']>, string> = {
  default:      'border-white/[0.08]',
  bright:       'border-white/[0.15]',
  dark:         'border-white/[0.05]',
  alert:        'border-orange-500/30',
  transcendent: 'border-violet-400/30',
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GlassPanel({
  children,
  className,
  style,
  onClick,
  variant   = 'default',
  glow      = false,
  glowColor = '#3355ff',
  border    = true,
  animate   = true,
}: GlassPanelProps) {
  const glowStyle: React.CSSProperties = glow
    ? { boxShadow: `0 0 40px ${glowColor}1a, inset 0 0 40px ${glowColor}08` }
    : {}

  const baseClass = cn(
    'rounded-2xl',
    BG[variant],
    border && `border ${BORDER_COLOR[variant]}`,
    onClick && 'cursor-pointer',
    className,
  )

  const combinedStyle = { ...glowStyle, ...style }

  // When onClick is provided, add accessibility attributes so keyboard users
  // can trigger it with Enter/Space (matching native button behaviour).
  const interactiveProps = onClick
    ? { role: 'button' as const, tabIndex: 0, onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter' || e.key === ' ') onClick() } }
    : {}

  if (!animate) {
    return (
      <div className={baseClass} style={combinedStyle} onClick={onClick} {...interactiveProps}>
        {children}
      </div>
    )
  }

  return (
    <motion.div
      className={baseClass}
      style={combinedStyle}
      onClick={onClick}
      {...interactiveProps}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
    >
      {children}
    </motion.div>
  )
}

// ─── Supplementary primitives (kept co-located for tree-shaking) ──────────────

export function CosmicDivider({ className }: { className?: string }) {
  return (
    <div className={cn('relative flex items-center gap-3 py-0.5', className)}>
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
      <div className="w-1 h-1 rounded-full bg-blue-400/40 flex-shrink-0" />
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/[0.12] to-transparent" />
    </div>
  )
}

export function CosmicBadge({
  children,
  color = '#3355ff',
  className,
}: {
  children: React.ReactNode
  color?: string
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full',
        'text-xs font-mono tracking-wide uppercase',
        'border bg-black/40 backdrop-blur-sm whitespace-nowrap',
        className,
      )}
      style={{
        borderColor: `${color}44`,
        color,
        textShadow: `0 0 10px ${color}66`,
      }}
    >
      {children}
    </span>
  )
}

export function GlowText({
  children,
  color = '#8899ff',
  className,
  as: Tag = 'span',
  style: extraStyle,
}: {
  children: React.ReactNode
  color?: string
  className?: string
  as?: 'span' | 'p' | 'h1' | 'h2' | 'h3' | 'h4'
  style?: React.CSSProperties
}) {
  return (
    <Tag
      className={cn('font-display', className)}
      style={{
        color,
        textShadow: `0 0 20px ${color}88, 0 0 60px ${color}33`,
        ...extraStyle,
      }}
    >
      {children}
    </Tag>
  )
}

export function PulsingDot({ color = '#44ff88', size = 6 }: { color?: string; size?: number }) {
  return (
    <span className="relative inline-flex flex-shrink-0" style={{ width: size, height: size }}>
      <span
        className="absolute inset-0 rounded-full opacity-60 animate-ping"
        style={{ backgroundColor: color }}
      />
      <span className="relative inline-flex w-full h-full rounded-full" style={{ backgroundColor: color }} />
    </span>
  )
}
