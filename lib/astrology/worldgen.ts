import type { NatalChart, PersonalityWorld, BiomeType, TerrainParams, AtmosphereParams, WaterParams, StructureParams, ParticleParams } from '@/types'
import { seededRandom } from '@/lib/utils'

function chartToSeed(chart: NatalChart): number {
  const sum = chart.planets.reduce((acc, p) => acc + Math.floor(p.longitude), 0)
  return sum + Math.floor(chart.ascendant) * 1000 + Math.floor(chart.midheaven) * 100
}

function getPlanetInfluence(chart: NatalChart, planet: string): number {
  const p = chart.planets.find((pl) => pl.name === planet)
  if (!p) return 0
  const isAngular = [1, 4, 7, 10].includes(p.house)
  return (isAngular ? 2 : 1)
}

export function generatePersonalityWorld(chart: NatalChart): PersonalityWorld {
  const seed = chartToSeed(chart)
  const rng = seededRandom(seed)

  // Determine biome from dominant planetary influences
  const mars = getPlanetInfluence(chart, 'Mars')
  const neptune = getPlanetInfluence(chart, 'Neptune')
  const saturn = getPlanetInfluence(chart, 'Saturn')
  const venus = getPlanetInfluence(chart, 'Venus')
  const moon = getPlanetInfluence(chart, 'Moon')
  const uranus = getPlanetInfluence(chart, 'Uranus')

  const sunSign = chart.sunSign
  const element = getElement(sunSign)

  let biome: BiomeType
  if (mars > 2 && element === 'fire') biome = 'volcanic'
  else if (neptune > 1.5 || moon > 2) biome = 'oceanic'
  else if (saturn > 2) biome = 'ruins'
  else if (venus > 1.5) biome = 'celestial'
  else if (uranus > 1.5) biome = 'crystalline'
  else if (element === 'water') biome = 'oceanic'
  else if (element === 'earth') biome = 'forest'
  else if (element === 'air') biome = 'nebular'
  else biome = 'frozen'

  const terrainParams: TerrainParams = {
    octaves: 4 + Math.floor(rng() * 4),
    persistence: 0.3 + rng() * 0.4,
    scale: 0.2 + rng() * 0.3,
    amplitude: biomeAmplitude(biome),
    ...biomeColors(biome, rng),
  }

  const atmosphereParams: AtmosphereParams = {
    fogColor: biomeFogColor(biome),
    fogDensity: 0.01 + rng() * 0.03,
    skyColor1: biomeSkyColor1(biome),
    skyColor2: biomeSkyColor2(biome),
    hasAurora: chart.planets.find((p) => p.name === 'Uranus' && p.house <= 4) != null,
    cloudDensity: rng() * 0.6,
  }

  const waterParams: WaterParams = {
    color: biome === 'volcanic' ? '#aa2200' : biome === 'nebular' ? '#220066' : '#003399',
    opacity: 0.6 + rng() * 0.3,
    waveHeight: 0.05 + rng() * 0.15,
    waveSpeed: 0.5 + rng() * 1.5,
    hasWater: biome !== 'volcanic' && biome !== 'frozen' && rng() > 0.3,
  }

  const structureType = biomeStructure(biome)
  const structureParams: StructureParams = {
    type: structureType,
    density: 0.3 + rng() * 0.7,
    color: biomeStructureColor(biome),
    glowIntensity: 0.2 + rng() * 0.8,
  }

  const particleParams: ParticleParams = {
    count: 200 + Math.floor(rng() * 800),
    color: biomeParticleColor(biome),
    size: 0.02 + rng() * 0.06,
    speed: 0.1 + rng() * 0.5,
    type: biomeParticleType(biome),
  }

  return {
    userId: '',
    seed,
    biome,
    terrainParams,
    atmosphereParams,
    waterParams,
    structureParams,
    particleParams,
  }
}

