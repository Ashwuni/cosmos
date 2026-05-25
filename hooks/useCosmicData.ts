'use client'

import { useEffect, useRef } from 'react'
import { useCosmicStore } from '@/store'

export function useISSTracker(intervalMs = 10000) {
  const { setISSPosition } = useCosmicStore()
  const timerRef = useRef<ReturnType<typeof setInterval> | undefined>(undefined)

  useEffect(() => {
    const fetchISS = async () => {
      try {
        const res = await window.fetch('/api/nasa/iss')
        if (!res.ok) return
        const data = await res.json()
        setISSPosition(data)
      } catch { /* silent */ }
    }

    fetchISS()
    timerRef.current = setInterval(fetchISS, intervalMs)
    return () => clearInterval(timerRef.current)
  }, [intervalMs, setISSPosition])
}

export function useSpaceWeatherRefresh(intervalMs = 5 * 60 * 1000) {
  const { setSpaceWeather, setMoonPhase } = useCosmicStore()

  useEffect(() => {
    const refresh = async () => {
      try {
        const [weather, moon] = await Promise.all([
          window.fetch('/api/noaa/weather').then((r) => r.json()),
          window.fetch('/api/noaa/moon').then((r) => r.json()),
        ])
        if (!weather.error) setSpaceWeather(weather)
        if (!moon.error) setMoonPhase(moon)
      } catch { /* silent */ }
    }

    refresh()
    const t = setInterval(refresh, intervalMs)
    return () => clearInterval(t)
  }, [intervalMs, setSpaceWeather, setMoonPhase])
}
