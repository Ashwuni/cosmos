/**
 * World — Procedural Personality Environment.
 *
 * A user's natal chart generates a unique 3D biome via deterministic seeded
 * noise. Planetary influences map to terrain type, atmosphere, water, and
 * particle systems. Built with React Three Fiber + custom GLSL shaders.
 */

'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, PerformanceMonitor } from '@react-three/drei'
import { Globe2, Mountain, Droplets, Wind, Sparkles, ChevronRight } from 'lucide-react'
import { CosmicHeader } from '@/components/cosmic/CosmicHeader'
import { GlassPanel, CosmicBadge, GlowText, CosmicDivider } from '@/components/ui/GlassPanel'
import { SectionLabel, DataRow, IconBadge, EmptyState } from '@/components/ui/Primitives'
import { ProceduralWorldScene } from '@/components/three/ProceduralWorld'
import { useCosmicStore } from '@/store'
import { generatePersonalityWorld } from '@/lib/astrology/worldgen'
import { EASE_OUT_EXPO } from '@/lib/design'
import type { PersonalityWorld } from '@/types'

// ─── Biome descriptions ───────────────────────────────────────────────────────

const BIOME_LORE: Record<string, { title: string; desc: string; traits: string[] }> = {
  volcanic:    {
    title:  'The Volcanic Realm',
    desc:   'Mars energy crystallised into landscape. Volcanic peaks and rivers of glowing lava carve a world of raw creative force and perpetual transformation.',
    traits: ['High ambition', 'Transformative energy', 'Passionate drive', 'Intense presence'],
  },
  oceanic:     {
    title:  'The Oceanic Depths',
    desc:   'Shaped by Neptune\'s dreamscape and lunar tides, your realm is an endless sea of intuition. Ancient wisdom flows beneath bioluminescent waters.',
    traits: ['Deep empathy', 'Fluid intuition', 'Emotional depth', 'Healing presence'],
  },
  crystalline: {
    title:  'The Crystal Expanse',
    desc:   'Uranian frequencies crystallise into geometric perfection — prisms of thought made landscape. Intelligence manifests as pure structure.',
    traits: ['Sharp intellect', 'Systematic thinking', 'Innovative vision', 'Clear perception'],
  },
  nebular:     {
    title:  'The Nebular Cloud',
    desc:   'Air signs dissolve boundaries into pure possibility. Your world exists between states — gaseous, shimmering, alive with potential not yet manifest.',
    traits: ['Expansive thinking', 'Abstract vision', 'Social fluidity', 'Conceptual mastery'],
  },
  ruins:       {
    title:  'The Ancient Ruins',
    desc:   'Saturn\'s gravity etches history into stone. Your realm is layered with time — ancient structures half-reclaimed by nature, holding structural wisdom.',
    traits: ['Disciplined mastery', 'Historical awareness', 'Structural integrity', 'Patient endurance'],
  },
  celestial:   {
    title:  'The Celestial City',
    desc:   'Venus elevates existence into luminous architecture. Your world floats in clouds of gold — cities of light built on Venusian harmonics.',
    traits: ['Aesthetic mastery', 'Relational harmony', 'Creative beauty', 'Magnetic charm'],
  },
  frozen:      {
    title:  'The Frozen Expanse',
    desc:   'Where stillness becomes sacred. Glacial plains reflect stars with mirror clarity, valuing precision, preservation, and crystalline perfection.',
    traits: ['Precise intellect', 'Strategic patience', 'Preserved knowledge', 'Cool clarity'],
  },
  forest:      {
    title:  'The Ancient Forest',
    desc:   'Earth element manifests as boundless living canopy. Ancient trees network consciousness through root systems — breathing, growing, remembering.',
    traits: ['Groundedness', 'Natural wisdom', 'Practical mastery', 'Living abundance'],
  },
}

// ─── Info panel ───────────────────────────────────────────────────────────────

