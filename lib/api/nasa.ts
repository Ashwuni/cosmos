import type { APODData, NeoWsObject, EPICImage, ISSPosition } from '@/types'

const NASA_KEY = process.env.NASA_API_KEY || 'DEMO_KEY'
const BASE = 'https://api.nasa.gov'

async function fetchWithRetry<T>(url: string, retries = 3): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      const res = await fetch(url, { next: { revalidate: 3600 } })
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
      return res.json() as T
    } catch (e) {
      if (i === retries - 1) throw e
      await new Promise((r) => setTimeout(r, 1000 * (i + 1)))
    }
  }
  throw new Error('Max retries exceeded')
}

export async function getAPOD(): Promise<APODData> {
  return fetchWithRetry<APODData>(`${BASE}/planetary/apod?api_key=${NASA_KEY}`)
}

export async function getNearEarthObjects(
  startDate: string,
  endDate: string,
): Promise<NeoWsObject[]> {
  const data = await fetchWithRetry<{ near_earth_objects: Record<string, NeoWsObject[]> }>(
    `${BASE}/neo/rest/v1/feed?start_date=${startDate}&end_date=${endDate}&api_key=${NASA_KEY}`,
  )
  return Object.values(data.near_earth_objects).flat()
}

export async function getEPICImages(): Promise<EPICImage[]> {
  try {
    const images = await fetchWithRetry<EPICImage[]>(
      `${BASE}/EPIC/api/natural?api_key=${NASA_KEY}`,
    )
    return images.slice(0, 6)
  } catch {
    return []
  }
}

export function getEPICImageUrl(image: EPICImage): string {
  const date = image.date.split(' ')[0].replaceAll('-', '/')
  return `https://epic.gsfc.nasa.gov/archive/natural/${date}/png/${image.image}.png`
}

export async function getISSPosition(): Promise<ISSPosition> {
  const data = await fetchWithRetry<{
    iss_position: { latitude: string; longitude: string }
    timestamp: number
  }>('https://api.open-notify.org/iss-now.json')
  return {
    latitude: parseFloat(data.iss_position.latitude),
    longitude: parseFloat(data.iss_position.longitude),
    altitude: 408,
    velocity: 27600,
    timestamp: data.timestamp,
  }
}

export async function getMarsWeather() {
  try {
    return fetchWithRetry(
      `${BASE}/insight_weather/?api_key=${NASA_KEY}&feedtype=json&ver=1.0`,
    )
  } catch {
    return null
  }
}
