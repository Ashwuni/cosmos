'use client'

import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Text, Line } from '@react-three/drei'
import * as THREE from 'three'
import type { NatalChart, Planet } from '@/types'
import { ZODIAC_SIGNS } from '@/lib/utils'

interface ZodiacWheelProps {
  chart: NatalChart
  scale?: number
  interactive?: boolean
}

export function ZodiacWheel({ chart, scale = 1, interactive = true }: ZodiacWheelProps) {
  const groupRef = useRef<THREE.Group>(null)

  useFrame((_, delta) => {
    if (groupRef.current && interactive) {
      groupRef.current.rotation.y += delta * 0.05
    }
  })

  const signSegments = useMemo(() => {
    return ZODIAC_SIGNS.map((sign, i) => {
      const startAngle = (i * 30 * Math.PI) / 180 - Math.PI / 2
      const endAngle = ((i + 1) * 30 * Math.PI) / 180 - Math.PI / 2
      const midAngle = (startAngle + endAngle) / 2
      const r = 3.5 * scale
      return { sign, startAngle, endAngle, midAngle, r }
    })
  }, [scale])

  const planetPositions = useMemo(() => {
    return chart.planets.map((planet) => {
      const angle = (planet.longitude * Math.PI) / 180 - Math.PI / 2
      const r = 2.2 * scale
      return {
        planet,
        x: Math.cos(angle) * r,
        y: Math.sin(angle) * r,
        angle,
      }
    })
  }, [chart.planets, scale])

  const aspectLines = useMemo(() => {
    return chart.aspects.slice(0, 20).map((aspect) => {
      const p1 = chart.planets.find((p) => p.name === aspect.planet1)
      const p2 = chart.planets.find((p) => p.name === aspect.planet2)
      if (!p1 || !p2) return null
      const a1 = (p1.longitude * Math.PI) / 180 - Math.PI / 2
      const a2 = (p2.longitude * Math.PI) / 180 - Math.PI / 2
      const r = 2.0 * scale
      const colors: Record<string, string> = {
        trine: '#44ff88',
        sextile: '#44aaff',
        conjunction: '#ffffff',
        opposition: '#ff4444',
        square: '#ff8844',
        quincunx: '#aa44ff',
      }
      return {
        start: [Math.cos(a1) * r, Math.sin(a1) * r, 0] as [number, number, number],
        end: [Math.cos(a2) * r, Math.sin(a2) * r, 0] as [number, number, number],
        color: colors[aspect.type] ?? '#ffffff',
        opacity: 0.3 + aspect.strength * 0.4,
      }
    }).filter(Boolean)
  }, [chart.aspects, chart.planets, scale])

  return (
    <group ref={groupRef}>
      {/* Outer ring */}
      <mesh>
        <torusGeometry args={[4 * scale, 0.02, 16, 128]} />
        <meshBasicMaterial color="#334466" transparent opacity={0.6} />
      </mesh>

      {/* Inner ring */}
      <mesh>
        <torusGeometry args={[2.8 * scale, 0.015, 16, 128]} />
        <meshBasicMaterial color="#223355" transparent opacity={0.4} />
      </mesh>

      {/* Zodiac sign segments */}
      {signSegments.map(({ sign, midAngle, r }) => (
        <group key={sign.name}>
          <Text
            position={[Math.cos(midAngle) * (r - 0.3), Math.sin(midAngle) * (r - 0.3), 0]}
            fontSize={0.25 * scale}
            color={sign.color}
            anchorX="center"
            anchorY="middle"
            font="/fonts/SpaceMono-Regular.ttf"
          >
            {sign.symbol}
          </Text>

          {/* Division line */}
          <Line
            points={[
              [Math.cos(midAngle - (15 * Math.PI) / 180) * 2.8 * scale, Math.sin(midAngle - (15 * Math.PI) / 180) * 2.8 * scale, 0],
              [Math.cos(midAngle - (15 * Math.PI) / 180) * 4 * scale, Math.sin(midAngle - (15 * Math.PI) / 180) * 4 * scale, 0],
            ]}
            color={sign.color}
            lineWidth={0.5}
            transparent
            opacity={0.3}
          />
        </group>
      ))}

      {/* Aspect lines */}
      {aspectLines.map((line, i) =>
        line ? (
          <Line
            key={i}
            points={[line.start, line.end]}
            color={line.color}
            lineWidth={0.5}
            transparent
            opacity={line.opacity}
          />
        ) : null,
      )}

      {/* Planets */}
      {planetPositions.map(({ planet, x, y }) => (
        <group key={planet.name} position={[x, y, 0]}>
          <mesh>
            <sphereGeometry args={[0.12 * scale, 16, 16]} />
            <meshBasicMaterial color={planet.color} />
          </mesh>
          {/* Glow */}
          <mesh>
            <sphereGeometry args={[0.2 * scale, 16, 16]} />
            <meshBasicMaterial
              color={planet.color}
              transparent
              opacity={0.15}
              depthWrite={false}
            />
          </mesh>
          <Text
            position={[0, -0.25 * scale, 0]}
            fontSize={0.14 * scale}
            color={planet.color}
            anchorX="center"
            anchorY="top"
          >
            {planet.symbol}
          </Text>
        </group>
      ))}

      {/* Center */}
      <mesh>
        <circleGeometry args={[0.3 * scale, 32]} />
        <meshBasicMaterial color="#0a0025" transparent opacity={0.9} />
      </mesh>
      <Text
        position={[0, 0, 0.01]}
        fontSize={0.18 * scale}
        color="#8899ff"
        anchorX="center"
        anchorY="middle"
      >
        ✦
      </Text>
    </group>
  )
}
