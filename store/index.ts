import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type {
  CosmicUser,
  NatalChart,
  SpaceWeather,
  MoonPhase,
  ISSPosition,
  CosmicFeedItem,
  PersonalityWorld,
  GalaxyStar,
  ResearchMessage,
  SyncPattern,
  UIState,
} from '@/types'

// ─── Cosmic Store ─────────────────────────────────────────────────────────────

interface CosmicStore {
  // User
  user: CosmicUser | null
  setUser: (user: CosmicUser | null) => void
  updateUser: (patch: Partial<CosmicUser>) => void

  // Chart
  natalChart: NatalChart | null
  setNatalChart: (chart: NatalChart | null) => void
  clearNatalChart: () => void

  // Space Data
  spaceWeather: SpaceWeather | null
  setSpaceWeather: (sw: SpaceWeather) => void
  moonPhase: MoonPhase | null
  setMoonPhase: (mp: MoonPhase) => void
  issPosition: ISSPosition | null
  setISSPosition: (pos: ISSPosition) => void

  // Cosmic Feed
  feedItems: CosmicFeedItem[]
  addFeedItem: (item: CosmicFeedItem) => void
  setFeedItems: (items: CosmicFeedItem[]) => void
  expandFeedItem: (id: string) => void

  // Personality World
  personalityWorld: PersonalityWorld | null
  setPersonalityWorld: (world: PersonalityWorld) => void

  // Galaxy
  galaxyStars: GalaxyStar[]
  setGalaxyStars: (stars: GalaxyStar[]) => void

  // Research
  researchMessages: ResearchMessage[]
  addResearchMessage: (msg: ResearchMessage) => void
  updateResearchMessage: (id: string, patch: Partial<ResearchMessage>) => void
  clearResearch: () => void

  // Sync Patterns
  syncPatterns: SyncPattern[]
  setSyncPatterns: (patterns: SyncPattern[]) => void

  // UI
  ui: UIState
  setUIState: (patch: Partial<UIState>) => void
  toggleSidebar: () => void
  setActiveView: (view: string) => void
  toggleSound: () => void
}

export const useCosmicStore = create<CosmicStore>()(
  persist(
    (set) => ({
      user: null,
      setUser: (user) => set({ user }),
      updateUser: (patch) =>
        set((s) => ({ user: s.user ? { ...s.user, ...patch } : null })),

      natalChart: null,
      setNatalChart: (natalChart) => set({ natalChart }),
      clearNatalChart: () => set({ natalChart: null, personalityWorld: null }),

      spaceWeather: null,
      setSpaceWeather: (spaceWeather) => set({ spaceWeather }),
      moonPhase: null,
      setMoonPhase: (moonPhase) => set({ moonPhase }),
      issPosition: null,
      setISSPosition: (issPosition) => set({ issPosition }),

      feedItems: [],
      addFeedItem: (item) =>
        set((s) => ({ feedItems: [item, ...s.feedItems].slice(0, 50) })),
      setFeedItems: (feedItems) => set({ feedItems }),
      expandFeedItem: (id) =>
        set((s) => ({
          feedItems: s.feedItems.map((f) =>
            f.id === id ? { ...f, expanded: !f.expanded } : f,
          ),
        })),

      personalityWorld: null,
      setPersonalityWorld: (personalityWorld) => set({ personalityWorld }),

      galaxyStars: [],
      setGalaxyStars: (galaxyStars) => set({ galaxyStars }),

      researchMessages: [],
      addResearchMessage: (msg) =>
        set((s) => ({ researchMessages: [...s.researchMessages, msg] })),
      updateResearchMessage: (id, patch) =>
        set((s) => ({
          researchMessages: s.researchMessages.map((m) =>
            m.id === id ? { ...m, ...patch } : m,
          ),
        })),
      clearResearch: () => set({ researchMessages: [] }),

      syncPatterns: [],
      setSyncPatterns: (syncPatterns) => set({ syncPatterns }),

      ui: {
        sidebarOpen: true,
        activeView: 'dashboard',
        panelDepth: 0,
        ambientMode: 'calm',
        soundEnabled: false,
        particleIntensity: 0.6,
      },
      setUIState: (patch) =>
        set((s) => ({ ui: { ...s.ui, ...patch } })),
      toggleSidebar: () =>
        set((s) => ({ ui: { ...s.ui, sidebarOpen: !s.ui.sidebarOpen } })),
      setActiveView: (activeView) =>
        set((s) => ({ ui: { ...s.ui, activeView } })),
      toggleSound: () =>
        set((s) => ({ ui: { ...s.ui, soundEnabled: !s.ui.soundEnabled } })),
    }),
    {
      name: 'cosmos-store',
      partialize: (s) => ({
        user: s.user,
        natalChart: s.natalChart,
        ui: { soundEnabled: s.ui.soundEnabled, particleIntensity: s.ui.particleIntensity },
      }),
    },
  ),
)
