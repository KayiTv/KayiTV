'use client'

import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import type { Episode, SeriesGroup } from '@/lib/types'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface WatchProgress {
  episode: Episode
  currentTime: number
  duration: number
  progress: number // 0-100
  watchedAt: number
  completed: boolean
}

export interface WatchHistoryEntry {
  seriesName: string
  episode: Episode
  watchedAt: number
  completed: boolean
}

export interface FavoriteEntry {
  seriesName: string
  thumbnail: string
  addedAt: number
  episodeCount: number
  seasons: number[]
}

export interface UserProfile {
  name: string
  avatar: string // emoji
  joinedAt: number
}

export interface AppSettings {
  theme: 'dark' | 'light'
  defaultQuality: '1080p' | '720p' | '480p' | '360p'
  autoplay: boolean
  showEpisodeNumbers: boolean
}

export interface UserStore {
  profile: UserProfile
  settings: AppSettings
  watchProgress: Record<string, WatchProgress> // keyed by episode.ID
  watchHistory: WatchHistoryEntry[] // latest first, max 100
  favorites: Record<string, FavoriteEntry> // keyed by seriesName
  watchedEpisodes: Record<string, boolean> // keyed by episode.ID — manual mark
  watchNextList: string[] // array of seriesNames
}

// ─── Defaults ────────────────────────────────────────────────────────────────

const DEFAULT_PROFILE: UserProfile = {
  name: 'Guest',
  avatar: '👤',
  joinedAt: Date.now(),
}

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  defaultQuality: '1080p',
  autoplay: true,
  showEpisodeNumbers: true,
}

const DEFAULT_STORE: UserStore = {
  profile: DEFAULT_PROFILE,
  settings: DEFAULT_SETTINGS,
  watchProgress: {},
  watchHistory: [],
  favorites: {},
  watchedEpisodes: {},
  watchNextList: [],
}

const STORAGE_KEY = 'kayi_tv_user_v3'
const MAX_HISTORY = 100
const MAX_PROGRESS = 50

// ─── Helpers ─────────────────────────────────────────────────────────────────

function load(): UserStore {
  if (typeof window === 'undefined') return DEFAULT_STORE
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_STORE
    const parsed = JSON.parse(raw)
    return { ...DEFAULT_STORE, ...parsed }
  } catch {
    return DEFAULT_STORE
  }
}

