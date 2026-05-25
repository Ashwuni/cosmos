import { NextRequest } from 'next/server'
import { findKBEntry, genericResponse } from '@/lib/ai/knowledgeBase'

export async function POST(req: NextRequest) {
  const { messages, context } = await req.json()
  const key = process.env.ANTHROPIC_API_KEY

  // ── With API key: stream real Claude response ─────────────────────────────
  if (key) {
    const system = `You are the COSMOS Research Agent — an expert in astronomy, astrology, and space weather.
You synthesise data from NASA, NOAA, and peer-reviewed sources into precise, engaging explanations.
${context ? `Live cosmic context: ${context}.` : ''}
Use markdown. Distinguish established science from speculative interpretation. Be thorough but concise.`

    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key':         key,
        'anthropic-version': '2023-06-01',
        'Content-Type':      'application/json',
      },
      body: JSON.stringify({
        model:      'claude-haiku-4-5-20251001',
        max_tokens: 1200,
        stream:     true,
        system,
        messages,
      }),
    })

    if (res.ok) {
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
    }
  }

  // ── No key (or upstream error): use knowledge base ────────────────────────
  const lastUserMessage = [...messages].reverse().find((m: { role: string }) => m.role === 'user')
  const query = lastUserMessage?.content ?? ''

  const entry = findKBEntry(query)
  const text  = entry
    ? `## ${entry.title}\n\n${entry.body}`
    : genericResponse(query, context ?? '')

  // Stream it character-by-character so the UI shows the typing effect
  const encoder = new TextEncoder()
  const stream  = new ReadableStream({
    async start(controller) {
      // Send in chunks of ~10 chars to simulate streaming
      const chunkSize = 12
      for (let i = 0; i < text.length; i += chunkSize) {
        controller.enqueue(encoder.encode(text.slice(i, i + chunkSize)))
        await new Promise((r) => setTimeout(r, 18))
      }
      controller.close()
    },
  })

  return new Response(stream, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } })
}
