'use client'

import { useState, useEffect, useCallback } from 'react'
import type { Episode } from '@/lib/types'

export interface WatchProgress {
  episode: Episode
  currentTime: number
  duration: number
  progress: number // 0-100
  watchedAt: number // timestamp
}

const STORAGE_KEY = 'kayi_tv_watch_progress'
const MAX_ITEMS = 20

function loadProgress(): WatchProgress[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

function saveProgress(items: WatchProgress[]) {
  if (typeof window === 'undefined') return
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  } catch {}
}

export function useContinueWatching() {
  const [continueWatching, setContinueWatching] = useState<WatchProgress[]>([])

  useEffect(() => {
    setContinueWatching(loadProgress())
  }, [])

  const updateProgress = useCallback(
    (episode: Episode, currentTime: number, duration: number) => {
      if (!duration || duration < 10) return
      const progress = Math.round((currentTime / duration) * 100)

      // Don't save if > 95% watched (consider it done)
      if (progress > 95) {
        removeFromList(episode.ID)
        return
      }
      // Don't save if < 2% (just started)
      if (progress < 2) return

      setContinueWatching((prev) => {
        const filtered = prev.filter((p) => p.episode.ID !== episode.ID)
        const updated: WatchProgress[] = [
          { episode, currentTime, duration, progress, watchedAt: Date.now() },
          ...filtered,
        ].slice(0, MAX_ITEMS)
        saveProgress(updated)
        return updated
      })
    },
    []
  )

  const removeFromList = useCallback((episodeId: string) => {
    setContinueWatching((prev) => {
      const updated = prev.filter((p) => p.episode.ID !== episodeId)
      saveProgress(updated)
      return updated
    })
  }, [])

  const getProgress = useCallback(
    (episodeId: string): WatchProgress | null => {
      return continueWatching.find((p) => p.episode.ID === episodeId) || null
    },
    [continueWatching]
  )

  const clearAll = useCallback(() => {
    saveProgress([])
    setContinueWatching([])
  }, [])

  return {
    continueWatching,
    updateProgress,
    removeFromList,
    getProgress,
    clearAll,
  }
}
