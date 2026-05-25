'use client'

import { useRef, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { GalaxyStar } from '@/types'

interface GalaxyParticlesProps {
  stars: GalaxyStar[]
  onSelectStar?: (star: GalaxyStar) => void
  highlightIds?: string[]
}

export function GalaxyParticles({ stars, onSelectStar, highlightIds = [] }: GalaxyParticlesProps) {
  const meshRef = useRef<THREE.Points>(null)
  const { raycaster, camera, gl } = useThree()

  const { positions, colors, sizes } = useMemo(() => {
    const n = Math.max(stars.length, 1)
    const positions = new Float32Array(n * 3)
    const colors = new Float32Array(n * 3)
    const sizes = new Float32Array(n)

    stars.forEach((star, i) => {
      positions[i * 3] = star.position[0]
      positions[i * 3 + 1] = star.position[1]
      positions[i * 3 + 2] = star.position[2]
      const c = new THREE.Color(star.color)
      colors[i * 3] = c.r
      colors[i * 3 + 1] = c.g
      colors[i * 3 + 2] = c.b
      sizes[i] = highlightIds.includes(star.userId)
        ? star.size * 2.5
        : star.size
    })

    return { positions, colors, sizes }
  }, [stars, highlightIds])

  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.0005
    }
  })

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.15}
        vertexColors
        sizeAttenuation
        transparent
        opacity={0.9}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function GalaxyScene({ stars, onSelectStar, highlightIds }: GalaxyParticlesProps) {
  const bgStars = useMemo(() => {
    const n = 5000
    const pos = new Float32Array(n * 3)
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 200
      pos[i * 3 + 1] = (Math.random() - 0.5) * 200
      pos[i * 3 + 2] = (Math.random() - 0.5) * 200
    }
    return pos
  }, [])

  return (
    <>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[bgStars, 3]} />
        </bufferGeometry>
        <pointsMaterial size={0.05} color="#8899ff" transparent opacity={0.4} depthWrite={false} />
      </points>
      <GalaxyParticles stars={stars} onSelectStar={onSelectStar} highlightIds={highlightIds} />
      <ambientLight intensity={0.2} />
      <pointLight position={[0, 0, 0]} intensity={2} color="#6688ff" distance={50} />
    </>
  )
}
