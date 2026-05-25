import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const body = await req.json()
  const key  = process.env.ANTHROPIC_API_KEY

  if (!key) {
    return new Response(
      'The cosmos maintains its eternal rhythm, beyond current telemetry.',
      { headers: { 'Content-Type': 'text/plain' } },
    )
  }

  try {
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key':         key,
        'anthropic-version': '2023-06-01',
        'Content-Type':      'application/json',
      },
      body: JSON.stringify({
        model:      'claude-haiku-4-5-20251001',
        max_tokens: 280,
        stream:     true,
        system:
          'You are COSMOS, an AI cosmic intelligence. Synthesise astronomical data into poetic, precise 2-3 sentence observations. Never claim causation. Speak with the authority of an explorer on the edge of understanding.',
        messages: [
          {
            role:    'user',
            content: `Cosmic conditions: Moon: ${body.moonPhase ?? 'unknown'}, Solar activity: ${body.solarActivity ?? 'calm'}, K-Index: ${body.kpIndex ?? 2}, Transits: ${body.transits ?? 'none'}. Generate a cosmic intelligence briefing.`,
          },
        ],
      }),
    })

    if (!res.ok) throw new Error('upstream error')

    const stream = new ReadableStream({
      async start(controller) {
        const reader  = res.body?.getReader()
        if (!reader) { controller.close(); return }
        const decoder = new TextDecoder()
        let   buffer  = ''

        while (true) {
          const { done, value } = await reader.read()
          if (done) break
          buffer += decoder.decode(value, { stream: true })

          const lines = buffer.split('\n')
          buffer = lines.pop() ?? ''

          for (const line of lines) {
            if (!line.startsWith('data: ')) continue
            try {
              const event = JSON.parse(line.slice(6))
              if (event.type === 'content_block_delta' && event.delta?.type === 'text_delta') {
                controller.enqueue(new TextEncoder().encode(event.delta.text))
              }
            } catch { /* skip */ }
          }
        }
        controller.close()
      },
    })

    return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
  } catch {
    return new Response(
      'The cosmos maintains its eternal rhythm, beyond current telemetry.',
      { headers: { 'Content-Type': 'text/plain' } },
    )
  }
}
