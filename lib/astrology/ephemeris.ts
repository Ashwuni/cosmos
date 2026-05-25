/**
 * Ephemeris engine — planetary position calculations.
 *
 * Uses the `astronomy-engine` library (Don Cross / cosinekitty) which implements
 * the same algorithms as the USNO and achieves accuracy comparable to JPL DE430
 * for all planets 1800–2100. This replaces the previous simplified VSOP87
 * Keplerian approximation which had 20–50° errors for Venus, Mars, and Pluto.
 *
 * Reference: https://github.com/cosinekitty/astronomy
 * Accuracy: < 1 arcminute for inner planets, < 1 arcmin for outer planets.
 *
 * Server-side only — astronomy-engine is a CommonJS module imported via require().
 */

// astronomy-engine is CommonJS; safe to require() inside a Next.js API route
// eslint-disable-next-line @typescript-eslint/no-require-imports
const A = require('astronomy-engine') as typeof import('astronomy-engine')

import { find as findTimezone } from 'geo-tz'
import type { Planet, House, Aspect, NatalChart } from '@/types'
import { normalizeAngle, ZODIAC_SIGNS, PLANETS_CONFIG } from '@/lib/utils'

// ─── Types ────────────────────────────────────────────────────────────────────

/** Maps our display names to the astronomy-engine Body enum strings */
const BODY_MAP: Record<string, string> = {
  Sun:     'Sun',
  Moon:    'Moon',
  Mercury: 'Mercury',
  Venus:   'Venus',
  Mars:    'Mars',
  Jupiter: 'Jupiter',
  Saturn:  'Saturn',
  Uranus:  'Uranus',
  Neptune: 'Neptune',
  Pluto:   'Pluto',
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Convert ecliptic longitude (0–360°) to zodiac sign name */
export function getSignFromLongitude(lon: number): string {
  return ZODIAC_SIGNS[Math.floor(lon / 30) % 12].name
}

/** Degree and minute within the zodiac sign */
export function getDegreeInSign(lon: number): { degree: number; minute: number } {
  const inSign = lon % 30
  return {
    degree: Math.floor(inSign),
    minute: Math.floor((inSign % 1) * 60),
  }
}

/**
 * Get the geocentric ecliptic longitude of a planet at the given UTC Date.
 * Returns degrees [0, 360).
 */
function getEclipticLongitude(name: string, utcDate: Date): number {
  const t    = A.MakeTime(utcDate)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const body = (A.Body as any)[BODY_MAP[name]] as import('astronomy-engine').Body

  try {
    if (name === 'Moon') {
      return normalizeAngle(A.EclipticGeoMoon(t).lon)
    }

    const geo = A.GeoVector(body, t, true /* aberration */)
    return normalizeAngle(A.Ecliptic(geo).elon)
  } catch {
    return 0
  }
}

/** Detect retrograde by comparing today vs yesterday's longitude */
function isRetrograde(name: string, utcDate: Date): boolean {
  if (name === 'Sun' || name === 'Moon') return false // never retrograde
  const yesterday = new Date(utcDate.getTime() - 86_400_000)
  const today  = getEclipticLongitude(name, utcDate)
  const prev   = getEclipticLongitude(name, yesterday)
  // Handle sign wrap-around near 0°/360°
  let diff = today - prev
  if (diff > 180)  diff -= 360
  if (diff < -180) diff += 360
  return diff < 0
}

// ─── Timezone conversion ──────────────────────────────────────────────────────

/**
 * Convert local birth time to UTC using the real IANA timezone for the birth
 * location (via geo-tz). Handles DST correctly.
 */
function localToUtc(
  birthDate: string,
  birthTime: string,
  lat: number,
  lng: number,
): Date {
  const [year, month, day] = birthDate.split('-').map(Number)
  const [hour, minute]     = birthTime.split(':').map(Number)

  // Real timezone lookup from coordinates
  const tzList = findTimezone(lat, lng)
  const tz     = tzList[0]

  if (!tz) {
    // Ocean / unmapped area: fall back to longitude approximation
    const lngOffsetHours = lng / 15
    const utcHour = ((hour - lngOffsetHours) % 24 + 24) % 24
    return new Date(Date.UTC(year, month - 1, day, Math.floor(utcHour), Math.round((utcHour % 1) * 60)))
  }

  // Strategy: treat local birth time as if it were UTC, format it back in the
  // target timezone, measure the discrepancy → that IS the UTC offset.
  const fakeUtc = new Date(Date.UTC(year, month - 1, day, hour, minute))

  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      year: 'numeric', month: 'numeric', day: 'numeric',
      hour: 'numeric', minute: 'numeric',
      hour12: false,
    })
      .formatToParts(fakeUtc)
      .map((p) => [p.type, p.value]),
  )

  const tzHour = parseInt(parts.hour) % 24
  const tzMin  = parseInt(parts.minute)

  let offsetMin = (tzHour - hour) * 60 + (tzMin - minute)
  if (offsetMin >  780) offsetMin -= 1440
  if (offsetMin < -780) offsetMin += 1440

  return new Date(fakeUtc.getTime() - offsetMin * 60_000)
}

