/**
 * Primitives — atomic UI components shared across every page.
 *
 * These extract the patterns that appeared 20–50 times across the codebase:
 *   • SectionLabel  — the "UPPERCASE MONO LABEL" header used on every card
 *   • DataRow       — the key / value pair used in detail panels
 *   • IconBadge     — a colored icon inside a rounded container
 *   • EmptyState    — centered empty-content placeholder
 *   • StatusPill    — "LIVE" / "℞" / severity pills
 */

'use client'

import { cn } from '@/lib/utils'
import { iconGlow } from '@/lib/design'

// ─── SectionLabel ─────────────────────────────────────────────────────────────

interface SectionLabelProps {
  children: React.ReactNode
  className?: string
  style?: React.CSSProperties
}

/**
 * The "ALL CAPS MONO" label pattern used above every card section.
 * Enforces consistent typography: 12px, monospace, slate-500, tracked.
 */
export function SectionLabel({ children, className, style }: SectionLabelProps) {
  return (
    <p className={cn('text-xs font-mono text-slate-500 uppercase tracking-wider', className)} style={style}>
      {children}
    </p>
  )
}

// ─── DataRow ──────────────────────────────────────────────────────────────────

interface DataRowProps {
  label: string
  value: React.ReactNode
  className?: string
}

/**
 * A horizontal key/value pair used in detail panels (lunar status, planet info, etc.)
 * Label left-aligned, value right-aligned, both at 12px.
 */
export function DataRow({ label, value, className }: DataRowProps) {
  return (
    <div className={cn('flex items-baseline justify-between gap-4', className)}>
      <SectionLabel>{label}</SectionLabel>
      <span className="text-xs font-mono text-slate-200 text-right shrink-0">{value}</span>
    </div>
  )
}

// ─── IconBadge ────────────────────────────────────────────────────────────────

interface IconBadgeProps {
  icon: React.ReactNode
  color: string
  size?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * Colored, glowing icon container used in metric cards and section headers.
 * Size variants: sm=28px, md=36px, lg=44px.
 */
export function IconBadge({ icon, color, size = 'md', className }: IconBadgeProps) {
  const sizeClass = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9'
  return (
    <div
      className={cn(sizeClass, 'rounded-xl flex items-center justify-center flex-shrink-0', className)}
      style={iconGlow(color)}
    >
      {icon}
    </div>
  )
}

// ─── EmptyState ───────────────────────────────────────────────────────────────

interface EmptyStateProps {
  icon: React.ReactNode
  title: string
  description?: string
  action?: React.ReactNode
  className?: string
}

/**
 * Centered empty-content placeholder shown when a list or panel has no data.
 * Consistent vertical centering, icon, heading, optional description and CTA.
 */
export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center justify-center gap-4 py-12 text-center px-6', className)}>
      <div className="text-slate-600 opacity-60">{icon}</div>
      <div className="flex flex-col gap-1.5">
        <p className="text-sm font-display text-slate-400">{title}</p>
        {description && (
          <p className="text-xs font-sans text-slate-600 leading-relaxed max-w-xs">{description}</p>
        )}
      </div>
      {action}
    </div>
  )
}

// ─── StatusPill ───────────────────────────────────────────────────────────────

interface StatusPillProps {
  label: string
  color?: string
  pulse?: boolean
  className?: string
}

/**
 * Small status indicator used in headers and cards ("LIVE", "℞", severity levels).
 */
export function StatusPill({ label, color = '#44ff88', pulse = false, className }: StatusPillProps) {
  return (
    <div className={cn('flex items-center gap-1.5', className)}>
      {pulse ? (
        <span className="relative flex h-1.5 w-1.5">
          <span
            className="absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping"
            style={{ backgroundColor: color }}
          />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
        </span>
      ) : (
        <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />
      )}
      <span className="text-xs font-mono uppercase tracking-wider" style={{ color }}>
        {label}
      </span>
    </div>
  )
}
