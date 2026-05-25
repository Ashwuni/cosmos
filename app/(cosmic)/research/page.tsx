/**
 * Research — COSMOS AI Research Agent.
 *
 * Streaming Claude chat specialised in astronomy, astrology, and space weather.
 * System prompt is injected with live NOAA/NASA context each request.
 * Requires ANTHROPIC_API_KEY in .env.local.
 */

'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Search, Brain, ArrowUp, RefreshCw, Sparkles, BookOpen } from 'lucide-react'
import ReactMarkdown from 'react-markdown'
import { CosmicHeader } from '@/components/cosmic/CosmicHeader'
import { GlassPanel, GlowText, PulsingDot } from '@/components/ui/GlassPanel'

import { SectionLabel, EmptyState, IconBadge } from '@/components/ui/Primitives'
import { useCosmicStore } from '@/store'
import { generateId, timeAgo } from '@/lib/utils'
import { EASE_OUT_EXPO } from '@/lib/design'
import type { ResearchMessage } from '@/types'

// ─── Suggested queries ────────────────────────────────────────────────────────

const SUGGESTED = [
  'What happens during a Mercury retrograde astronomically?',
  'Explain the Jupiter–Saturn Great Conjunction cycle',
  'How do solar flares affect Earth\'s magnetosphere?',
  'What is the relationship between lunar cycles and tides?',
  'Explain the Saros cycle and eclipse prediction',
  'How does precession of equinoxes affect astrology?',
  'What are coronal mass ejections and how do they form?',
  'Describe the heliosphere and its boundary',
]

// ─── Markdown renderer ────────────────────────────────────────────────────────