// ─── House system (Placidus) ──────────────────────────────────────────────────

/**
 * Compute one Placidus intermediate house cusp via damped iteration.
 *
 * @param fraction   1/3 (houses 11 / 2) or 2/3 (houses 12 / 3)
 * @param ramc       Right Ascension of MC in degrees (LST × 15)
 * @param lat        Geographic latitude in degrees
 * @param eps        Obliquity of the ecliptic in degrees
 * @param nocturnal  false → houses 11 & 12; true → houses 2 & 3
 */
function placidusIntermediate(
  fraction: number,
  ramc: number,
  lat: number,
  eps: number,
  nocturnal: boolean,
): number {
  const epsRad = (eps * Math.PI) / 180
  const latRad = (lat * Math.PI) / 180
  const raic   = normalizeAngle(ramc + 180)

  // Starting RA estimate — convert to approximate ecliptic longitude via
  // tan(λ) = tan(RA) / cos(ε), keeping the same quadrant as RA.
  //
  // Diurnal (H11, H12): cusp is EAST of MC → RA = RAMC + fraction×90
  // Nocturnal (H2, H3): cusp is WEST of IC → RA = RAIC − fraction×90
  const startRA = nocturnal
    ? normalizeAngle(raic - fraction * 90)
    : normalizeAngle(ramc + fraction * 90)

  let lambda = normalizeAngle(
    (Math.atan2(Math.tan((startRA * Math.PI) / 180), Math.cos(epsRad)) * 180) / Math.PI,
  )

  for (let i = 0; i < 100; i++) {
    const lamRad = (lambda * Math.PI) / 180
    const sinDec = Math.sin(epsRad) * Math.sin(lamRad)
    const dec    = Math.asin(Math.max(-1, Math.min(1, sinDec)))

    const tt = -Math.tan(latRad) * Math.tan(dec)
    if (Math.abs(tt) >= 1) return lambda // circumpolar — equal-house fallback

    const sa  = (Math.acos(tt) * 180) / Math.PI
    const nsa = 180 - sa

    const ra = normalizeAngle(
      (Math.atan2(Math.sin(lamRad) * Math.cos(epsRad), Math.cos(lamRad)) * 180) / Math.PI,
    )

    // Signed angular difference in (−180, 180]
    const sd = (a: number, b: number) => { const d = normalizeAngle(a - b); return d > 180 ? d - 360 : d }

    // Residual — both target 0; step = −residual × 0.5 converges for both
    //   Diurnal  H11/H12: RA(P) − RAMC  = fraction × SA   → f = sd(ra,ramc) − fraction×sa
    //   Nocturnal H2/H3:  RAIC  − RA(P) = fraction × nSA  → f = sd(ra,raic) + fraction×nsa
    const error = !nocturnal
      ? sd(ra, ramc) - fraction * sa
      : sd(ra, raic) + fraction * nsa

    if (Math.abs(error) < 1e-5) break
    lambda = normalizeAngle(lambda - error * 0.5)
  }

  return lambda
}

/**
 * Calculate Placidus house cusps.
 * Falls back to equal houses above ±60° latitude where Placidus is numerically
 * unreliable (circumpolar zodiac signs never rise or set).
 */
