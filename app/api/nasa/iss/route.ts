/**
 * ISS Position — proxies the Open Notify API.
 *
 * Open Notify (api.open-notify.org) provides the ISS's real-time latitude,
 * longitude, and timestamp. We add altitude (stable ~408 km) and velocity
 * (stable ~27,600 km/h) which don't vary significantly.
 *
 * Falls back to a known-good position if the upstream is unreachable.
 */

import { NextResponse } from 'next/server'
import type { ISSPosition } from '@/types'

const FALLBACK: ISSPosition = {
  latitude:  0,
  longitude: 0,
  altitude:  408,
  velocity:  27600,
  timestamp: Math.floor(Date.now() / 1000),
}

export async function GET() {
  try {
    const res = await fetch('http://api.open-notify.org/iss-now.json', {
      signal: AbortSignal.timeout(5000),
      cache:  'no-store',
    })

    if (!res.ok) throw new Error('upstream error')

    const data = await res.json() as {
      iss_position: { latitude: string; longitude: string }
      timestamp:    number
    }

    return NextResponse.json({
      latitude:  parseFloat(data.iss_position.latitude),
      longitude: parseFloat(data.iss_position.longitude),
      altitude:  408,
      velocity:  27600,
      timestamp: data.timestamp,
    } satisfies ISSPosition)
  } catch {
    return NextResponse.json({ ...FALLBACK, timestamp: Math.floor(Date.now() / 1000) })
  }
}