function getElement(sign: string): 'fire' | 'earth' | 'air' | 'water' {
  const fire = ['Aries', 'Leo', 'Sagittarius']
  const earth = ['Taurus', 'Virgo', 'Capricorn']
  const air = ['Gemini', 'Libra', 'Aquarius']
  if (fire.includes(sign)) return 'fire'
  if (earth.includes(sign)) return 'earth'
  if (air.includes(sign)) return 'air'
  return 'water'
}

function biomeAmplitude(biome: BiomeType): number {
  const map: Record<BiomeType, number> = {
    volcanic: 4, oceanic: 1, crystalline: 3, nebular: 2,
    ruins: 2, celestial: 2.5, frozen: 3.5, forest: 2,
  }
  return map[biome]
}

function biomeColors(biome: BiomeType, rng: () => number): { color1: string; color2: string; color3: string } {
  const palettes: Record<BiomeType, [string, string, string]> = {
    volcanic: ['#1a0000', '#4d1100', '#ff3300'],
    oceanic: ['#001122', '#003355', '#004477'],
    crystalline: ['#001133', '#112244', '#88aaff'],
    nebular: ['#110022', '#220044', '#6600aa'],
    ruins: ['#1a1408', '#2e2614', '#5a4e28'],
    celestial: ['#000814', '#001a3d', '#0066ff'],
    frozen: ['#0a1520', '#1a3040', '#88ccff'],
    forest: ['#051005', '#0a2010', '#1a4020'],
  }
  const [c1, c2, c3] = palettes[biome]
  return { color1: c1, color2: c2, color3: c3 }
}

function biomeFogColor(biome: BiomeType): string {
  const map: Record<BiomeType, string> = {
    volcanic: '#220800', oceanic: '#001833', crystalline: '#001144',
    nebular: '#0a0022', ruins: '#1a1408', celestial: '#00041a',
    frozen: '#0a1a2a', forest: '#051008',
  }
  return map[biome]
}

function biomeSkyColor1(biome: BiomeType): string {
  const map: Record<BiomeType, string> = {
    volcanic: '#ff4400', oceanic: '#0044aa', crystalline: '#4488ff',
    nebular: '#6600cc', ruins: '#886644', celestial: '#0033ff',
    frozen: '#aaccff', forest: '#004400',
  }
  return map[biome]
}

function biomeSkyColor2(biome: BiomeType): string {
  const map: Record<BiomeType, string> = {
    volcanic: '#ff8800', oceanic: '#006688', crystalline: '#88ccff',
    nebular: '#aa00ff', ruins: '#ccaa66', celestial: '#0088ff',
    frozen: '#ccddff', forest: '#006600',
  }
  return map[biome]
}

function biomeStructure(biome: BiomeType): StructureParams['type'] {
  const map: Record<BiomeType, StructureParams['type']> = {
    volcanic: 'monoliths', oceanic: 'none', crystalline: 'crystals',
    nebular: 'crystals', ruins: 'ruins', celestial: 'cities',
    frozen: 'monoliths', forest: 'none',
  }
  return map[biome]
}

function biomeStructureColor(biome: BiomeType): string {
  const map: Record<BiomeType, string> = {
    volcanic: '#ff6600', oceanic: '#00aaff', crystalline: '#88aaff',
    nebular: '#aa44ff', ruins: '#886633', celestial: '#44aaff',
    frozen: '#aaccff', forest: '#44aa44',
  }
  return map[biome]
}

function biomeParticleColor(biome: BiomeType): string {
  const map: Record<BiomeType, string> = {
    volcanic: '#ff6600', oceanic: '#44aaff', crystalline: '#88ccff',
    nebular: '#aa44ff', ruins: '#ccaa66', celestial: '#44aaff',
    frozen: '#aaccff', forest: '#44ff88',
  }
  return map[biome]
}

function biomeParticleType(biome: BiomeType): ParticleParams['type'] {
  const map: Record<BiomeType, ParticleParams['type']> = {
    volcanic: 'embers', oceanic: 'bubbles', crystalline: 'stars',
    nebular: 'dust', ruins: 'dust', celestial: 'stars',
    frozen: 'stars', forest: 'petals',
  }
  return map[biome]
}