function calculateHouses(utcDate: Date, lat: number, lng: number): House[] {
  const t   = A.MakeTime(utcDate)
  const gst = A.SiderealTime(t) // decimal hours

  // RAMC = Local Sidereal Time in degrees
  const ramc   = normalizeAngle(gst * 15 + lng)
  const ramcR  = (ramc * Math.PI) / 180

  // Obliquity of ecliptic
  const T    = (t.ut - 2_451_545.0) / 36_525
  const eps  = 23.439291 - 0.013_004 * T
  const epsR = (eps * Math.PI) / 180

  const latRad = (lat * Math.PI) / 180

  // Midheaven (MC)
  const mc = normalizeAngle(
    (Math.atan2(Math.sin(ramcR) * Math.cos(epsR), Math.cos(ramcR)) * 180) / Math.PI,
  )

  // Ascendant
  const asc = normalizeAngle(
    (Math.atan2(
      Math.cos(ramcR),
      -(Math.sin(ramcR) * Math.cos(epsR) + Math.tan(latRad) * Math.sin(epsR)),
    ) * 180) / Math.PI,
  )

  const ic  = normalizeAngle(mc  + 180)
  const dsc = normalizeAngle(asc + 180)

  // Above ±60° Placidus is numerically unstable → equal house from ASC
  const useEqual = Math.abs(lat) > 60

  // Fractions: 1/3 = closer to the axis (MC/IC), 2/3 = closer to the horizon (ASC/DSC)
  // H11 is 1/3 from MC (closer to MC); H12 is 2/3 from MC (closer to ASC)
  // H2 is 2/3 from IC (closer to ASC);  H3 is 1/3 from IC (closer to IC)
  const h11 = useEqual ? normalizeAngle(mc  + 30) : placidusIntermediate(1 / 3, ramc, lat, eps, false)
  const h12 = useEqual ? normalizeAngle(mc  + 60) : placidusIntermediate(2 / 3, ramc, lat, eps, false)
  const h2  = useEqual ? normalizeAngle(ic  + 30) : placidusIntermediate(2 / 3, ramc, lat, eps, true)
  const h3  = useEqual ? normalizeAngle(ic  + 60) : placidusIntermediate(1 / 3, ramc, lat, eps, true)

  const cusps = [
    asc,                        // H1
    h2,                         // H2
    h3,                         // H3
    ic,                         // H4
    normalizeAngle(h11 + 180),  // H5
    normalizeAngle(h12 + 180),  // H6
    dsc,                        // H7
    normalizeAngle(h2  + 180),  // H8
    normalizeAngle(h3  + 180),  // H9
    mc,                         // H10
    h11,                        // H11
    h12,                        // H12
  ]

  return cusps.map((cusp, i) => ({
    number:  i + 1,
    cusp,
    sign:    getSignFromLongitude(cusp),
    planets: [],
  }))
}

/** Find which house (1–12) a given ecliptic longitude falls in */
function getHouseForPlanet(lon: number, houses: House[]): number {
  for (let i = 0; i < 12; i++) {
    const curr = houses[i].cusp
    const next = houses[(i + 1) % 12].cusp
    const crosses360 = next < curr
    const inHouse    = crosses360
      ? lon >= curr || lon < next
      : lon >= curr && lon < next
    if (inHouse) return i + 1
  }
  return 1
}

// ─── Aspects ──────────────────────────────────────────────────────────────────

const ASPECT_DEFS = [
  { type: 'conjunction'  as const, angle:   0, orb: 8 },
  { type: 'sextile'     as const, angle:  60, orb: 6 },
  { type: 'square'      as const, angle:  90, orb: 7 },
  { type: 'trine'       as const, angle: 120, orb: 8 },
  { type: 'opposition'  as const, angle: 180, orb: 8 },
  { type: 'quincunx'   as const, angle: 150, orb: 3 },
]

export function calculateAspects(planets: Planet[]): Aspect[] {
  const aspects: Aspect[] = []

  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const diff  = Math.abs(planets[i].longitude - planets[j].longitude)
      const angle = diff > 180 ? 360 - diff : diff

      for (const def of ASPECT_DEFS) {
        const orb = Math.abs(angle - def.angle)
        if (orb <= def.orb) {
          aspects.push({
            planet1:  planets[i].name,
            planet2:  planets[j].name,
            type:     def.type,
            orb,
            exact:    def.angle,
            applying: planets[i].speed > 0 && angle < def.angle,
            strength: 1 - orb / def.orb,
          })
        }
      }
    }
  }

  return aspects
}

// ─── Full chart calculation ───────────────────────────────────────────────────

/**
 * Calculate a complete natal chart using the astronomy-engine library.
 *
 * @param birthDate  ISO date string (YYYY-MM-DD)
 * @param birthTime  Local time (HH:MM)
 * @param lat        Birth latitude (-90 to 90)
 * @param lng        Birth longitude (-180 to 180)
 *
 * Birth time should be local civil time at the birth location.
 * Timezone conversion uses geo-tz (coordinate → IANA timezone) + Intl API.
 */
