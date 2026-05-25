'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Sphere } from '@react-three/drei'
import * as THREE from 'three'

interface FloatingPlanetProps {
  position?: [number, number, number]
  radius?: number
  color?: string
  emissiveColor?: string
  emissiveIntensity?: number
  orbitRadius?: number
  orbitSpeed?: number
  rotationSpeed?: number
  hasRing?: boolean
  ringColor?: string
  atmosphereColor?: string
}

export function FloatingPlanet({
  position = [0, 0, 0],
  radius = 1,
  color = '#3355ff',
  emissiveColor = '#001133',
  emissiveIntensity = 0.3,
  orbitRadius = 0,
  orbitSpeed = 0.5,
  rotationSpeed = 0.2,
  hasRing = false,
  ringColor = '#886644',
  atmosphereColor = '#3355ff',
}: FloatingPlanetProps) {
  const groupRef = useRef<THREE.Group>(null)
  const planetRef = useRef<THREE.Mesh>(null)
  const atmosphereRef = useRef<THREE.Mesh>(null)

  const origin = useMemo(() => new THREE.Vector3(...position), [position])
  const angle = useRef(Math.random() * Math.PI * 2)

  const atmosphereUniforms = useMemo(
    () => ({
      uColor: { value: new THREE.Color(atmosphereColor) },
      uTime: { value: 0 },
    }),
    [atmosphereColor],
  )

  useFrame((_, delta) => {
    if (!groupRef.current) return
    angle.current += delta * orbitSpeed

    if (orbitRadius > 0) {
      groupRef.current.position.set(
        origin.x + Math.cos(angle.current) * orbitRadius,
        origin.y + Math.sin(angle.current * 0.3) * 0.5,
        origin.z + Math.sin(angle.current) * orbitRadius,
      )
    }

    if (planetRef.current) {
      planetRef.current.rotation.y += delta * rotationSpeed
    }

    atmosphereUniforms.uTime.value += delta
  })

  return (
    <group ref={groupRef} position={orbitRadius === 0 ? position : undefined}>
      {/* Planet body */}
      <Sphere ref={planetRef} args={[radius, 64, 64]}>
        <meshStandardMaterial
          color={color}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.6}
          metalness={0.1}
        />
      </Sphere>

      {/* Atmosphere glow */}
      <Sphere ref={atmosphereRef} args={[radius * 1.12, 32, 32]}>
        <meshBasicMaterial
          color={atmosphereColor}
          transparent
          opacity={0.08}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </Sphere>

      {/* Outer glow */}
      <Sphere args={[radius * 1.25, 16, 16]}>
        <meshBasicMaterial
          color={atmosphereColor}
          transparent
          opacity={0.03}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </Sphere>

      {/* Point light */}
      <pointLight color={atmosphereColor} intensity={1.5} distance={radius * 8} decay={2} />

      {/* Ring */}
      {hasRing && (
        <mesh rotation={[Math.PI / 2.5, 0, 0]}>
          <torusGeometry args={[radius * 1.6, radius * 0.15, 4, 64]} />
          <meshStandardMaterial
            color={ringColor}
            emissive={ringColor}
            emissiveIntensity={0.2}
            transparent
            opacity={0.7}
          />
        </mesh>
      )}
    </group>
  )
}
