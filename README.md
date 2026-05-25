# COSMOS

> AI-powered astronomy & astrology intelligence dashboard — live space weather, natal charts, and cosmic pattern discovery.

🌐 **[cosmos-ashwuni.vercel.app](https://cosmos-ashwuni.vercel.app)** · 🚧 Work in progress

---

## What it does

COSMOS is a real-time space intelligence dashboard that connects live NASA/NOAA data with classical astrology computation and AI-driven research.

| Feature | Details |
|---|---|
| **Natal Chart Engine** | True Placidus houses, JPL DE430 accuracy via `astronomy-engine`. Sun–Saturn <1 arcminute. |
| **Live Space Weather** | Geomagnetic K-index, solar flares, ISS altitude — polled from NOAA/NASA in real time |
| **Cosmic Feed** | Aggregated planetary, lunar, solar, and AI-generated event stream |
| **Research Agent** | Claude-powered assistant with live NOAA + NASA context injection |
| **Synastry Galaxy** | 3D star-field visualisation of cosmic compatibility profiles |
| **Synchronicity Engine** | Exploratory pattern-correlation between celestial cycles and cultural data |
| **Personality World** | Procedural 3D terrain seeded from a user's natal chart placements |

---

## Stack

- **Framework** — Next.js (App Router, Turbopack)
- **Language** — TypeScript
- **Styling** — Tailwind CSS v4, glassmorphism design system
- **3D** — Three.js / React Three Fiber
- **Astrology** — `astronomy-engine` (JPL DE430), `geo-tz` for DST-aware timezone resolution
- **AI** — Claude API (Anthropic) with live ephemeris + space-weather context
- **Geocoding** — OpenStreetMap Nominatim (no API key required)
- **State** — Zustand with `persist` middleware

---

## Getting started

```bash
npm install
npm run dev
```

Open [localhost:3000](http://localhost:3000).

Optional — add API keys to `.env.local` for full functionality:

```env
ANTHROPIC_API_KEY=...   # Research Agent + AI feed events
TAVILY_API_KEY=...      # Web-search grounding for the Research Agent
NASA_API_KEY=...        # APOD + higher-rate NASA endpoints (DEMO_KEY works for dev)
```

---

## Status

🚧 **Work in progress.** Core natal chart engine and live space weather are stable. The following are still being built out:

- Transits & synastry calculations
- Personality World procedural terrain
- Full AI feed event pipeline
- Mobile layout polish

---

## License

MIT
