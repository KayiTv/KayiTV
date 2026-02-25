'use client'

import { X, Play, Clock } from 'lucide-react'
import type { Episode } from '@/lib/types'
import type { WatchProgress } from '@/hooks/use-user-store'
import { getYoutubeThumbnail } from '@/lib/api'

interface ContinueWatchingProps {
  items: WatchProgress[]
  onPlay: (episode: Episode) => void
  onRemove: (episodeId: string) => void
  isDark: boolean
}

export function ContinueWatching({ items, onPlay, onRemove, isDark }: ContinueWatchingProps) {
  if (items.length === 0) return null

  const accent = isDark ? '#c9a84c' : '#b8860b'
  const textPrimary = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const border = isDark ? '#1e2640' : '#d6cdb8'

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 pt-6 md:px-6">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-5 w-1 rounded-full" style={{ background: accent }} />
          <h3 className="text-xl font-bold tracking-wide" style={{ fontFamily: 'var(--font-cinzel)', color: textPrimary }}>
            Continue Watching
          </h3>
        </div>
        <span className="text-xs" style={{ color: textMuted }}>{items.length} in progress</span>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-4" style={{ scrollbarWidth: 'none' }}>
        {items.map((item) => (
          <ContinueCard
            key={item.episode.ID}
            item={item}
            onPlay={() => onPlay(item.episode)}
            onRemove={() => onRemove(item.episode.ID)}
            accent={accent}
            textPrimary={textPrimary}
            textMuted={textMuted}
            border={border}
            isDark={isDark}
          />
        ))}
      </div>
    </section>
  )
}

function ContinueCard({ item, onPlay, onRemove, accent, textPrimary, textMuted, border, isDark }: any) {
  const thumbnail = getYoutubeThumbnail(item.episode.Thumbnail) || item.episode.Thumbnail
  const timeLeft = Math.max(0, item.duration - item.currentTime)
  const minutesLeft = Math.round(timeLeft / 60)

  return (
    <div className="group relative flex-shrink-0" style={{ width: '200px' }}>
      <button
        onClick={(e) => { e.stopPropagation(); onRemove() }}
        className="absolute -right-1.5 -top-1.5 z-10 flex h-6 w-6 items-center justify-center rounded-full opacity-0 transition-opacity group-hover:opacity-100"
        style={{ background: isDark ? '#1e2640' : '#d6cdb8', border: `1px solid ${border}` }}
      >
        <X size={11} style={{ color: textMuted }} />
      </button>

      <button onClick={onPlay} className="w-full text-left">
        <div className="relative overflow-hidden rounded-xl" style={{ aspectRatio: '16/9', background: isDark ? '#0c1121' : '#ffffff', border: `1px solid ${border}` }}>
          {thumbnail && (
            <img src={thumbnail} alt={item.episode.Title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
          )}
          <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100" style={{ background: 'rgba(0,0,0,0.5)' }}>
            <div className="flex h-10 w-10 items-center justify-center rounded-full" style={{ background: 'rgba(201,168,76,0.9)' }}>
              <Play size={14} fill="#050810" color="#050810" />
            </div>
          </div>
          {/* Progress */}
          <div className="absolute bottom-0 left-0 right-0 h-1" style={{ background: 'rgba(255,255,255,0.15)' }}>
            <div className="h-full rounded-full" style={{ width: `${item.progress}%`, background: accent }} />
          </div>
        </div>
        <div className="mt-2">
          <h4 className="truncate text-xs font-semibold" style={{ color: textPrimary }}>{item.episode.Title}</h4>
          <div className="mt-0.5 flex items-center justify-between">
            <span className="text-[10px]" style={{ color: textMuted }}>S{item.episode.Season} · E{item.episode['EP No']}</span>
            {minutesLeft > 0 && (
              <span className="flex items-center gap-1 text-[9px]" style={{ color: accent }}>
                <Clock size={8} />{minutesLeft}m left
              </span>
            )}
          </div>
        </div>
      </button>
    </div>
  )
}
