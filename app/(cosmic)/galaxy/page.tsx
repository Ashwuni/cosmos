/**
 * Galaxy — Synastry Social Network.
 *
 * Users appear as stars in a procedural spiral galaxy. Compatibility is derived
 * from cosine similarity between 10-dimensional planetary-longitude vectors.
 * This is an exploratory representation — not a validated compatibility system.
 */

'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera } from '@react-three/drei'
import { Star, Users, ChevronRight } from 'lucide-react'
import { CosmicHeader } from '@/components/cosmic/CosmicHeader'
import { GlassPanel, CosmicBadge, GlowText, CosmicDivider } from '@/components/ui/GlassPanel'
import { SectionLabel, DataRow, IconBadge, EmptyState } from '@/components/ui/Primitives'
import { GalaxyScene } from '@/components/three/GalaxyParticles'
import { useCosmicStore } from '@/store'
import { ZODIAC_SIGNS, seededRandom, cosineDistance } from '@/lib/utils'
import { EASE_OUT_EXPO } from '@/lib/design'
import type { GalaxyStar } from '@/types'

// ─── Demo population ──────────────────────────────────────────────────────────

const PROFILES = [
  { name: 'Lyra',    sunSign: 'Aries'       },
  { name: 'Orion',   sunSign: 'Scorpio'     },
  { name: 'Nova',    sunSign: 'Aquarius'    },
  { name: 'Vega',    sunSign: 'Pisces'      },
  { name: 'Soleil',  sunSign: 'Leo'         },
  { name: 'Aether',  sunSign: 'Gemini'      },
  { name: 'Celeste', sunSign: 'Cancer'      },
  { name: 'Zephyr',  sunSign: 'Libra'       },
  { name: 'Rigel',   sunSign: 'Capricorn'   },
  { name: 'Lumina',  sunSign: 'Taurus'      },
  { name: 'Nexus',   sunSign: 'Virgo'       },
  { name: 'Zenith',  sunSign: 'Sagittarius' },
]

function buildDemoStars(): GalaxyStar[] {
  const rng = seededRandom(42)

  return PROFILES.map((p, i) => {
    const sign   = ZODIAC_SIGNS.find((z) => z.name === p.sunSign)!
    const angle  = (i / PROFILES.length) * Math.PI * 2
    const r      = 8 + rng() * 12
    const spiral = angle + r * 0.3

    return {
      userId:            `demo-${i}`,
      name:              p.name,
      sunSign:           p.sunSign,
      position: [
        Math.cos(spiral) * r + (rng() - 0.5) * 3,
        (rng() - 0.5) * 5,
        Math.sin(spiral) * r + (rng() - 0.5) * 3,
      ] as [number, number, number],
      color:             sign.color,
      size:              0.15 + rng() * 0.22,
      brightness:        0.5  + rng() * 0.5,
      personalityVector: Array.from({ length: 12 }, () => rng() * 2 - 1),
    }
  })
}

// ─── Star list card ───────────────────────────────────────────────────────────

