/**
 * Design System — single source of truth for all visual tokens.
 *
 * All spacing, typography, color, and threshold values live here.
 * Import from this file instead of hardcoding magic numbers.
 */

// ─── Spacing (8-point grid) ───────────────────────────────────────────────────
// All values are Tailwind class names; multiply by 4 for px (e.g. gap-4 = 16px).

export const SPACING = {
  /** 8px — icon padding, inline gaps */
  xs: 2,
  /** 12px — tight list items */
  sm: 3,
  /** 16px — secondary card padding */
  md: 4,
  /** 24px — primary card padding */
  lg: 6,
  /** 32px — section gaps, page padding */
  xl: 8,
} as const

// ─── Typography (minimum 12px per WCAG SC 1.4.4) ────────────────────────────

export const FONT = {
  /** 12px — labels, timestamps, secondary metadata */
  label: 'text-xs font-mono text-slate-500 uppercase tracking-wider',
  /** 12px — interactive label in active state */
  labelActive: 'text-xs font-mono uppercase tracking-wider',
  /** 12px — code snippets, terminal text */
  mono: 'text-xs font-mono',
  /** 14px — body copy, card descriptions */
  body: 'text-sm font-sans leading-relaxed',
  /** 14px — card headings, section titles */
  cardTitle: 'text-sm font-display font-semibold text-white',
  /** 16px — page headings */
  heading: 'text-base font-display font-bold text-white tracking-wide',
} as const

// ─── K-index thresholds (NOAA classification) ────────────────────────────────

export const KP_LEVELS = [
  { max: 3, label: 'Quiet',        color: '#44ff88' },
  { max: 5, label: 'Unsettled',    color: '#ffdd44' },
  { max: 7, label: 'Storm',        color: '#ff8844' },
  { max: 9, label: 'Severe Storm', color: '#ff4444' },
] as const

export function getKpLevel(kp: number) {
  return KP_LEVELS.find((l) => kp < l.max) ?? KP_LEVELS[KP_LEVELS.length - 1]
}

// ─── Severity colors ──────────────────────────────────────────────────────────

export const SEVERITY_COLOR: Record<string, string> = {
  info:         '#44ccff',
  warning:      '#ffdd44',
  critical:     '#ff4444',
  transcendent: '#aa44ff',
}

// ─── Solar flare classification ───────────────────────────────────────────────

export function getFlareColor(classType: string): string {
  if (classType.startsWith('X')) return '#ff4444'
  if (classType.startsWith('M')) return '#ff8844'
  return '#ffdd44'
}

// ─── Glow styles (inline style objects) ──────────────────────────────────────

export function iconGlow(color: string) {
  return {
    backgroundColor: `${color}18`,
    boxShadow:       `0 0 16px ${color}33`,
  }
}

export function cardGlow(color: string) {
  return {
    boxShadow: `0 0 40px ${color}22, inset 0 0 40px ${color}08`,
  }
}

export function textGlow(color: string) {
  return {
    color,
    textShadow: `0 0 20px ${color}88, 0 0 60px ${color}44`,
  }
}

// ─── Animation defaults ───────────────────────────────────────────────────────

export const EASE_OUT_EXPO = [0.16, 1, 0.3, 1] as const

export const FADE_UP = {
  initial:    { opacity: 0, y: 12 },
  animate:    { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: EASE_OUT_EXPO },
} as const

// ─── Loading sequence timing ──────────────────────────────────────────────────

export const LOADING_STEP_MS = 380
export const LOADING_DONE_MS = 600
export const CANVAS_INIT_DELAY_MS = 100
