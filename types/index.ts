// ─── Core Cosmic Types ────────────────────────────────────────────────────────

export interface CosmicUser {
  id: string
  email: string
  name: string
  birthDate: string
  birthTime: string
  birthPlace: string
  lat: number
  lng: number
  createdAt: string
  natalChart?: NatalChart
  personalityVector?: number[]
}

export interface ZodiacSign {
  name: string
  symbol: string
  element: 'fire' | 'earth' | 'air' | 'water'
  modality: 'cardinal' | 'fixed' | 'mutable'
  rulingPlanet: string
  startDeg: number
  endDeg: number
  color: string
  glowColor: string
}

export interface Planet {
  name: string
  symbol: string
  longitude: number
  latitude: number
  distance: number
  speed: number
  sign: string
  house: number
  degree: number
  minute: number
  retrograde: boolean
  color: string
  glowColor: string
}

export interface Aspect {
  planet1: string
  planet2: string
  type: 'conjunction' | 'sextile' | 'square' | 'trine' | 'opposition' | 'quincunx'
  orb: number
  exact: number
  applying: boolean
  strength: number
}

export interface House {
  number: number
  cusp: number
  sign: string
  planets: string[]
}

export interface NatalChart {
  userId?: string
  birthDate: string
  birthTime: string
  lat: number
  lng: number
  planets: Planet[]
  houses: House[]
  aspects: Aspect[]
  ascendant: number
  midheaven: number
  sunSign: string
  moonSign: string
  risingSign: string
  calculatedAt: string
}

// ─── NASA / NOAA Types ────────────────────────────────────────────────────────

export interface APODData {
  date: string
  explanation: string
  hdurl?: string
  media_type: 'image' | 'video'
  service_version: string
  title: string
  url: string
  copyright?: string
}

export interface NeoWsObject {
  id: string
  name: string
  estimated_diameter: {
    kilometers: { min: number; max: number }
  }
  is_potentially_hazardous: boolean
  close_approach_data: Array<{
    close_approach_date: string
    miss_distance: { kilometers: string; lunar: string }
    relative_velocity: { kilometers_per_hour: string }
  }>
}

export interface EPICImage {
  identifier: string
  caption: string
  image: string
  date: string
  centroid_coordinates: { lat: number; lon: number }
}

export interface SpaceWeather {
  flares: SolarFlare[]
  geomagnetic: GeomagneticStorm[]
  kpIndex: number
  kpForecast: Array<{ time: string; kp: number }>
  solarWind: { speed: number; density: number; pressure: number }
}

export interface SolarFlare {
  flrID: string
  beginTime: string
  peakTime: string
  endTime: string
  classType: string
  sourceLocation: string
}

export interface GeomagneticStorm {
  gstID: string
  startTime: string
  allKpIndex: Array<{ observedTime: string; kpIndex: number; source: string }>
}

export interface MoonPhase {
  phase: string
  illumination: number
  age: number
  distance: number
  angularDiameter: number
  nextNewMoon: string
  nextFullMoon: string
  emoji: string
}

export interface ISSPosition {
  latitude: number
  longitude: number
  altitude: number
  velocity: number
  timestamp: number
}

// ─── Cosmic Intelligence Feed ─────────────────────────────────────────────────

export interface CosmicAlert {
  id: string
  type: 'solar' | 'lunar' | 'asteroid' | 'planetary' | 'geomagnetic' | 'ai'
  severity: 'info' | 'warning' | 'critical' | 'transcendent'
  title: string
  summary: string
  aiNarrative?: string
  emotionalForecast?: string
  timestamp: string
  data?: Record<string, unknown>
  tags: string[]
}

export interface CosmicFeedItem {
  id: string
  type: 'transit' | 'weather' | 'asteroid' | 'moon' | 'ai_insight' | 'sync_event'
  title: string
  content: string
  streamContent?: string
  timestamp: string
  severity: 'info' | 'warning' | 'critical' | 'transcendent'
  tags: string[]
  data?: Record<string, unknown>
  expanded?: boolean
}

// ─── Procedural World ─────────────────────────────────────────────────────────

export interface PersonalityWorld {
  userId: string
  seed: number
  biome: BiomeType
  terrainParams: TerrainParams
  atmosphereParams: AtmosphereParams
  waterParams: WaterParams
  structureParams: StructureParams
  particleParams: ParticleParams
}

export type BiomeType =
  | 'volcanic'
  | 'oceanic'
  | 'crystalline'
  | 'nebular'
  | 'ruins'
  | 'celestial'
  | 'frozen'
  | 'forest'

export interface TerrainParams {
  octaves: number
  persistence: number
  scale: number
  amplitude: number
  color1: string
  color2: string
  color3: string
}

export interface AtmosphereParams {
  fogColor: string
  fogDensity: number
  skyColor1: string
  skyColor2: string
  hasAurora: boolean
  cloudDensity: number
}

export interface WaterParams {
  color: string
  opacity: number
  waveHeight: number
  waveSpeed: number
  hasWater: boolean
}

export interface StructureParams {
  type: 'none' | 'ruins' | 'crystals' | 'cities' | 'monoliths'
  density: number
  color: string
  glowIntensity: number
}

export interface ParticleParams {
  count: number
  color: string
  size: number
  speed: number
  type: 'dust' | 'embers' | 'bubbles' | 'stars' | 'petals'
}

// ─── Social Galaxy ────────────────────────────────────────────────────────────

export interface GalaxyStar {
  userId: string
  name: string
  sunSign: string
  position: [number, number, number]
  color: string
  size: number
  brightness: number
  personalityVector: number[]
  compatibilityScore?: number
}

export interface Constellation {
  id: string
  stars: string[]
  connections: Array<[string, string]>
  name: string
  theme: string
}

export interface CompatibilityResult {
  userId1: string
  userId2: string
  overallScore: number
  aspects: {
    emotional: number
    intellectual: number
    spiritual: number
    physical: number
    karmic: number
  }
  sharedPlanets: string[]
  harmonies: string[]
  tensions: string[]
  narrative: string
}

// ─── Research Agent ───────────────────────────────────────────────────────────

export interface ResearchMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  sources?: ResearchSource[]
  visualizations?: ResearchVisualization[]
  timestamp: string
  isStreaming?: boolean
}

export interface ResearchSource {
  title: string
  url?: string
  type: 'nasa' | 'noaa' | 'astrology' | 'ai_generated'
  snippet: string
}

export interface ResearchVisualization {
  type: 'timeline' | 'chart' | 'planet_map' | 'aspect_web'
  data: Record<string, unknown>
}

// ─── Synchronicity Engine ─────────────────────────────────────────────────────

export interface SyncEvent {
  id: string
  timestamp: string
  cosmicFactors: string[]
  worldEvents?: string[]
  sentiment?: number
  kpIndex?: number
  lunarPhase?: string
  planetaryAspects?: string[]
  correlationScore: number
  aiObservation?: string
}

export interface SyncPattern {
  id: string
  name: string
  description: string
  events: SyncEvent[]
  strength: number
  type: 'celestial-social' | 'lunar-emotional' | 'solar-geomagnetic' | 'planetary-cultural'
}

// ─── UI State ─────────────────────────────────────────────────────────────────

export interface UIState {
  sidebarOpen: boolean
  activeView: string
  panelDepth: number
  ambientMode: 'calm' | 'active' | 'intense'
  soundEnabled: boolean
  particleIntensity: number
}