function StarCard({
  star,
  score,
  selected,
  onClick,
}: {
  star:     GalaxyStar
  score:    number | undefined
  selected: boolean
  onClick:  () => void
}) {
  const sign       = ZODIAC_SIGNS.find((z) => z.name === star.sunSign)!
  const scoreColor =
    score == null  ? star.color :
    score > 80     ? '#44ff88' :
    score > 60     ? '#ffdd44' : '#ff8844'

  return (
    <motion.button
      onClick={onClick}
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.97 }}
      className="w-full text-left p-4 rounded-xl border transition-all cursor-pointer"
      style={{
        borderColor:     selected ? `${star.color}40` : 'rgba(255,255,255,0.06)',
        backgroundColor: selected ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
        boxShadow:       selected ? `0 0 18px ${star.color}20` : 'none',
      }}
    >
      <div className="flex items-center gap-3">
        <div
          className="w-8 h-8 rounded-full flex items-center justify-center text-sm shrink-0"
          style={{
            backgroundColor: `${sign.color}20`,
            border:          `1px solid ${sign.color}40`,
          }}
        >
          {sign.symbol}
        </div>
        <div className="flex flex-col flex-1 min-w-0">
          <span className="text-xs font-mono text-white truncate">{star.name}</span>
          <span className="text-xs font-mono text-slate-500">{star.sunSign}</span>
        </div>
        {score != null && (
          <div className="flex flex-col items-end shrink-0">
            <span className="text-xs font-mono font-bold" style={{ color: scoreColor }}>
              {score.toFixed(0)}%
            </span>
            <span className="text-xs font-mono text-slate-600">resonance</span>
          </div>
        )}
      </div>
    </motion.button>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function GalaxyPage() {
  const { natalChart, galaxyStars, setGalaxyStars } = useCosmicStore()
  const [selectedStar, setSelectedStar] = useState<GalaxyStar | null>(null)

  useEffect(() => {
    if (galaxyStars.length === 0) setGalaxyStars(buildDemoStars())
  }, [galaxyStars.length, setGalaxyStars])

  const compatibilityMap = useMemo<Record<string, number>>(() => {
    if (!natalChart) return {}
    const myVector = natalChart.planets.map((p) => p.longitude / 360)
    return Object.fromEntries(
      galaxyStars.map((star) => {
        if (!star.personalityVector) return [star.userId, 50]
        const dist  = cosineDistance(myVector, star.personalityVector.slice(0, myVector.length))
        const score = Math.max(0, Math.min(100, (1 - dist) * 100))
        return [star.userId, score]
      }),
    )
  }, [galaxyStars, natalChart])

  const sortedStars = useMemo(
    () => [...galaxyStars].sort(
      (a, b) => (compatibilityMap[b.userId] ?? 50) - (compatibilityMap[a.userId] ?? 50),
    ),
    [galaxyStars, compatibilityMap],
  )

  const topMatch = sortedStars[0]

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <CosmicHeader
        title="Synastry Galaxy"
        subtitle={`${galaxyStars.length} Stars · Cosmic Compatibility Network`}
      />

      <div className="flex-1 overflow-hidden flex flex-col lg:flex-row gap-4 p-5">

        {/* Galaxy canvas */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
          className="flex-1 rounded-2xl overflow-hidden border border-white/[0.08] min-h-[300px] relative"
        >
          <Canvas dpr={[1, 1.5]}>
            <PerspectiveCamera makeDefault position={[0, 20, 40]} fov={50} />
            <OrbitControls
              enablePan={false}
              minDistance={15}
              maxDistance={80}
              autoRotate
              autoRotateSpeed={0.15}
            />
            <GalaxyScene
              stars={galaxyStars}
              highlightIds={
                selectedStar ? [selectedStar.userId] :
                topMatch     ? [topMatch.userId]      : []
              }
            />
          </Canvas>

          {/* Overlay hint */}
          <div className="absolute top-4 left-4 flex items-center gap-2 pointer-events-none">
            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400 animate-pulse" />
            <span className="text-xs font-mono text-yellow-400/70 uppercase tracking-wider">
              Drag to explore
            </span>
          </div>
        </motion.div>

        {/* Side panel */}
        <div className="lg:w-72 xl:w-80 flex flex-col gap-3 overflow-y-auto"
          style={{ scrollbarWidth: 'thin', scrollbarColor: '#ffffff10 transparent' }}>

          {/* Top match — only meaningful when user has a natal chart */}
          {natalChart && topMatch && (
            <GlassPanel variant="transcendent" glow glowColor="#8844ff" className="p-5">
              <SectionLabel className="mb-3">✦ Highest Resonance</SectionLabel>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-lg shrink-0"
                  style={{
                    backgroundColor: `${topMatch.color}20`,
                    border:          `1px solid ${topMatch.color}44`,
                    boxShadow:       `0 0 16px ${topMatch.color}44`,
                  }}
                >
                  {ZODIAC_SIGNS.find((z) => z.name === topMatch.sunSign)?.symbol}
                </div>
                <div>
                  <GlowText color={topMatch.color} className="text-sm font-display font-bold">
                    {topMatch.name}
                  </GlowText>
                  <p className="text-xs font-mono text-slate-400 mt-0.5">
                    {topMatch.sunSign} · {(compatibilityMap[topMatch.userId] ?? 0).toFixed(1)}% resonance
                  </p>
                </div>
              </div>
            </GlassPanel>
          )}

          {/* No natal chart — prompt to generate one */}
          {!natalChart && (
            <GlassPanel className="p-5">
              <EmptyState
                icon={<Star size={18} />}
                title="Unlock resonance scores"
                description="Generate your natal chart to see cosmic compatibility with every star."
                action={
                  <a
                    href="/astrology"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-xl text-xs font-mono text-white border border-violet-400/30 bg-violet-500/10 hover:bg-violet-500/20 transition-colors cursor-pointer mt-1"
                  >
                    Get My Chart <ChevronRight size={12} />
                  </a>
                }
              />
            </GlassPanel>
          )}

          {/* Selected star detail */}
          {selectedStar && (
            <GlassPanel className="p-5 flex flex-col gap-3">
              <SectionLabel>Selected Star</SectionLabel>
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-full flex items-center justify-center text-xl shrink-0"
                  style={{
                    backgroundColor: `${selectedStar.color}18`,
                    border:          `1px solid ${selectedStar.color}40`,
                  }}
                >
                  {ZODIAC_SIGNS.find((z) => z.name === selectedStar.sunSign)?.symbol}
                </div>
                <div>
                  <p className="text-sm font-display text-white">{selectedStar.name}</p>
                  <CosmicBadge color={selectedStar.color}>{selectedStar.sunSign}</CosmicBadge>
                </div>
              </div>
              <CosmicDivider />
              {natalChart && (
                <DataRow
                  label="Resonance"
                  value={`${(compatibilityMap[selectedStar.userId] ?? 0).toFixed(1)}%`}
                />
              )}
              <DataRow
                label="Brightness"
                value={`${(selectedStar.brightness * 100).toFixed(0)}%`}
              />
            </GlassPanel>
          )}

          {/* Star list */}
          <GlassPanel className="p-5 flex flex-col gap-3">
            <div className="flex items-center gap-2">
              <Users size={12} className="text-slate-500" />
              <SectionLabel>Constellation Members</SectionLabel>
            </div>
            <div className="flex flex-col gap-2">
              {sortedStars.map((star) => (
                <StarCard
                  key={star.userId}
                  star={star}
                  score={natalChart ? compatibilityMap[star.userId] : undefined}
                  selected={selectedStar?.userId === star.userId}
                  onClick={() =>
                    setSelectedStar((prev) => (prev?.userId === star.userId ? null : star))
                  }
                />
              ))}
            </div>
          </GlassPanel>
        </div>
      </div>
    </div>
  )
}
