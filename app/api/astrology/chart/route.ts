/**
 * Natal Chart API — calculates a full natal chart using astronomy-engine.
 *
 * The engine uses geocentric ecliptic coordinates (tropical zodiac) with
 * accuracy comparable to JPL DE430. House system: Placidus with equal-house
 * fallback above 66° latitude.
 *
 * Timezone note: we approximate UTC from birth longitude until a proper
 * timezone lookup (via a geocoding service) is wired up.
 */

import { NextRequest, NextResponse } from 'next/server'
import { calculateNatalChart } from '@/lib/astrology/ephemeris'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const { birthDate, birthTime, lat, lng } = body as {
      birthDate: string
      birthTime: string
      lat:       number
      lng:       number
    }

    if (!birthDate || !birthTime || lat == null || lng == null) {
      return NextResponse.json(
        { error: 'Missing required fields: birthDate, birthTime, lat, lng' },
        { status: 400 },
      )
    }

    const dateRx = /^\d{4}-\d{2}-\d{2}$/
    const timeRx = /^\d{2}:\d{2}$/
    if (!dateRx.test(birthDate) || !timeRx.test(birthTime)) {
      return NextResponse.json(
        { error: 'birthDate must be YYYY-MM-DD, birthTime must be HH:MM' },
        { status: 400 },
      )
    }

    const chart = calculateNatalChart(birthDate, birthTime, lat, lng)
    return NextResponse.json(chart)
  } catch (e) {
    console.error('Chart calculation error:', e)
    return NextResponse.json({ error: 'Chart calculation failed' }, { status: 500 })
  }
}
