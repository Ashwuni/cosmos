import { NextResponse } from 'next/server'
import { getSpaceWeather } from '@/lib/api/noaa'

export const revalidate = 1800

export async function GET() {
  try {
    const data = await getSpaceWeather()
    return NextResponse.json(data)
  } catch {
    return NextResponse.json({ error: 'Failed to fetch space weather' }, { status: 500 })
  }
}
