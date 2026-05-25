/**
 * Current Transits API — returns today's planetary positions.
 * Used by the Cosmic Feed to build live event cards.
 * Cached 1 hour.
 */

import { NextResponse } from 'next/server'
import { getCurrentTransits } from '@/lib/astrology/ephemeris'

export const revalidate = 3600

export async function GET() {
  try {
    const transits = getCurrentTransits()
    return NextResponse.json(transits)
  } catch (e) {
    console.error('Transit error:', e)
    return NextResponse.json({ error: 'Failed to get transits' }, { status: 500 })
  }
}
