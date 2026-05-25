import { NextRequest, NextResponse } from 'next/server'
import { calculateNatalChart, calculateSynastry } from '@/lib/astrology/ephemeris'

export async function POST(req: NextRequest) {
  try {
    const { person1, person2 } = await req.json()
    const chart1 = calculateNatalChart(
      person1.birthDate, person1.birthTime, person1.lat, person1.lng,
    )
    const chart2 = calculateNatalChart(
      person2.birthDate, person2.birthTime, person2.lat, person2.lng,
    )
    const result = calculateSynastry(chart1, chart2)
    return NextResponse.json({
      ...result,
      person1: { sunSign: chart1.sunSign, moonSign: chart1.moonSign, risingSign: chart1.risingSign },
      person2: { sunSign: chart2.sunSign, moonSign: chart2.moonSign, risingSign: chart2.risingSign },
    })
  } catch {
    return NextResponse.json({ error: 'Compatibility calculation failed' }, { status: 500 })
  }
}
