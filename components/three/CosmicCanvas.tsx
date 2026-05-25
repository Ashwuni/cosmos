'use client'

import { Canvas } from '@react-three/fiber'
import { Stars, AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import { Suspense, useState } from 'react'
import { StarField } from './StarField'
import { NebulaBackground } from './NebulaBackground'
import { FloatingPlanet } from './FloatingPlanet'

interface CosmicCanvasProps {
  showPlanets?: boolean
  interactive?: boolean
  intensity?: 'minimal' | 'medium' | 'full'
  className?: string
}

export function CosmicCanvas({
  showPlanets = true,
  intensity = 'full',
  className = '',
}: CosmicCanvasProps) {
  const [dpr, setDpr] = useState(1.5)

  return (
    <div className={`absolute inset-0 ${className}`}>
      <Canvas
        dpr={dpr}
        camera={{ position: [0, 0, 8], fov: 60, near: 0.1, far: 1000 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      >
        <PerformanceMonitor
          onDecline={() => setDpr(Math.max(dpr - 0.5, 0.5))}
          onIncline={() => setDpr(Math.min(dpr + 0.25, 2))}
        />
        <AdaptiveDpr pixelated />

        <Suspense fallback={null}>
          <NebulaBackground />
          <StarField count={intensity === 'minimal' ? 2000 : intensity === 'medium' ? 5000 : 8000} />
          <Stars radius={80} depth={40} count={2000} factor={3} saturation={0} fade speed={1} />

          {showPlanets && intensity !== 'minimal' && (
            <>
              <FloatingPlanet
                position={[-6, 2, -8]}
                radius={2.2}
                color="#1a2466"
                atmosphereColor="#3355ff"
                emissiveColor="#000820"
                orbitRadius={0}
                rotationSpeed={0.05}
              />
              <FloatingPlanet
                position={[8, -3, -12]}
                radius={1.4}
                color="#662233"
                atmosphereColor="#ff3355"
                emissiveColor="#220011"
                orbitRadius={0}
                rotationSpeed={0.08}
              />
              <FloatingPlanet
                position={[3, 4, -15]}
                radius={3.0}
                color="#1a3322"
                atmosphereColor="#33ff88"
                emissiveColor="#001108"
                hasRing={true}
                ringColor="#446644"
                orbitRadius={0}
                rotationSpeed={0.03}
              />
              {intensity === 'full' && (
                <>
                  <FloatingPlanet
                    position={[-10, -5, -20]}
                    radius={1.0}
                    color="#332244"
                    atmosphereColor="#aa44ff"
                    emissiveColor="#110022"
                    orbitRadius={0}
                    rotationSpeed={0.12}
                  />
                  <FloatingPlanet
                    position={[12, 6, -18]}
                    radius={0.7}
                    color="#443322"
                    atmosphereColor="#ffaa44"
                    emissiveColor="#110800"
                    orbitRadius={0}
                    rotationSpeed={0.15}
                  />
                </>
              )}
            </>
          )}

          <ambientLight intensity={0.1} />
          <pointLight position={[0, 0, 5]} intensity={0.5} color="#6688ff" />
        </Suspense>
      </Canvas>
    </div>
  )
}
