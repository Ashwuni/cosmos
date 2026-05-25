'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { nebulaVertexShader, nebulaFragmentShader } from '@/shaders/nebula.glsl'

interface NebulaBackgroundProps {
  color1?: string
  color2?: string
  color3?: string
  intensity?: number
}

export function NebulaBackground({
  color1 = '#0a0025',
  color2 = '#1a0040',
  color3 = '#000d1a',
  intensity = 0.85,
}: NebulaBackgroundProps) {
  const meshRef = useRef<THREE.Mesh>(null)

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor1: { value: new THREE.Color(color1) },
      uColor2: { value: new THREE.Color(color2) },
      uColor3: { value: new THREE.Color(color3) },
      uIntensity: { value: intensity },
    }),
    [color1, color2, color3, intensity],
  )

  useFrame((_, delta) => {
    uniforms.uTime.value += delta
  })

  return (
    <mesh ref={meshRef} scale={[20, 20, 1]} position={[0, 0, -10]}>
      <planeGeometry args={[2, 2, 128, 128]} />
      <shaderMaterial
        vertexShader={nebulaVertexShader}
        fragmentShader={nebulaFragmentShader}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.FrontSide}
      />
    </mesh>
  )
}