function WorldInfoPanel({ world }: { world: PersonalityWorld }) {
  const lore  = BIOME_LORE[world.biome] ?? BIOME_LORE.oceanic
  const stats = [
    { icon: Mountain, label: 'Terrain',     value: `Amplitude ${world.terrainParams.amplitude.toFixed(1)}` },
    { icon: Droplets, label: 'Water',       value: world.waterParams.hasWater ? `${Math.round(world.waterParams.opacity * 100)}% opacity` : 'Arid' },
    { icon: Wind,     label: 'Atmosphere',  value: world.atmosphereParams.hasAurora ? 'Aurora Active' : 'Clear skies' },
    { icon: Sparkles, label: 'Particles',   value: `${world.particleParams.count} ${world.particleParams.type}` },
  ]

  return (
    <div className="flex flex-col gap-4">
      <GlassPanel className="p-8 flex flex-col gap-5">
        <div className="flex items-center gap-2">
          <CosmicBadge color="#44ff88">{world.biome.toUpperCase()}</CosmicBadge>
          <span className="text-xs font-mono text-slate-600">Seed #{world.seed}</span>
        </div>

        <GlowText as="h2" color="#88ccff" className="font-display text-base font-bold leading-snug">
          {lore.title}
        </GlowText>

        <p className="text-xs font-sans text-slate-400 leading-relaxed">{lore.desc}</p>

        <CosmicDivider />

        <div className="flex flex-col gap-2.5">
          <SectionLabel>Planetary Influences</SectionLabel>
          {lore.traits.map((trait) => (
            <div key={trait} className="flex items-center gap-2.5">
              <div className="w-1 h-1 rounded-full bg-cyan-400 shrink-0" />
              <span className="text-xs font-mono text-slate-300">{trait}</span>
            </div>
          ))}
        </div>
      </GlassPanel>

      <GlassPanel className="p-8 flex flex-col gap-4">
        <SectionLabel>Environment</SectionLabel>
        <div className="grid grid-cols-2 gap-3">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex flex-col gap-2 p-3 rounded-xl bg-white/[0.03] border border-white/[0.05]">
              <div className="flex items-center gap-1.5">
                <Icon size={11} className="text-slate-500" />
                <SectionLabel>{label}</SectionLabel>
              </div>
              <span className="text-xs font-mono text-slate-200">{value}</span>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function WorldPage() {
  const { natalChart, personalityWorld, setPersonalityWorld } = useCosmicStore()
  const [dpr, setDpr] = useState(1.5)

  useEffect(() => {
    if (natalChart && !personalityWorld) {
      setPersonalityWorld(generatePersonalityWorld(natalChart))
    }
  }, [natalChart, personalityWorld, setPersonalityWorld])

  if (!natalChart) {
    return (
      <div className="flex flex-col h-full overflow-hidden">
        <CosmicHeader title="Personality World" subtitle="Procedural 3D Environment" />
        <div className="flex-1 flex items-center justify-center p-8">
          <GlassPanel className="p-10 max-w-md w-full">
            <EmptyState
              icon={<Globe2 size={40} />}
              title="Your World Awaits"
              description="Your natal chart generates a unique procedural world — terrain, biome, weather, and particle systems are all derived from your planetary placements."
              action={
                <a
                  href="/astrology"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-sm font-mono text-white border border-green-400/30 bg-green-500/10 hover:bg-green-500/20 transition-colors cursor-pointer mt-2"
                >
                  Generate Natal Chart <ChevronRight size={14} />
                </a>
              }
            />
          </GlassPanel>
        </div>
      </div>
    )
  }

  const world = personalityWorld ?? generatePersonalityWorld(natalChart)

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <CosmicHeader
        title="Personality World"
        subtitle={`${world.biome.charAt(0).toUpperCase() + world.biome.slice(1)} Biome · Seed ${world.seed}`}
      />

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row gap-4 p-5">

        {/* 3D viewport */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.7, ease: EASE_OUT_EXPO }}
          className="flex-1 rounded-2xl overflow-hidden border border-white/[0.08] min-h-[300px]"
          style={{ boxShadow: '0 0 60px rgba(68, 255, 136, 0.06)' }}
        >
          <Canvas dpr={dpr} shadows>
            <PerformanceMonitor
              onDecline={() => setDpr((d) => Math.max(d - 0.5, 0.5))}
              onIncline={() => setDpr((d) => Math.min(d + 0.25, 2))}
            />
            <PerspectiveCamera makeDefault position={[0, 6, 12]} fov={65} />
            <OrbitControls
              enablePan={false}
              minDistance={4}
              maxDistance={25}
              maxPolarAngle={Math.PI / 2.1}
              autoRotate
              autoRotateSpeed={0.3}
            />
            <ProceduralWorldScene world={world} />
          </Canvas>
        </motion.div>

        {/* Info panel */}
        <div className="lg:w-72 xl:w-80 overflow-y-auto">
          <WorldInfoPanel world={world} />
        </div>
      </div>
    </div>
  )
}
