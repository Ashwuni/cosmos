'use client'

import { useEffect, useRef, useCallback } from 'react'
import { useCosmicStore } from '@/store'

interface SoundEngineState {
  play: (type: 'ambient' | 'alert' | 'transition' | 'notification') => void
  stop: () => void
}

// Tone.js loaded lazily to avoid SSR issues
export function useSoundEngine(): SoundEngineState {
  const { ui } = useCosmicStore()
  const toneRef = useRef<typeof import('tone') | null>(null)
  const synthsRef = useRef<Record<string, unknown>>({})
  const activeRef = useRef(false)

  useEffect(() => {
    if (!ui.soundEnabled) return

    let cleanup: (() => void) | undefined

    const init = async () => {
      try {
        const Tone = await import('tone')
        toneRef.current = Tone

        await Tone.start()

        // Ambient drone — low pad
        const reverb = new Tone.Reverb({ decay: 8, wet: 0.7 }).toDestination()
        const chorus = new Tone.Chorus(4, 2.5, 0.5).connect(reverb)
        chorus.start()

        const ambientSynth = new Tone.PolySynth(Tone.Synth, {
          oscillator: { type: 'sine' },
          envelope: { attack: 3, decay: 2, sustain: 0.8, release: 6 },
          volume: -20,
        }).connect(chorus)

        // Play ambient chord (cosmic drone)
        const notes = ['C2', 'G2', 'D3', 'A3']
        ambientSynth.triggerAttack(notes)
        activeRef.current = true

        synthsRef.current.ambient = ambientSynth
        synthsRef.current.reverb = reverb

        // Subtle high glimmer
        const trebleLoop = new Tone.Loop((time) => {
          if (!activeRef.current) return
          const note = ['G5', 'A5', 'B5', 'D6', 'E6'][Math.floor(Math.random() * 5)]
          const treble = new Tone.Synth({
            oscillator: { type: 'triangle' },
            envelope: { attack: 0.5, decay: 1, sustain: 0.1, release: 3 },
            volume: -30,
          }).connect(reverb)
          treble.triggerAttackRelease(note, '2n', time)
          setTimeout(() => treble.dispose(), 5000)
        }, '4n')

        trebleLoop.start('+2')
        Tone.getTransport().start()

        cleanup = () => {
          activeRef.current = false
          ambientSynth.releaseAll()
          trebleLoop.stop()
          trebleLoop.dispose()
          setTimeout(() => {
            ambientSynth.dispose()
            reverb.dispose()
            chorus.dispose()
          }, 2000)
        }
      } catch {
        // Sound engine unavailable (user hasn't interacted)
      }
    }

    init()
    return () => {
      activeRef.current = false
      cleanup?.()
    }
  }, [ui.soundEnabled])

  const play = useCallback((type: 'ambient' | 'alert' | 'transition' | 'notification') => {
    if (!toneRef.current || !ui.soundEnabled) return

    const Tone = toneRef.current
    try {
      if (type === 'notification') {
        const synth = new Tone.Synth({
          oscillator: { type: 'triangle' },
          envelope: { attack: 0.01, decay: 0.3, sustain: 0.1, release: 0.5 },
          volume: -20,
        }).toDestination()
        synth.triggerAttackRelease('G4', '8n')
        setTimeout(() => synth.triggerAttackRelease('D5', '8n'), 150)
        setTimeout(() => synth.dispose(), 2000)
      } else if (type === 'alert') {
        const synth = new Tone.Synth({
          oscillator: { type: 'sawtooth' },
          envelope: { attack: 0.01, decay: 0.2, sustain: 0.3, release: 0.5 },
          volume: -15,
        }).toDestination()
        synth.triggerAttackRelease('C4', '4n')
        setTimeout(() => synth.dispose(), 2000)
      }
    } catch {
      // Ignore
    }
  }, [ui.soundEnabled])

  const stop = useCallback(() => {
    activeRef.current = false
  }, [])

  return { play, stop }
}
