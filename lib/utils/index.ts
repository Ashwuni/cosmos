import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDegrees(deg: number): string {
  const d = Math.floor(deg)
  const m = Math.floor((deg - d) * 60)
  return `${d}°${m.toString().padStart(2, '0')}'`
}

export function degreesToRadians(deg: number): number {
  return (deg * Math.PI) / 180
}

export function radiansToDegrees(rad: number): number {
  return (rad * 180) / Math.PI
}

export function normalizeAngle(angle: number): number {
  return ((angle % 360) + 360) % 360
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

export function randomInRange(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

export function seededRandom(seed: number): () => number {
  let s = seed
  return () => {
    s = (s * 1664525 + 1013904223) & 0xffffffff
    return (s >>> 0) / 0xffffffff
  }
}

export function hexToRgb(hex: string): [number, number, number] {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex)
  return result
    ? [
        parseInt(result[1], 16) / 255,
        parseInt(result[2], 16) / 255,
        parseInt(result[3], 16) / 255,
      ]
    : [0, 0, 0]
}

export function formatDistance(km: number): string {
  if (km > 1_000_000) return `${(km / 1_000_000).toFixed(2)}M km`
  if (km > 1_000) return `${(km / 1_000).toFixed(1)}k km`
  return `${km.toFixed(0)} km`
}

export function formatVelocity(kmh: number): string {
  if (kmh > 1000) return `${(kmh / 1000).toFixed(2)} km/s`
  return `${kmh.toFixed(0)} km/h`
}

export function timeAgo(timestamp: string): string {
  const seconds = Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000)
  if (seconds < 60) return `${seconds}s ago`
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  return `${Math.floor(seconds / 86400)}d ago`
}

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export function cosineDistance(a: number[], b: number[]): number {
  const dot = a.reduce((sum, ai, i) => sum + ai * b[i], 0)
  const magA = Math.sqrt(a.reduce((sum, ai) => sum + ai * ai, 0))
  const magB = Math.sqrt(b.reduce((sum, bi) => sum + bi * bi, 0))
  return 1 - dot / (magA * magB)
}

export const ZODIAC_SIGNS = [
  { name: 'Aries', symbol: '♈', element: 'fire', color: '#FF4444', glowColor: '#FF000066' },
  { name: 'Taurus', symbol: '♉', element: 'earth', color: '#44AA44', glowColor: '#00AA0066' },
  { name: 'Gemini', symbol: '♊', element: 'air', color: '#FFDD44', glowColor: '#FFCC0066' },
  { name: 'Cancer', symbol: '♋', element: 'water', color: '#4488FF', glowColor: '#0044FF66' },
  { name: 'Leo', symbol: '♌', element: 'fire', color: '#FF8844', glowColor: '#FF440066' },
  { name: 'Virgo', symbol: '♍', element: 'earth', color: '#88AA66', glowColor: '#669944 66' },
  { name: 'Libra', symbol: '♎', element: 'air', color: '#FF88CC', glowColor: '#FF66AA66' },
  { name: 'Scorpio', symbol: '♏', element: 'water', color: '#8844AA', glowColor: '#66008866' },
  { name: 'Sagittarius', symbol: '♐', element: 'fire', color: '#FF6600', glowColor: '#FF440066' },
  { name: 'Capricorn', symbol: '♑', element: 'earth', color: '#664433', glowColor: '#44220066' },
  { name: 'Aquarius', symbol: '♒', element: 'air', color: '#44CCFF', glowColor: '#0099FF66' },
  { name: 'Pisces', symbol: '♓', element: 'water', color: '#8899FF', glowColor: '#4466FF66' },
]

export const PLANETS_CONFIG = [
  { name: 'Sun', symbol: '☉', color: '#FFD700', glowColor: '#FFD70088' },
  { name: 'Moon', symbol: '☽', color: '#C0C0C0', glowColor: '#C0C0C066' },
  { name: 'Mercury', symbol: '☿', color: '#B5B5B5', glowColor: '#80808066' },
  { name: 'Venus', symbol: '♀', color: '#FF88AA', glowColor: '#FF446688' },
  { name: 'Mars', symbol: '♂', color: '#FF4422', glowColor: '#FF220066' },
  { name: 'Jupiter', symbol: '♃', color: '#FFAA66', glowColor: '#FF884488' },
  { name: 'Saturn', symbol: '♄', color: '#DDBB88', glowColor: '#AA884488' },
  { name: 'Uranus', symbol: '♅', color: '#88DDFF', glowColor: '#44BBFF66' },
  { name: 'Neptune', symbol: '♆', color: '#4466FF', glowColor: '#2244FF66' },
  { name: 'Pluto', symbol: '♇', color: '#8866AA', glowColor: '#664488 66' },
]
