/**
 * COSMOS Knowledge Base — astronomy & astrology facts.
 *
 * Used by the research agent when no LLM API key is configured.
 * Responses are accurate, data-injected, and cover the most common queries.
 * Matched by keyword scoring against the user's question.
 */

interface KBEntry {
  keywords: string[]
  title:    string
  body:     string
}

export const KNOWLEDGE_BASE: KBEntry[] = [
  {
    keywords: ['mercury', 'retrograde'],
    title:    'Mercury Retrograde — Astronomical Reality',
    body: `## What Actually Happens During Mercury Retrograde

Mercury retrograde is a real, predictable optical illusion caused by the geometry of orbits.

**The mechanics:** Mercury orbits the Sun in ~88 days, much faster than Earth's 365-day year. Three to four times annually, Earth and Mercury reach a configuration where Mercury appears — from our vantage point — to reverse direction against the background stars. It doesn't actually move backward; it simply appears to because Earth is moving faster in its larger orbit at that moment, overtaking Mercury.

**The geometry:** Imagine two cars on a highway. When a slower car is overtaken by a faster one, the slower car appears to slide backward relative to the faster car's frame of reference. Mercury retrograde is identical in principle.

**Duration and frequency:** Each retrograde period lasts approximately 19–24 days and occurs 3–4 times per year. Mercury is retrograde roughly 19% of the time.

**Measurable effects:** During retrograde, Mercury's angular diameter grows slightly as it approaches inferior conjunction (passing between Earth and the Sun), and its phase shifts from gibbous to crescent. These are observable through a telescope.

**The astrological interpretation** links Mercury — associated with communication, travel, and technology — to the retrograde motion, suggesting disruption in those domains. This is a symbolic correspondence, not a physical mechanism. No peer-reviewed studies have demonstrated a causal link between Mercury's apparent direction and terrestrial events.`,
  },
  {
    keywords: ['jupiter', 'saturn', 'great conjunction', 'conjunction cycle'],
    title:    'Jupiter–Saturn Great Conjunction Cycle',
    body: `## The Jupiter–Saturn Great Conjunction

The Great Conjunction is the periodic alignment of the two largest planets in the solar system, visible to the naked eye and significant in both astronomy and historical astrology.

**Orbital mechanics:** Jupiter completes one orbit in ~11.86 years; Saturn in ~29.46 years. Their synodic period — the time between successive conjunctions as seen from Earth — is approximately 19.86 years, meaning they align roughly every two decades.

**The triple conjunction:** When a conjunction coincides with a retrograde period, Jupiter and Saturn can appear to meet, separate, and reunite three times in the same year. This is a relatively rare configuration.

**The "Star of Bethlehem" hypothesis:** Some historians and astronomers propose that the 7 BCE triple conjunction of Jupiter and Saturn in Pisces may have been the phenomenon recorded as the Star of Bethlehem. This remains debated.

**The 2020 Great Conjunction** occurred on December 21 — the winter solstice — when Jupiter and Saturn were separated by only 0.1°, closer than at any point since 1623. They were visible as a single bright "star" to the naked eye.

**Great conjunctions trace a triangle:** Due to the ~120° spacing between successive conjunctions (20 years × ~6° precession per year ≈ 120° drift around the ecliptic), three consecutive conjunctions form an equilateral triangle. After ~60 years (three conjunctions), the pattern nearly repeats, completing a full circuit of the zodiac in approximately 794–800 years — the "Great Year" of Jupiter and Saturn.`,
  },
  {
    keywords: ['solar flare', 'flares', 'magnetosphere', 'affect earth', 'geomagnetic'],
    title:    'Solar Flares and Earth\'s Magnetosphere',
    body: `## How Solar Flares Affect Earth's Magnetosphere

Solar flares are among the most energetic events in our solar system, and their effects on Earth are well-documented and measurable.

**What is a solar flare?** A solar flare is a sudden, intense brightening on the Sun's surface caused by the rapid release of magnetic energy stored in the solar corona. They emit radiation across the entire electromagnetic spectrum — from radio waves to X-rays and gamma rays.

**Flare classification:** Flares are classified by their X-ray peak flux:
- **A/B/C class:** Minor, negligible terrestrial effects
- **M class:** Moderate; can cause brief radio blackouts in polar regions
- **X class:** Extreme; can cause widespread HF radio blackouts, radiation storms, and geomagnetic disturbances

**The journey to Earth:**
1. Electromagnetic radiation from the flare reaches Earth in ~8 minutes at light speed
2. Energetic protons follow within 30 minutes to several hours
3. If accompanied by a **Coronal Mass Ejection (CME)**, a billion-ton plasma cloud arrives in 1–3 days

**Magnetospheric response:** When a CME's magnetic field is oriented southward (anti-parallel to Earth's field), it can reconnect with Earth's magnetosphere — a process called magnetic reconnection. This compresses the dayside magnetosphere and stretches the night side into a long tail, driving the **Dst index** (disturbance storm time) negative. Severe events can depress Dst below −250 nT.

**Observable effects:** Auroras, GPS timing errors, satellite drag increases, HF radio blackouts, and in extreme cases (Carrington 1859, Halloween 2003), power grid disruptions.`,
  },
  {
    keywords: ['lunar', 'moon', 'tides', 'lunar cycle', 'cycle'],
    title:    'Lunar Cycles and Tidal Forcing',
    body: `## The Relationship Between Lunar Cycles and Tides

The Moon's gravitational influence on Earth's oceans is the dominant driver of the global tidal system, and the relationship is mathematically precise.

**Tidal forcing:** The Moon's gravity is slightly stronger on the side of Earth facing it than on the far side. This differential force — the tidal force — creates a bulge of water on both the near and far sides of Earth, producing two high tides per day as Earth rotates through these bulges.

**The lunar cycle's influence on tides:**
- **Spring tides** occur at new moon and full moon, when the Sun, Moon, and Earth align (syzygy). The Sun's tidal force (~46% of the Moon's) adds constructively, producing tides 20–30% higher than average
- **Neap tides** occur at first and last quarter, when the Moon and Sun are at 90° (quadrature). Tidal forces partially cancel, producing tides 20–30% below average

**The 18.61-year Metonic cycle:** The Moon's orbital plane is inclined 5.14° to the ecliptic and precesses with an 18.61-year period. This creates subtle long-period variations in tidal amplitude called the **lunar nodal cycle** — relevant for coastal flood planning.

**Resonance effects:** Local geography dramatically amplifies or dampens tides. The Bay of Fundy in Canada experiences tides of up to 16 metres because its basin resonance period (~13 hours) nearly matches the M2 tidal constituent (~12.42 hours).

**The Moon's recession:** Tidal friction is transferring angular momentum from Earth's rotation to the Moon's orbit. The Moon recedes ~3.8 cm/year; Earth's day lengthens ~1.4 ms per century.`,
  },
  {
    keywords: ['saros', 'eclipse', 'eclipse prediction', 'cycle'],
    title:    'The Saros Cycle and Eclipse Prediction',
    body: `## The Saros Cycle — Predicting Eclipses Across Millennia

The Saros cycle is one of astronomy's most elegant periodic relationships, allowing the prediction of solar and lunar eclipses with precision.

**Definition:** The Saros period is 18 years, 11 days, and 8 hours (6,585.32 days). After this interval, the Sun, Moon, and Earth return to nearly the same relative geometry, and an eclipse of the same type recurs.

**Why 18 years, 11 days?** The Saros arises from the near-commensurability of three lunar periods:
- **Synodic month** (new/full moon cycle): 29.530589 days
- **Draconic month** (Moon crosses ecliptic): 27.212220 days
- **Anomalistic month** (perigee to perigee): 27.554551 days

223 synodic months ≈ 242 draconic months ≈ 239 anomalistic months ≈ 6,585.32 days. All three cycles simultaneously nearly reset, reproducing eclipse conditions.

**The 8-hour offset:** Because the Saros is not exactly a whole number of days (it has a +0.32 day remainder), successive Saros eclipses occur ~120° farther west in longitude. After three Saros periods (54 years, 33 days — the "Exeligmos"), eclipses return to approximately the same longitude.

**Saros series:** Each series begins with a partial eclipse near one of Earth's poles, matures through annular and total phases over ~70 eclipses spanning ~1,262 years, then ends with a partial eclipse near the opposite pole.

**Historical use:** Babylonian astronomers had empirical knowledge of the Saros by ~700 BCE, allowing reliable eclipse prediction without understanding of orbital mechanics.`,
  },
  {
    keywords: ['precession', 'equinox', 'precession of equinoxes', 'astrology'],
    title:    'Precession of the Equinoxes',
    body: `## Precession of the Equinoxes — The 26,000-Year Wobble

Earth wobbles on its axis like a spinning top, completing one full wobble in approximately 25,772 years. This has profound implications for both astronomy and astrology.

**Cause:** Earth's axis is tilted 23.4° from its orbital plane. The gravitational pull of the Moon and Sun on Earth's equatorial bulge exerts a torque that causes the axis to precess — trace a cone in space — with a period of ~25,772 years. Jupiter and Saturn contribute smaller additional perturbations.

**Effect on the night sky:** The celestial pole traces a circle through the stars. Today Polaris is the north star; in ~13,000 years, Vega will serve that role. In ~26,000 years, Polaris returns.

**Effect on the equinoxes:** The vernal equinox point (where the Sun crosses the celestial equator heading north) drifts westward along the ecliptic at ~50.3 arcseconds per year — about 1° every 72 years. In 2,000 years it shifts roughly one full zodiac sign.

**The astrological implications — the "Age of Aquarius":** Western tropical astrology anchors its signs to the seasons (equinoxes/solstices), not the constellations. The vernal equinox is defined as 0° Aries regardless of which constellation the Sun actually occupies. The Sun at the vernal equinox currently sits in the constellation Pisces and will enter the constellation Aquarius in approximately 2,597 CE (by IAU constellation boundaries), though estimates vary.

Sidereal astrology (used in Jyotish/Vedic tradition) adjusts for precession using the "ayanamsha" correction, currently ~24°.`,
  },
  {
    keywords: ['coronal mass ejection', 'cme', 'solar wind', 'corona'],
    title:    'Coronal Mass Ejections — Formation and Effects',
    body: `## Coronal Mass Ejections — How They Form and What They Do

Coronal Mass Ejections (CMEs) are eruptions of magnetised plasma from the Sun's corona, and they represent the primary mechanism by which the Sun can cause major geomagnetic storms at Earth.

**Formation:** CMEs originate in regions of complex, stressed magnetic field in the solar corona. When magnetic field lines become sufficiently twisted or sheared — often above active sunspot regions — they can suddenly reconnect in a lower-energy configuration. The stored magnetic energy (potentially 10²⁵ joules) is explosively converted into:
- Kinetic energy of the ejected plasma (~1–10 billion tons of material)
- Radiation (the associated solar flare)
- Energetic particle acceleration

**Structure:** A CME consists of three parts: a leading compressed shock, a dark cavity of low-density magnetic flux rope, and a bright core of prominence material. This "three-part structure" is visible in coronagraph imagery from SOHO and STEREO.

**Speed:** CMEs range from ~250 km/s to over 3,000 km/s. The fastest events reach Earth in under 24 hours; slower ones take 3–4 days.

**Geoeffectiveness:** A CME causes a geomagnetic storm only if its embedded magnetic field has a sustained southward component (negative Bz). This is difficult to predict until the CME reaches the L1 Lagrange point (1.5 million km upstream of Earth), giving 15–60 minutes of warning.

**NOAA forecasting:** Space Weather Prediction Center (SWPC) issues G-scale (G1–G5) geomagnetic storm warnings based on CME observations and solar wind measurements from DSCOVR and ACE satellites.`,
  },
  {
    keywords: ['heliosphere', 'boundary', 'heliopause', 'interstellar'],
    title:    'The Heliosphere and Its Boundary',
    body: `## The Heliosphere — Our Solar System's Bubble

The heliosphere is the vast region of space dominated by the Sun's magnetic field and solar wind, forming a protective bubble that shields the solar system from the interstellar medium.

**Structure:** The heliosphere has distinct regions:

1. **Solar wind** — the continuous stream of charged particles (mostly protons and electrons) that flows outward from the Sun at 400–800 km/s, carrying the Sun's magnetic field throughout the solar system

2. **Termination shock** — at ~85–100 AU, the solar wind slows from supersonic to subsonic as it encounters the pressure of the interstellar medium. Voyager 1 crossed this boundary in 2004 at 94 AU; Voyager 2 in 2007 at 84 AU

3. **Heliosheath** — the turbulent region between the termination shock and heliopause, filled with slow, hot, compressed solar wind. This region is ~30–40 AU thick

4. **Heliopause** — the true boundary of the heliosphere, where the solar wind pressure equals the interstellar medium pressure. Voyager 1 crossed this at 121 AU in 2012, entering interstellar space

5. **Bow shock** (debated) — some models predict a shock wave where the interstellar medium compresses ahead of the moving heliosphere, though recent data suggest it may be a gentler "bow wave"

**Shape:** The heliosphere is not spherical. It is elongated in the direction of the Sun's travel through the galaxy (toward the constellation Hercules at ~20 km/s), creating a comet-like shape with a shorter "nose" (~100 AU) and an extended tail (estimated 1,000+ AU, never directly measured).

**Importance:** The heliosphere deflects ~70% of galactic cosmic rays, significantly reducing radiation exposure throughout the solar system.`,
  },
]