export function calculateNatalChart(
  birthDate: string,
  birthTime: string,
  lat: number,
  lng: number,
): NatalChart {
  // Convert local birth time to UTC using the real timezone for this location
  const utcDate = localToUtc(birthDate, birthTime, lat, lng)

  const PLANET_NAMES = [
    'Sun', 'Moon', 'Mercury', 'Venus', 'Mars',
    'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto',
  ]

  const houses = calculateHouses(utcDate, lat, lng)

  const planets: Planet[] = PLANET_NAMES.map((name) => {
    const longitude  = getEclipticLongitude(name, utcDate)
    const retrograde = isRetrograde(name, utcDate)
    const { degree, minute: min } = getDegreeInSign(longitude)
    const config = PLANETS_CONFIG.find((p) => p.name === name)!
    const house  = getHouseForPlanet(longitude, houses)

    // Speed for applying/separating aspect detection (approx, sign only)
    const speed = retrograde ? -1 : 1

    return {
      name,
      symbol:    config.symbol,
      longitude,
      latitude:  0,
      distance:  1,
      speed,
      sign:      getSignFromLongitude(longitude),
      house,
      degree,
      minute:    min,
      retrograde,
      color:     config.color,
      glowColor: config.glowColor,
    }
  })

  // Populate houses with their resident planets
  const housesWithPlanets = houses.map((h) => ({
    ...h,
    planets: planets.filter((p) => p.house === h.number).map((p) => p.name),
  }))

  const aspects    = calculateAspects(planets)
  const sun        = planets.find((p) => p.name === 'Sun')!
  const moon       = planets.find((p) => p.name === 'Moon')!

  return {
    birthDate,
    birthTime,
    lat,
    lng,
    planets,
    houses:     housesWithPlanets,
    aspects,
    ascendant:  houses[0].cusp,
    midheaven:  houses[9].cusp,
    sunSign:    sun.sign,
    moonSign:   moon.sign,
    risingSign: getSignFromLongitude(houses[0].cusp),
    calculatedAt: new Date().toISOString(),
  }
}

// ─── Synastry ─────────────────────────────────────────────────────────────────

/**
 * Calculate synastry between two natal charts.
 * Scores aspects between Person A's planets and Person B's planets.
 */
export function calculateSynastry(
  chart1: NatalChart,
  chart2: NatalChart,
): { score: number; aspects: Aspect[]; highlights: string[] } {
  // Tag planets by person so we only look at cross-person aspects
  const tagged = [
    ...chart1.planets.map((p) => ({ ...p, name: `A_${p.name}` })),
    ...chart2.planets.map((p) => ({ ...p, name: `B_${p.name}` })),
  ]

  // Only keep true cross-person aspects (A planet ↔ B planet)
  const crossAspects = calculateAspects(tagged).filter(
    (a) => a.planet1.startsWith('A_') !== a.planet2.startsWith('A_'),
  )

  // Score on a normalised scale: start neutral (50), cap gains per aspect
  // to prevent runaway scores from large aspect counts.
  let score = 50
  const highlights: string[] = []
  const MAX_CONTRIBUTION = 3 // points per aspect, prevents saturation

  for (const asp of crossAspects) {
    const p1 = asp.planet1.replace(/^[AB]_/, '')
    const p2 = asp.planet2.replace(/^[AB]_/, '')
    // Weight by aspect strength (0–1) × max contribution
    const w  = asp.strength * MAX_CONTRIBUTION

    if (asp.type === 'trine' || asp.type === 'sextile') {
      score += w
      if (asp.strength > 0.8) highlights.push(`${p1} ${asp.type} ${p2} — harmonious flow`)
    } else if (asp.type === 'conjunction') {
      const isPersonal = ['Sun', 'Moon', 'Venus', 'Mars'].some((n) => p1 === n || p2 === n)
      score += isPersonal ? w : w * 0.5
      if (isPersonal && asp.strength > 0.8) highlights.push(`${p1} conjunct ${p2} — powerful bond`)
    } else if (asp.type === 'square' || asp.type === 'opposition') {
      score -= w * 0.5 // tension deducts half
    }
    // quincunx: neutral (skip)
  }

  return {
    score:      Math.max(10, Math.min(98, Math.round(score))), // never 0 or 100 exactly
    aspects:    crossAspects,
    highlights: highlights.slice(0, 5),
  }
}

// ─── Current transits ─────────────────────────────────────────────────────────

/** Get current planetary positions (for transit feed generation) */
export function getCurrentTransits(): Pick<Planet, 'name' | 'sign' | 'degree' | 'longitude' | 'retrograde'>[] {
  const now = new Date()
  const NAMES = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto']

  return NAMES.map((name) => {
    const longitude  = getEclipticLongitude(name, now)
    const retrograde = isRetrograde(name, now)
    const { degree } = getDegreeInSign(longitude)
    return { name, sign: getSignFromLongitude(longitude), degree, longitude, retrograde }
  })
}

/** Moon phase angle (0 = new moon, 180 = full moon) */
export function getMoonPhaseAngle(): number {
  return A.MoonPhase(A.MakeTime(new Date()))
}