function save(store: UserStore) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(store))
  } catch {}
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useUserStore() {
  const [store, setStore] = useState<UserStore>(DEFAULT_STORE)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    setStore(load())
    setHydrated(true)
  }, [])

  const update = useCallback((updater: (prev: UserStore) => UserStore) => {
    setStore((prev) => {
      const next = updater(prev)
      save(next)
      return next
    })
  }, [])

  // ── Profile ────────────────────────────────────────────────────────────────

  const updateProfile = useCallback((profile: Partial<UserProfile>) => {
    update((s) => ({ ...s, profile: { ...s.profile, ...profile } }))
  }, [update])

  // ── Settings ───────────────────────────────────────────────────────────────

  const updateSettings = useCallback((settings: Partial<AppSettings>) => {
    update((s) => ({ ...s, settings: { ...s.settings, ...settings } }))
  }, [update])

  // ── Watch Progress ─────────────────────────────────────────────────────────

  const saveProgress = useCallback((episode: Episode, currentTime: number, duration: number) => {
    if (!duration || duration < 10) return
    const progress = Math.round((currentTime / duration) * 100)
    const completed = progress >= 90

    update((s) => {
      const existing = Object.entries(s.watchProgress)
      // Keep max 50 items, evict oldest
      const trimmed = existing.length >= MAX_PROGRESS
        ? Object.fromEntries(
            existing
              .sort(([, a], [, b]) => b.watchedAt - a.watchedAt)
              .slice(0, MAX_PROGRESS - 1)
          )
        : s.watchProgress

      return {
        ...s,
        watchProgress: {
          ...trimmed,
          [episode.ID]: {
            episode,
            currentTime,
            duration,
            progress,
            watchedAt: Date.now(),
            completed,
          },
        },
      }
    })
  }, [update])

  const getProgress = useCallback((episodeId: string): WatchProgress | null => {
    return store.watchProgress[episodeId] || null
  }, [store.watchProgress])

  const removeProgress = useCallback((episodeId: string) => {
    update((s) => {
      const next = { ...s.watchProgress }
      delete next[episodeId]
      return { ...s, watchProgress: next }
    })
  }, [update])

  // In-progress = not completed, has some progress
  const continueWatching = Object.values(store.watchProgress)
    .filter((p) => !p.completed && p.progress > 2 && p.progress < 95)
    .sort((a, b) => b.watchedAt - a.watchedAt)

  // ── Watch History ──────────────────────────────────────────────────────────

  const addToHistory = useCallback((seriesName: string, episode: Episode, completed = false) => {
    update((s) => {
      const filtered = s.watchHistory.filter(
        (h) => !(h.episode.ID === episode.ID && h.seriesName === seriesName)
      )
      const updated: WatchHistoryEntry[] = [
        { seriesName, episode, watchedAt: Date.now(), completed },
        ...filtered,
      ].slice(0, MAX_HISTORY)
      return { ...s, watchHistory: updated }
    })
  }, [update])

  const clearHistory = useCallback(() => {
    update((s) => ({ ...s, watchHistory: [] }))
  }, [update])

  // ── Favorites ──────────────────────────────────────────────────────────────

  const toggleFavorite = useCallback((series: SeriesGroup) => {
    update((s) => {
      const next = { ...s.favorites }
      if (next[series.name]) {
        delete next[series.name]
      } else {
        next[series.name] = {
          seriesName: series.name,
          thumbnail: series.thumbnail,
          addedAt: Date.now(),
          episodeCount: series.episodes.length,
          seasons: series.seasons,
        }
      }
      return { ...s, favorites: next }
    })
  }, [update])

  const isFavorite = useCallback((seriesName: string): boolean => {
    return !!store.favorites[seriesName]
  }, [store.favorites])

  const favoritesList = Object.values(store.favorites).sort((a, b) => b.addedAt - a.addedAt)

  // ── Watched Episodes (manual mark) ─────────────────────────────────────────

  const toggleWatchedEpisode = useCallback((episodeId: string) => {
    update((s) => {
      const next = { ...s.watchedEpisodes }
      if (next[episodeId]) delete next[episodeId]
      else next[episodeId] = true
      return { ...s, watchedEpisodes: next }
    })
  }, [update])

  const isEpisodeWatched = useCallback((episodeId: string): boolean => {
    return !!store.watchedEpisodes[episodeId] ||
      (store.watchProgress[episodeId]?.completed ?? false)
  }, [store.watchedEpisodes, store.watchProgress])

  // ── Watch Next ─────────────────────────────────────────────────────────────

  const toggleWatchNext = useCallback((seriesName: string) => {
    update((s) => {
      const list = s.watchNextList.includes(seriesName)
        ? s.watchNextList.filter((n) => n !== seriesName)
        : [seriesName, ...s.watchNextList]
      return { ...s, watchNextList: list }
    })
  }, [update])

  const isInWatchNext = useCallback((seriesName: string): boolean => {
    return store.watchNextList.includes(seriesName)
  }, [store.watchNextList])

  // ── Computed stats for profile ─────────────────────────────────────────────

  const stats = {
    totalWatched: Object.values(store.watchProgress).filter((p) => p.completed).length +
      Object.keys(store.watchedEpisodes).length,
    seriesInProgress: [...new Set(continueWatching.map((p) => p.episode.Category))].length,
    favorites: favoritesList.length,
    watchNext: store.watchNextList.length,
  }

  return {
    store,
    hydrated,
    // Profile
    updateProfile,
    // Settings
    updateSettings,
    // Watch Progress
    saveProgress,
    getProgress,
    removeProgress,
    continueWatching,
    // History
    addToHistory,
    clearHistory,
    // Favorites
    toggleFavorite,
    isFavorite,
    favoritesList,
    // Watched episodes
    toggleWatchedEpisode,
    isEpisodeWatched,
    // Watch next
    toggleWatchNext,
    isInWatchNext,
    // Stats
    stats,
  }
}

export type UserStoreReturn = ReturnType<typeof useUserStore>