const MD: React.ComponentProps<typeof ReactMarkdown>['components'] = {
  p:          ({ children }) => <p className="text-sm font-sans text-slate-300 leading-relaxed mb-3 last:mb-0">{children}</p>,
  strong:     ({ children }) => <strong className="font-semibold text-white">{children}</strong>,
  em:         ({ children }) => <em className="text-slate-300 italic">{children}</em>,
  h2:         ({ children }) => <h2 className="text-sm font-display font-bold text-white mb-2 mt-4 first:mt-0">{children}</h2>,
  h3:         ({ children }) => <h3 className="text-xs font-display font-semibold text-blue-300 mb-1.5 mt-3">{children}</h3>,
  ul:         ({ children }) => <ul className="flex flex-col gap-1.5 mb-3">{children}</ul>,
  ol:         ({ children }) => <ol className="flex flex-col gap-1.5 mb-3 list-decimal list-inside">{children}</ol>,
  li:         ({ children }) => (
    <li className="text-sm font-sans text-slate-300 flex gap-2">
      <span className="text-blue-400 shrink-0 mt-0.5 select-none">·</span>
      <span>{children}</span>
    </li>
  ),
  code:       ({ children }) => (
    <code className="text-xs font-mono bg-white/[0.08] px-1.5 py-0.5 rounded text-cyan-300">{children}</code>
  ),
  blockquote: ({ children }) => (
    <blockquote className="border-l-2 border-violet-400/40 pl-3 my-2 text-slate-400 italic">{children}</blockquote>
  ),
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function MessageBubble({ message }: { message: ResearchMessage }) {
  const isUser = message.role === 'user'

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} gap-3`}
    >
      {!isUser && (
        <IconBadge
          icon={<Brain size={13} className="text-violet-400" />}
          color="#8844ff"
          size="sm"
          className="mt-0.5 shrink-0"
        />
      )}

      <div className={`max-w-[82%] rounded-2xl px-4 py-3.5 ${
        isUser
          ? 'bg-blue-500/[0.12] border border-blue-400/[0.18]'
          : 'bg-white/[0.04] border border-white/[0.07]'
      }`}>
        {isUser ? (
          <p className="text-sm font-sans text-slate-200">{message.content}</p>
        ) : (
          <div className="prose prose-invert prose-sm max-w-none">
            {message.isStreaming && !message.content && (
              <div className="flex items-center gap-2">
                <PulsingDot color="#8844ff" />
                <span className="text-xs font-mono text-slate-500">Querying COSMOS knowledge base…</span>
              </div>
            )}
            <ReactMarkdown components={MD}>{message.content}</ReactMarkdown>
            {message.isStreaming && message.content && (
              <span className="inline-block w-0.5 h-4 bg-violet-400 ml-0.5 animate-pulse align-middle" />
            )}
          </div>
        )}
        <p className="text-[10px] font-mono text-slate-700 mt-2">{timeAgo(message.timestamp)}</p>
      </div>
    </motion.div>
  )
}

// ─── Empty / welcome state ────────────────────────────────────────────────────

function WelcomeState({ onSend }: { onSend: (q: string) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
      className="flex flex-col items-center gap-8 py-8 px-2"
    >
      <div className="flex flex-col items-center gap-3 text-center">
        <IconBadge icon={<Brain size={24} className="text-violet-400" />} color="#8844ff" size="lg" />
        <GlowText as="h2" color="#aa88ff" className="font-display text-xl font-bold">
          COSMOS Research Agent
        </GlowText>
        <p className="text-sm font-sans text-slate-500 max-w-xs leading-relaxed">
          Ask anything about astronomy, astrology, or space weather. Injected with live NOAA and NASA data.
        </p>
      </div>

      <div className="w-full max-w-lg flex flex-col gap-2">
        <div className="flex items-center gap-2 mb-1">
          <Sparkles size={11} className="text-slate-600" />
          <SectionLabel>Suggested queries</SectionLabel>
        </div>
        {SUGGESTED.slice(0, 4).map((q) => (
          <button type="button"
            key={q}
            onClick={() => onSend(q)}
            className="text-left p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] hover:bg-white/[0.06] hover:border-white/[0.10] transition-all group cursor-pointer"
          >
            <div className="flex items-start gap-3">
              <BookOpen size={11} className="text-slate-600 mt-0.5 shrink-0" />
              <span className="text-xs font-sans text-slate-400 group-hover:text-slate-200 leading-relaxed transition-colors">
                {q}
              </span>
            </div>
          </button>
        ))}
      </div>
    </motion.div>
  )
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ResearchPage() {
  const {
    researchMessages,
    addResearchMessage,
    updateResearchMessage,
    clearResearch,
    spaceWeather,
    moonPhase,
    natalChart,
  } = useCosmicStore()

  const [input,   setInput]   = useState('')
  const [loading, setLoading] = useState(false)

  const bottomRef   = useRef<HTMLDivElement>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [researchMessages])

  const buildContext = (): string => {
    const parts: string[] = []
    if (spaceWeather) parts.push(`K-index ${spaceWeather.kpIndex}, ${spaceWeather.flares.length} recent flares`)
    if (moonPhase)    parts.push(`Moon: ${moonPhase.phase} at ${moonPhase.illumination}%`)
    if (natalChart)   parts.push(`User: ☉${natalChart.sunSign} ☽${natalChart.moonSign} ↑${natalChart.risingSign}`)
    return parts.join('. ')
  }

  const send = useCallback(async (query: string) => {
    const trimmed = query.trim()
    if (!trimmed || loading) return

    setLoading(true)
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = '24px'

    const userMsg: ResearchMessage = {
      id:        generateId(),
      role:      'user',
      content:   trimmed,
      timestamp: new Date().toISOString(),
    }
    addResearchMessage(userMsg)

    const assistantId = generateId()
    addResearchMessage({
      id: assistantId, role: 'assistant', content: '',
      timestamp: new Date().toISOString(), isStreaming: true,
    })

    try {
      const history = [...researchMessages, userMsg].map((m) => ({ role: m.role, content: m.content }))

      const res = await fetch('/api/ai/research', {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ messages: history, context: buildContext() }),
      })

      if (!res.ok) throw new Error(`HTTP ${res.status}`)

      const reader  = res.body?.getReader()
      if (!reader) throw new Error('No stream')
      const decoder = new TextDecoder()
      let   full    = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value, { stream: true })
        updateResearchMessage(assistantId, { content: full, isStreaming: true })
      }

      updateResearchMessage(assistantId, { isStreaming: false })
    } catch {
      updateResearchMessage(assistantId, {
        content:     'Connection error. Check your network and try again.',
        isStreaming: false,
      })
    } finally {
      setLoading(false)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, researchMessages, addResearchMessage, updateResearchMessage, spaceWeather, moonPhase, natalChart])

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      send(input)
    }
  }

  const hasMessages = researchMessages.length > 0

  return (
    <div className="flex flex-col h-full overflow-hidden">
      <CosmicHeader
        title="Research Agent"
        subtitle="AI-powered Astronomy & Astrology Intelligence"
        actions={
          hasMessages ? (
            <button type="button"
              onClick={clearResearch}
              className="w-8 h-8 flex items-center justify-center rounded-xl hover:bg-white/[0.06] transition-colors cursor-pointer"
              aria-label="Clear conversation"
            >
              <RefreshCw size={13} className="text-slate-400" />
            </button>
          ) : null
        }
      />

      {/* Message area */}
      <div className="flex-1 overflow-y-auto px-5 py-5 flex flex-col gap-4"
        style={{ scrollbarWidth: 'thin', scrollbarColor: '#ffffff10 transparent' }}>

        {!hasMessages ? (
          <WelcomeState onSend={send} />
        ) : hasMessages ? (
          <>
            <AnimatePresence>
              {researchMessages.map((msg) => (
                <MessageBubble key={msg.id} message={msg} />
              ))}
            </AnimatePresence>
            <div ref={bottomRef} />
          </>
        ) : null}
      </div>

      {/* Input area */}
      <div className="border-t border-white/[0.06] px-5 py-4 flex flex-col gap-2.5">
        {/* Quick chips — shown after first message */}
        {hasMessages && (
          <div className="flex gap-2 overflow-x-auto pb-0.5" style={{ scrollbarWidth: 'none' }}>
            {SUGGESTED.slice(4).map((q) => (
              <button type="button"
                key={q}
                onClick={() => send(q)}
                disabled={loading}
                className="shrink-0 text-xs font-mono text-slate-500 hover:text-slate-300 px-3 py-1.5 rounded-lg border border-white/[0.06] hover:border-white/[0.10] bg-white/[0.02] hover:bg-white/[0.05] transition-all whitespace-nowrap cursor-pointer disabled:opacity-30"
              >
                {q.length > 44 ? `${q.slice(0, 44)}…` : q}
              </button>
            ))}
          </div>
        )}

        {/* Text input */}
        <GlassPanel animate={false} className="px-4 py-3 flex items-end gap-3">
          <Search size={14} className="text-violet-400 shrink-0 mb-0.5" />
          <textarea
            ref={textareaRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask about planets, transits, space weather, cosmic patterns…"
            rows={1}
            disabled={loading}
            className="flex-1 bg-transparent text-sm text-white font-sans placeholder-slate-600 resize-none focus:outline-none leading-relaxed py-0.5 disabled:opacity-40"
            style={{ minHeight: '24px', maxHeight: '120px' }}
            onInput={(e) => {
              const el = e.currentTarget
              el.style.height = '24px'
              el.style.height = `${Math.min(el.scrollHeight, 120)}px`
            }}
          />
          <button type="button"
            onClick={() => send(input)}
            disabled={!input.trim() || loading}
            className="w-8 h-8 shrink-0 flex items-center justify-center rounded-xl bg-violet-500/20 hover:bg-violet-500/35 border border-violet-400/25 transition-all disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading
              ? <RefreshCw size={12} className="text-violet-400 animate-spin" />
              : <ArrowUp size={12} className="text-violet-400" />
            }
          </button>
        </GlassPanel>

        <p className="text-[10px] font-mono text-slate-700 text-center">
          Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}
