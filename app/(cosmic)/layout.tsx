/**
 * Cosmic Layout — shell wrapping all authenticated cosmic routes.
 *
 * Responsibilities:
 *  • Loads live space-weather data (NOAA K-index, moon phase, ISS position)
 *    on mount and refreshes every 5 minutes.
 *  • Renders the 3D ambient background canvas at z-0.
 *  • Renders the collapsible sidebar nav.
 *  • Animates page content in from the right on route change.
 */

'use client'

import { useEffect } from 'react'
import dynamic from 'next/dynamic'
import { motion } from 'framer-motion'
import { CosmicNav } from '@/components/ui/CosmicNav'
import { useCosmicStore } from '@/store'

// Loaded dynamically so Three.js doesn't appear in the SSR bundle
const CosmicCanvas = dynamic(
  () => import('@/components/three/CosmicCanvas').then((m) => m.CosmicCanvas),
  { ssr: false },
)

const REFRESH_INTERVAL_MS = 5 * 60 * 1000 // 5 minutes

export default function CosmicLayout({ children }: { children: React.ReactNode }) {
  const { setSpaceWeather, setMoonPhase, setISSPosition } = useCosmicStore()

  useEffect(() => {
    async function loadSpaceData() {
      // Fetch in parallel; each falls back gracefully if the upstream is down
      const [weather, moon, iss] = await Promise.allSettled([
        fetch('/api/noaa/weather').then((r) => (r.ok ? r.json() : null)),
        fetch('/api/noaa/moon').then((r)    => (r.ok ? r.json() : null)),
        fetch('/api/nasa/iss').then((r)     => (r.ok ? r.json() : null)),
      ])

      if (weather.status === 'fulfilled' && weather.value) setSpaceWeather(weather.value)
      if (moon.status    === 'fulfilled' && moon.value)    setMoonPhase(moon.value)
      if (iss.status     === 'fulfilled' && iss.value)     setISSPosition(iss.value)
    }

    loadSpaceData()
    const interval = setInterval(loadSpaceData, REFRESH_INTERVAL_MS)
    return () => clearInterval(interval)
  }, [setSpaceWeather, setMoonPhase, setISSPosition])

  return (
    <div className="h-dvh w-full flex bg-[#00010a] overflow-hidden">
      {/* Ambient 3D starfield — rendered behind all content */}
      <div className="fixed inset-0 z-0">
        <CosmicCanvas showPlanets={false} intensity="minimal" />
      </div>
      <div className="fixed inset-0 z-0 cosmos-grid opacity-20 pointer-events-none" />

      {/* Sidebar navigation */}
      <div className="relative z-30 flex-shrink-0">
        <CosmicNav />
      </div>

      {/* Page content — animates in on route change */}
      <main className="relative z-10 flex-1 flex flex-col min-w-0 overflow-hidden">
        <motion.div
          className="flex-1 flex flex-col overflow-hidden"
          initial={{ opacity: 0, x: 8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        >
          {children}
        </motion.div>
      </main>
    </div>
  )
}
