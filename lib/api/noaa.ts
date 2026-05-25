/**
 * NOAA / Space Weather data layer.
 *
 * All endpoints are from the NOAA Space Weather Prediction Center (SWPC):
 *   https://www.swpc.noaa.gov/products/real-time-solar-wind
 *   https://services.swpc.noaa.gov/
 *
 * Moon phase is computed via the astronomy-engine library (JPL-accuracy).
 *
 * Data is cached at the HTTP layer (Next.js `revalidate`).
 */

import type { SpaceWeather, SolarFlare, GeomagneticStorm, MoonPhase } from '@/types'
// eslint-disable-next-line @typescript-eslint/no-require-imports
const A = require('astronomy-engine') as typeof import('astronomy-engine')

const SWPC = 'https://services.swpc.noaa.gov'

// ─── Helpers ──────────────────────────────────────────────────────────────────

async function safeFetch<T>(url: string, fallback: T, timeoutMs = 8000): Promise<T> {
  try {
    const res = await fetch(url, {
      signal:  AbortSignal.timeout(timeoutMs),
      headers: { 'User-Agent': 'COSMOS-App/1.0 (educational)' },
      next:    { revalidate: 1800 },
    })
    if (!res.ok) return fallback
    const text = await res.text()
    return text.trim() ? (JSON.parse(text) as T) : fallback
  } catch {
    return fallback
  }
}

// ─── Solar flares (NOAA SWPC DONKI via NASA) ──────────────────────────────────

/** Solar X-ray flare log for the past 30 days */
export async function getSolarFlares(): Promise<SolarFlare[]> {
  const startDate = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
  const endDate   = new Date().toISOString().split('T')[0]
  const url = `https://api.nasa.gov/DONKI/FLR?startDate=${startDate}&endDate=${endDate}&api_key=${process.env.NASA_API_KEY ?? 'DEMO_KEY'}`
  return safeFetch<SolarFlare[]>(url, [])
}

/** Geomagnetic storms for the past 30 days */
export async function getGeomagneticStorms(): Promise<GeomagneticStorm[]> {
  const startDate = new Date(Date.now() - 30 * 86400000).toISOString().split('T')[0]
  const endDate   = new Date().toISOString().split('T')[0]
  const url = `https://api.nasa.gov/DONKI/GST?startDate=${startDate}&endDate=${endDate}&api_key=${process.env.NASA_API_KEY ?? 'DEMO_KEY'}`
  return safeFetch<GeomagneticStorm[]>(url, [])
}

// ─── K-index (NOAA SWPC) ──────────────────────────────────────────────────────

/**
 * Fetches 3-hourly planetary K-index from NOAA SWPC.
 * Source: https://services.swpc.noaa.gov/products/noaa-planetary-k-index.json
 * Returns the last 64 readings (8 per day × 8 days).
 */
async function getKpData(): Promise<Array<{ time_tag: string; kp_index: number }>> {
  type Raw = { time_tag: string; Kp: number }
  const raw = await safeFetch<Raw[]>(`${SWPC}/products/noaa-planetary-k-index.json`, [])
  return raw.map((d) => ({ time_tag: d.time_tag, kp_index: d.Kp ?? 0 }))
}

// ─── Solar wind (NOAA SWPC RTSW) ─────────────────────────────────────────────

/**
 * Real-time solar wind speed, density, and pressure from DSCOVR/ACE.
 * Source: https://services.swpc.noaa.gov/products/solar-wind/
 */
async function getSolarWind(): Promise<{ speed: number; density: number; pressure: number }> {
  type MagRow = string[]
  const plasmaData = await safeFetch<MagRow[]>(
    `${SWPC}/products/solar-wind/plasma-7-day.json`,
    [],
  )

  // Each row: [time, density, speed, temperature]
  const latest = plasmaData[plasmaData.length - 1]
  if (!latest || latest.length < 3) {
    return { speed: 420, density: 5, pressure: 1.5 } // quiet-sun defaults
  }

  const density = parseFloat(latest[1]) || 5
  const speed   = parseFloat(latest[2]) || 420
  // Dynamic pressure: p = 1.67e-6 * n * v^2 (in nPa, simplified)
  const pressure = Math.round(1.67e-6 * density * speed * speed * 100) / 100

  return { speed, density, pressure }
}

