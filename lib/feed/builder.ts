/**
 * Feed builder — constructs CosmicFeedItem[] from live NOAA/NASA data.
 *
 * Extracted from the feed page to keep that component under 150 lines and to
 * make the feed content independently testable.
 *
 * All astrological interpretations are explicitly labelled as "AI perspective"
 * or "exploratory observation" — never as scientific claims.
 */

import { generateId } from '@/lib/utils'
import { getKpLevel, getFlareColor } from '@/lib/design'
import type { CosmicFeedItem, SpaceWeather, MoonPhase } from '@/types'

// ─── Item builders ────────────────────────────────────────────────────────────

function buildMoonItem(moon: MoonPhase): CosmicFeedItem {
  const isSpringTide = moon.phase === 'Full Moon' || moon.phase === 'New Moon'
  return {
    id:        generateId(),
    type:      'moon',
    title:     `${moon.phase} — ${moon.illumination}% Illuminated`,
    content:   `The Moon is ${moon.age.toFixed(1)} days into its current cycle at ${moon.illumination}% illumination, ${moon.distance.toLocaleString()} km from Earth. Next full moon: ${new Date(moon.nextFullMoon).toLocaleDateString()}.`,
    streamContent: `During the ${moon.phase}, gravitational tidal forces are ${isSpringTide ? 'at their peak (spring tides), producing the largest tidal ranges of the month' : 'at moderate levels (neap tides)'}. The illumination figure reflects the fraction of the lunar disc receiving direct sunlight as observed from Earth. (Verified astronomy — tidal correlation is established science.)`,
    timestamp: new Date().toISOString(),
    severity:  'info',
    tags:      ['lunar', 'moon-phase', 'tides', moon.phase.toLowerCase().replace(' ', '-')],
  }
}

function buildKpItem(sw: SpaceWeather): CosmicFeedItem {
  const kp    = sw.kpIndex
  const level = getKpLevel(kp)
  const isStorm = kp >= 5

  return {
    id:      generateId(),
    type:    'weather',
    title:   `Geomagnetic K-Index ${kp.toFixed(1)} — ${level.label}`,
    content: `NOAA planetary K-index reads ${kp.toFixed(1)} on the 0–9 scale. ${isStorm
      ? `Geomagnetic storm conditions active — aurora may be visible at mid-latitudes. GPS and HF radio potentially affected.`
      : `Conditions nominal. Minimal geomagnetic disturbance expected.`} Solar wind: ${sw.solarWind.speed.toFixed(0)} km/s.`,
    streamContent: isStorm
      ? `K-index ${kp.toFixed(1)} indicates a G${kp >= 7 ? '3' : kp >= 6 ? '2' : '1'} geomagnetic storm per NOAA's scale. Potential impacts: satellite orientation issues, power-grid fluctuations at high latitudes, aurora visible down to ~${kp >= 7 ? '50°' : '55°'} magnetic latitude. Source: NOAA SWPC real-time data.`
      : undefined,
    timestamp: new Date(Date.now() - 300_000).toISOString(),
    severity:  kp < 3 ? 'info' : kp < 5 ? 'warning' : 'critical',
    tags:      ['geomagnetic', 'k-index', 'space-weather', kp >= 5 ? 'storm' : 'quiet'],
  }
}

function buildFlareItem(flare: SpaceWeather['flares'][0]): CosmicFeedItem {
  const cls   = flare.classType.charAt(0)
  const color = getFlareColor(flare.classType)
  void color // used elsewhere

  return {
    id:      generateId(),
    type:    'weather',
    title:   `Solar Flare ${flare.classType} — NOAA Alert`,
    content: `A class-${flare.classType} solar flare began at ${new Date(flare.beginTime).toLocaleString()}${
      flare.peakTime ? `, peaked at ${new Date(flare.peakTime).toLocaleTimeString()}` : ''
    }. Region: ${flare.sourceLocation ?? 'unknown'}.`,
    streamContent: `Class-${cls} flares are ${
      cls === 'X' ? 'the most powerful solar events (X1+ = R3–R5 radio blackouts)' :
      cls === 'M' ? 'moderate events causing brief R1–R2 radio blackouts at high latitudes' :
                   'minor events with minimal terrestrial impact'
    }. A CME may follow — if Earth-directed, geomagnetic effects arrive 1–3 days post-eruption. Data source: NASA DONKI / NOAA SWPC.`,
    timestamp: new Date(flare.beginTime).toISOString(),
    severity:  cls === 'X' ? 'critical' : cls === 'M' ? 'warning' : 'info',
    tags:      ['solar', 'flare', flare.classType.toLowerCase().slice(0, 2)],
  }
}

function buildTransitItem(): CosmicFeedItem {
  return {
    id:       generateId(),
    type:     'transit',
    title:    'Jupiter in Cancer — Expansion Cycle',
    content:  'Jupiter transits Cancer through mid-2026, emphasising themes of home, security, and emotional growth in classical astrological tradition. Jupiter\'s 11.86-year orbital period places it in each sign for approximately 12 months.',
    streamContent: "Jupiter's ingress into Cancer (a sign associated with nurture, roots, and intuition) amplifies Cancerian themes in astrological interpretation. Historically, Jupiter-Cancer periods correlate exploratorily with growth in domestic sectors, family formation, and emotional investment. (AI-generated astrological perspective — not scientific.)",
    timestamp: new Date(Date.now() - 900_000).toISOString(),
    severity:  'info',
    tags:      ['jupiter', 'cancer', 'transit'],
  }
}

function buildPatternItem(): CosmicFeedItem {
  return {
    id:       generateId(),
    type:     'ai_insight',
    title:    'Pattern Signal: Jupiter–Saturn Midpoint Cycle',
    content:  'COSMOS identifies the current period as the waxing-square phase of the 2020 Jupiter–Saturn Great Conjunction cycle — a 20-year macro-cycle historically correlated with paradigm-level social shifts.',
    streamContent: 'The December 2020 Great Conjunction in Aquarius began a new 20-year cycle — the first Air-sign conjunction in ~200 years. The current square phase (2025–2026) historically precedes crystallisation of themes seeded at the conjunction, often manifesting as both breakthrough and structural tension. All correlations are exploratory; no causation is claimed. (AI pattern observation.)',
    timestamp: new Date(Date.now() - 1_800_000).toISOString(),
    severity:  'transcendent',
    tags:      ['jupiter', 'saturn', 'pattern', 'ai-generated'],
  }
}

// ─── Public API ───────────────────────────────────────────────────────────────

/** Build the full feed from available space-weather and lunar data. */
export function buildFeed(
  spaceWeather: SpaceWeather | null,
  moonPhase: MoonPhase | null,
): CosmicFeedItem[] {
  const items: CosmicFeedItem[] = []

  if (moonPhase) items.push(buildMoonItem(moonPhase))

  if (spaceWeather) {
    items.push(buildKpItem(spaceWeather))
    const firstFlare = spaceWeather.flares[0]
    if (firstFlare) items.push(buildFlareItem(firstFlare))
  }

  items.push(buildTransitItem())
  items.push(buildPatternItem())

  return items.sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime(),
  )
}
