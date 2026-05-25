import { NextResponse } from 'next/server'
import { getAPOD } from '@/lib/api/nasa'
import type { APODData } from '@/types'

export const revalidate = 3600

// Fallback shown when NASA API is rate-limited or unavailable (DEMO_KEY limits)
const FALLBACK: APODData = {
  date:         '2024-04-08',
  title:        'Total Solar Eclipse Over North America',
  explanation:  'A total solar eclipse swept across North America on April 8, 2024, briefly turning day to night along a path stretching from Mexico through the United States and into Canada. The Moon\'s umbral shadow raced across the continent at over 2,700 km/h as millions of observers experienced totality — some for the first time in their lives.',
  media_type:   'image',
  url:          'https://apod.nasa.gov/apod/image/2404/eclipse2024_labels_1024.jpg',
  service_version: 'v1',
  copyright:    'NASA / APOD',
}

export async function GET() {
  try {
    const data = await getAPOD()
    // NASA returns an error object (not HTTP error) when rate limited
    if ('error' in (data as object)) throw new Error('rate limited')
    return NextResponse.json(data)
  } catch {
    return NextResponse.json(FALLBACK)
  }
}