// ─── Composite space weather ──────────────────────────────────────────────────

/** Assemble the full SpaceWeather object from multiple NOAA feeds. */
export async function getSpaceWeather(): Promise<SpaceWeather> {
  const [flares, geomagnetic, kpData, solarWind] = await Promise.all([
    getSolarFlares(),
    getGeomagneticStorms(),
    getKpData(),
    getSolarWind(),
  ])

  const latestKp   = kpData.length > 0 ? kpData[kpData.length - 1].kp_index : 2
  const kpForecast = kpData.slice(-48).map((d) => ({ time: d.time_tag, kp: d.kp_index }))

  return {
    flares:      flares.slice(0, 10),
    geomagnetic: geomagnetic.slice(0, 5),
    kpIndex:     latestKp,
    kpForecast,
    solarWind,
  }
}

// ─── Moon phase (astronomy-engine) ───────────────────────────────────────────

/**
 * Calculate the current moon phase using the astronomy-engine library.
 * Accuracy: < 1 minute. Source algorithm: USNO / Jean Meeus.
 *
 * Phase angle 0° = New Moon, 90° = First Quarter, 180° = Full Moon, 270° = Last Quarter.
 */
export function getMoonPhase(): MoonPhase {
  const now    = new Date()
  const t      = A.MakeTime(now)
  const angle  = A.MoonPhase(t)            // 0–360°
  const phase  = angle / 360               // 0–1 cycle fraction

  // Illumination: fraction of visible surface lit
  const illumination = Math.round(((1 - Math.cos((angle * Math.PI) / 180)) / 2) * 100)

  // Age in days within the synodic month (29.53 days)
  const age = phase * 29.53058868

  // Phase name bands (each 45° = 1/8 of cycle)
  const PHASES: Array<{ max: number; name: string; emoji: string }> = [
    { max: 0.0625, name: 'New Moon',        emoji: '🌑' },
    { max: 0.1875, name: 'Waxing Crescent', emoji: '🌒' },
    { max: 0.3125, name: 'First Quarter',   emoji: '🌓' },
    { max: 0.4375, name: 'Waxing Gibbous',  emoji: '🌔' },
    { max: 0.5625, name: 'Full Moon',       emoji: '🌕' },
    { max: 0.6875, name: 'Waning Gibbous',  emoji: '🌖' },
    { max: 0.8125, name: 'Last Quarter',    emoji: '🌗' },
    { max: 0.9375, name: 'Waning Crescent', emoji: '🌘' },
    { max: 1.0001, name: 'New Moon',        emoji: '🌑' },
  ]

  const { name, emoji } = PHASES.find((p) => phase < p.max) ?? PHASES[0]

  // Next new/full moon: search forward up to 30 days
  const nextFull = A.SearchMoonPhase(180, t, 30)
  const nextNew  = A.SearchMoonPhase(0,   t, 30)

  // Moon distance from Earth centre (km) — from perigee/apogee cycle
  // Use astronomy-engine's EclipticGeoMoon which returns distance in AU
  const moonPos  = A.EclipticGeoMoon(t)
  const distance = Math.round(moonPos.dist * 149_597_870.7) // AU → km

  return {
    phase:        name,
    illumination,
    age:          Math.round(age * 10) / 10,
    distance,
    angularDiameter: Math.round((0.5181 / (distance / 384_400)) * 1000) / 1000,
    nextFullMoon: nextFull ? new Date(nextFull.date).toISOString() : '',
    nextNewMoon:  nextNew  ? new Date(nextNew.date).toISOString()  : '',
    emoji,
  }
}
