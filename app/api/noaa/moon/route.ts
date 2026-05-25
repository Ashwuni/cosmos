/**
 * Moon Phase API — computed server-side via astronomy-engine (JPL accuracy).
 * Cached 1 hour since the phase changes slowly.
 */

import { NextResponse } from 'next/server'
import { getMoonPhase } from '@/lib/api/noaa'

export const revalidate = 3600

export async function GET() {
  try {
    const data = getMoonPhase() // synchronous
    return NextResponse.json(data)
  } catch (e) {
    console.error('Moon phase error:', e)
    return NextResponse.json({ error: 'Failed to calculate moon phase' }, { status: 500 })
  }
}
