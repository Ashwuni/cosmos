'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import * as THREE from 'three'
import {
  terrainVertexShader,
  terrainFragmentShader,
  waterVertexShader,
  waterFragmentShader,
  auroraVertexShader,
  auroraFragmentShader,
} from '@/shaders/nebula.glsl'
import type { PersonalityWorld } from '@/types'

interface ProceduralWorldProps {
  world: PersonalityWorld
}

function Terrain({ params, atmosphereColor }: {
  params: PersonalityWorld['terrainParams']
  atmosphereColor: string
}) {
  const meshRef = useRef<THREE.Mesh>(null)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uAmplitude: { value: params.amplitude },
      uColor1: { value: new THREE.Color(params.color1) },
      uColor2: { value: new THREE.Color(params.color2) },
      uColor3: { value: new THREE.Color(params.color3) },
    }),
    [params],
  )

  useFrame((_, delta) => {
    uniforms.uTime.value += delta * 0.1
  })

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2, 0]}>
      <planeGeometry args={[40, 40, 128, 128]} />
      <shaderMaterial
        vertexShader={terrainVertexShader}
        fragmentShader={terrainFragmentShader}
        uniforms={uniforms}
      />
    </mesh>
  )
}

function Water({ params }: { params: PersonalityWorld['waterParams'] }) {
  const meshRef = useRef<THREE.Mesh>(null)
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(params.color) },
    }),
    [params.color],
  )

  useFrame((_, delta) => {
    uniforms.uTime.value += delta
  })

  if (!params.hasWater) return null

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.3, 0]}>
      <planeGeometry args={[40, 40, 32, 32]} />
      <shaderMaterial
        vertexShader={waterVertexShader}
        fragmentShader={waterFragmentShader}
        uniforms={uniforms}
        transparent
        opacity={params.opacity}
        depthWrite={false}
      />
    </mesh>
  )
}

function AuroraLayer({ show, kpIndex = 2 }: { show: boolean; kpIndex?: number }) {
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uIntensity: { value: kpIndex / 9 },
    }),
    [kpIndex],
  )

  useFrame((_, delta) => {
    uniforms.uTime.value += delta * 0.5
  })

  if (!show) return null

  return (
    <mesh position={[0, 15, -15]} rotation={[0.3, 0, 0]}>
      <planeGeometry args={[60, 20, 32, 8]} />
      <shaderMaterial
        vertexShader={auroraVertexShader}
        fragmentShader={auroraFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  )
}

function Structures({ params }: { params: PersonalityWorld['structureParams'] }) {
  const instances = useMemo(() => {
    if (params.type === 'none') return []
    return Array.from({ length: Math.floor(params.density * 20) }, (_, i) => ({
      x: (Math.random() - 0.5) * 30,
      z: (Math.random() - 0.5) * 30,
      scale: 0.5 + Math.random() * 2,
      rotation: Math.random() * Math.PI * 2,
      id: i,
    }))
  }, [params])

  if (params.type === 'none') return null

  return (
    <>
      {instances.map(({ x, z, scale, rotation, id }) => (
        <group key={id} position={[x, -2 + scale * 0.5, z]} rotation={[0, rotation, 0]}>
          {params.type === 'crystals' && (
            <mesh>
              <coneGeometry args={[0.2 * scale, scale * 2, 6]} />
              <meshStandardMaterial
                color={params.color}
                emissive={params.color}
                emissiveIntensity={params.glowIntensity}
                transparent
                opacity={0.85}
              />
            </mesh>
          )}
          {params.type === 'monoliths' && (
            <mesh>
              <boxGeometry args={[0.3 * scale, scale * 3, 0.3 * scale]} />
              <meshStandardMaterial
                color={params.color}
                emissive={params.color}
                emissiveIntensity={params.glowIntensity * 0.3}
                roughness={0.2}
                metalness={0.8}
              />
            </mesh>
          )}
          {params.type === 'ruins' && (
            <group>
              <mesh position={[0, 0, 0]}>
                <boxGeometry args={[scale, scale * 0.2, scale]} />
                <meshStandardMaterial color={params.color} roughness={0.9} />
              </mesh>
              <mesh position={[scale * 0.3, scale * 0.6, 0]}>
                <boxGeometry args={[0.2, scale * 1.2, 0.2]} />
                <meshStandardMaterial color={params.color} roughness={0.9} />
              </mesh>
            </group>
          )}
        </group>
      ))}
    </>
  )
}

function AmbientParticles({ params }: { params: PersonalityWorld['particleParams'] }) {
  const ref = useRef<THREE.Points>(null)

  const { positions } = useMemo(() => {
    const positions = new Float32Array(params.count * 3)
    for (let i = 0; i < params.count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 40
      positions[i * 3 + 1] = Math.random() * 20 - 2
      positions[i * 3 + 2] = (Math.random() - 0.5) * 40
    }
    return { positions }
  }, [params.count])

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y += 0.0003
      const time = state.clock.elapsedTime
      ref.current.position.y = Math.sin(time * 0.1) * 0.5
    }
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={params.size}
        color={params.color}
        transparent
        opacity={0.6}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

export function ProceduralWorldScene({ world }: ProceduralWorldProps) {
  const skyProps = useMemo(() => {
    const isVolcanic = world.biome === 'volcanic'
    const isOceanic = world.biome === 'oceanic'
    const isCelestial = world.biome === 'celestial'

    return {
      sunPosition: [0, isVolcanic ? -0.1 : isOceanic ? 0.3 : 0.5, 1] as [number, number, number],
      inclination: isVolcanic ? 0.7 : isOceanic ? 0.3 : 0.5,
      azimuth: 0.25,
      turbidity: isVolcanic ? 20 : isOceanic ? 4 : 8,
      rayleigh: isVolcanic ? 1 : isOceanic ? 2 : 3,
      mieCoefficient: isVolcanic ? 0.1 : 0.005,
      mieDirectionalG: 0.7,
    }
  }, [world.biome])

  return (
    <>
      <Sky {...skyProps} />
      <fog attach="fog" args={[world.atmosphereParams.fogColor, 20, 60]} />

      <ambientLight intensity={0.3} color={world.atmosphereParams.skyColor1} />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.5}
        color={world.biome === 'volcanic' ? '#ff6633' : '#ffffff'}
        castShadow
      />

      {world.atmosphereParams.hasAurora && (
        <AuroraLayer show kpIndex={7} />
      )}

      <Terrain params={world.terrainParams} atmosphereColor={world.atmosphereParams.skyColor1} />
      <Water params={world.waterParams} />
      <Structures params={world.structureParams} />
      <AmbientParticles params={world.particleParams} />
    </>
  )
}
