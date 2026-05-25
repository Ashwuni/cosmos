import { NextResponse } from 'next/server'
import { getNearEarthObjects } from '@/lib/api/nasa'

export const revalidate = 7200

export async function GET() {
  try {
    const today = new Date().toISOString().split('T')[0]
    const end = new Date(Date.now() + 7 * 86400000).toISOString().split('T')[0]
    const data = await getNearEarthObjects(today, end)
    const sorted = data.sort((a, b) => {
      const da = parseFloat(a.close_approach_data[0]?.miss_distance.lunar ?? '999')
      const db = parseFloat(b.close_approach_data[0]?.miss_distance.lunar ?? '999')
      return da - db
    })
    return NextResponse.json(sorted.slice(0, 20))
  } catch {
    return NextResponse.json({ error: 'Failed to fetch NEO data' }, { status: 500 })
  }
}
