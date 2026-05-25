import OpenAI from 'openai'

export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function streamCosmicInsight(
  prompt: string,
  systemPrompt: string,
): Promise<ReadableStream> {
  const stream = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt },
    ],
    stream: true,
    temperature: 0.8,
    max_tokens: 800,
  })

  return new ReadableStream({
    async start(controller) {
      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content ?? ''
        if (text) controller.enqueue(new TextEncoder().encode(text))
      }
      controller.close()
    },
  })
}

export async function generateCosmicNarrative(context: {
  planets?: string
  moonPhase?: string
  solarActivity?: string
  kpIndex?: number
  transits?: string
}): Promise<string> {
  const prompt = `Given this cosmic context:
- Planetary positions: ${context.planets ?? 'standard'}
- Moon phase: ${context.moonPhase ?? 'unknown'}
- Solar activity: ${context.solarActivity ?? 'calm'}
- Geomagnetic K-index: ${context.kpIndex ?? 2}
- Active transits: ${context.transits ?? 'none'}

Generate a 3-sentence cosmic intelligence narrative that synthesizes these forces into a meaningful, evocative, and non-deterministic observation. Frame it as an explorer reporting from the edge of understanding — poetic, intelligent, grounded in the data but resonant with meaning.`

  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content:
          'You are COSMOS, an AI cosmic intelligence. Your observations bridge astronomy, pattern recognition, and human experience. Never make absolute claims. Always speak with wonder and precision.',
      },
      { role: 'user', content: prompt },
    ],
    temperature: 0.85,
    max_tokens: 300,
  })

  return res.choices[0]?.message?.content ?? 'The cosmos remains in contemplative silence.'
}

export async function generatePersonalityVector(chart: {
  sunSign: string
  moonSign: string
  risingSign: string
  dominantPlanets: string[]
}): Promise<number[]> {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content:
          'Generate a 12-dimensional personality vector based on astrological data. Return ONLY a JSON array of 12 numbers between -1 and 1.',
      },
      {
        role: 'user',
        content: `Sun: ${chart.sunSign}, Moon: ${chart.moonSign}, Rising: ${chart.risingSign}, Dominant planets: ${chart.dominantPlanets.join(', ')}`,
      },
    ],
    temperature: 0.3,
    response_format: { type: 'json_object' },
  })

  try {
    const data = JSON.parse(res.choices[0]?.message?.content ?? '{}')
    return (data.vector ?? Array.from({ length: 12 }, () => Math.random() * 2 - 1)) as number[]
  } catch {
    return Array.from({ length: 12 }, () => Math.random() * 2 - 1)
  }
}

export async function researchQuestion(
  question: string,
  context: string,
): Promise<{ answer: string; sources: string[] }> {
  const res = await openai.chat.completions.create({
    model: 'gpt-4o',
    messages: [
      {
        role: 'system',
        content: `You are the COSMOS Research Agent — an expert in astronomy, astrology, space weather, and cosmic patterns.
        You have access to: ${context}
        Answer questions with precision, cite specific phenomena, and always note when something is speculative vs established science.
        Return JSON with keys: answer (string), sources (array of strings).`,
      },
      { role: 'user', content: question },
    ],
    temperature: 0.6,
    response_format: { type: 'json_object' },
  })

  try {
    return JSON.parse(res.choices[0]?.message?.content ?? '{}') as { answer: string; sources: string[] }
  } catch {
    return {
      answer: res.choices[0]?.message?.content ?? 'Unable to retrieve information.',
      sources: [],
    }
  }
}