/**
 * Score how well an entry matches a query using keyword frequency.
 */
function score(entry: KBEntry, query: string): number {
  const q = query.toLowerCase()
  return entry.keywords.reduce((s, kw) => s + (q.includes(kw) ? 1 : 0), 0)
}

/**
 * Find the best matching knowledge base entry for a query.
 * Returns null if no keywords match.
 */
export function findKBEntry(query: string): KBEntry | null {
  const scored = KNOWLEDGE_BASE.map((e) => ({ e, s: score(e, query) })).filter((x) => x.s > 0)
  if (scored.length === 0) return null
  return scored.sort((a, b) => b.s - a.s)[0].e
}

/**
 * Generate a context-aware response for queries not in the knowledge base.
 */
export function genericResponse(query: string, context: string): string {
  return `## Research Query: ${query}

${context ? `**Current cosmic conditions:** ${context}\n\n` : ''}This query falls outside the built-in knowledge base. To enable full AI-powered responses covering any astronomy or astrology topic, add your **Anthropic API key** to \`.env.local\`:

\`\`\`
ANTHROPIC_API_KEY=sk-ant-...
\`\`\`

Your key is used only for your own queries — each response costs approximately $0.001 using Claude Haiku.

**Get a free key:** [console.anthropic.com](https://console.anthropic.com/settings/keys)`
}
