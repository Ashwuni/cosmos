/**
 * LocationSearch — place-name autocomplete using OpenStreetMap Nominatim.
 * No API key required. Debounced at 500 ms to respect usage policy.
 *
 * Dropdown glitch prevention:
 *   – onMouseDown preventDefault on results stops input blur before click registers.
 *   – Click-outside closes dropdown without interfering with item selection.
 *   – No animation on the dropdown itself (was causing layout jitter).
 */

'use client'

import { useState, useEffect, useRef } from 'react'
import { MapPin, Loader2, X } from 'lucide-react'

// ─── Types ────────────────────────────────────────────────────────────────────

interface NominatimResult {
  place_id: number
  display_name: string
  lat: string
  lon: string
}

export interface LocationResult {
  label: string
  lat: number
  lng: number
}

interface LocationSearchProps {
  onSelect: (location: LocationResult) => void
  placeholder?: string
}

// ─── Component ────────────────────────────────────────────────────────────────

export function LocationSearch({
  onSelect,
  placeholder = 'Search city or address…',
}: LocationSearchProps) {
  const [query,    setQuery]    = useState('')
  const [results,  setResults]  = useState<LocationResult[]>([])
  const [loading,  setLoading]  = useState(false)
  const [open,     setOpen]     = useState(false)
  const [selected, setSelected] = useState<LocationResult | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)
  const debounceRef  = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  // Close on click outside
  useEffect(() => {
    const close = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  // Debounced search
  useEffect(() => {
    clearTimeout(debounceRef.current)

    if (!query.trim() || query.length < 2) {
      setResults([])
      setOpen(false)
      return
    }

    setLoading(true)
    debounceRef.current = setTimeout(async () => {
      try {
        const url = new URL('https://nominatim.openstreetmap.org/search')
        url.searchParams.set('q',              query)
        url.searchParams.set('format',         'json')
        url.searchParams.set('limit',          '6')
        url.searchParams.set('addressdetails', '0')

        const res  = await fetch(url.toString(), { headers: { 'Accept-Language': 'en' } })
        const data = (await res.json()) as NominatimResult[]

        setResults(data.map((r) => ({
          label: r.display_name,
          lat:   parseFloat(r.lat),
          lng:   parseFloat(r.lon),
        })))
        setOpen(true)
      } catch {
        setResults([])
      } finally {
        setLoading(false)
      }
    }, 500)

    return () => clearTimeout(debounceRef.current)
  }, [query])

  const handleSelect = (loc: LocationResult) => {
    setSelected(loc)
    setQuery(loc.label.split(',')[0].trim())
    setOpen(false)
    setResults([])
    onSelect(loc)
  }

  const handleClear = () => {
    setSelected(null)
    setQuery('')
    setResults([])
    setOpen(false)
  }

  return (
    <div ref={containerRef} className="relative">
      {/* Input — icon is a flex sibling so it can never overlap the text */}
      <div className="relative flex items-center gap-2 bg-white/[0.04] border border-white/[0.08] rounded-xl px-3 py-2.5 focus-within:border-violet-400/40 transition-colors">
        <MapPin size={13} className="shrink-0 text-slate-500 pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => { setQuery(e.target.value); setSelected(null) }}
          placeholder={placeholder}
          autoComplete="off"
          className="flex-1 min-w-0 bg-transparent text-xs text-white font-mono focus:outline-none placeholder:text-slate-600"
        />
        {loading
          ? <Loader2 size={13} className="shrink-0 text-slate-500 animate-spin" />
          : selected
          ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear location"
              className="shrink-0 text-slate-500 hover:text-slate-300 transition-colors cursor-pointer"
            >
              <X size={13} />
            </button>
          ) : null
        }
      </div>

      {/* Coordinate readout */}
      {selected && (
        <p className="mt-1.5 text-xs font-mono text-slate-500 pl-1">
          {selected.lat.toFixed(4)}°, {selected.lng.toFixed(4)}°
        </p>
      )}

      {/* Hint when user is typing but hasn't selected yet */}
      {!selected && query.length >= 2 && !loading && results.length === 0 && (
        <p className="mt-1.5 text-[10px] font-mono text-slate-600 pl-1">No results — try a different city name</p>
      )}
      {!selected && query.length >= 2 && !loading && results.length > 0 && !open && (
        <p className="mt-1.5 text-[10px] font-mono text-amber-600/70 pl-1">↑ Click a result to confirm location</p>
      )}

      {/* Dropdown — no animation to avoid jitter; onMouseDown prevents blur-before-click */}
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-1 z-50 rounded-xl border border-white/[0.10] bg-[#0e0e1e] shadow-2xl overflow-hidden">
          {results.map((loc, i) => (
            <button
              type="button"
              key={i}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => handleSelect(loc)}
              className="w-full text-left px-3.5 py-2.5 hover:bg-white/[0.06] transition-colors border-b border-white/[0.05] last:border-0 flex items-start gap-3 cursor-pointer"
            >
              <MapPin size={11} className="text-violet-400/60 mt-0.5 shrink-0" />
              <div className="flex flex-col min-w-0 gap-0.5">
                <span className="text-xs text-white font-mono truncate">
                  {loc.label.split(',')[0].trim()}
                </span>
                <span className="text-[11px] text-slate-500 truncate">
                  {loc.label.split(',').slice(1, 3).join(',').trim()}
                </span>
                <span className="text-[11px] text-violet-400/50 font-mono">
                  {loc.lat.toFixed(4)}°, {loc.lng.toFixed(4)}°
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
