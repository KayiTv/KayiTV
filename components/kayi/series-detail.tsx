'use client'

import { useState } from 'react'
import { ArrowLeft, Play, Heart, BookMarked, CheckCircle2, Circle, Star, MessageSquare, ThumbsUp } from 'lucide-react'
import type { Episode, SeriesGroup, AuthUser } from '@/lib/types'
import { getYoutubeThumbnail } from '@/lib/api'
import type { UserStoreReturn, WatchProgress } from '@/hooks/use-user-store'
import { SeriesRating } from './series-rating'
import { CommentsSection } from './comments-section'
import { EpisodeReactions } from './episode-reactions'

interface SeriesDetailProps {
  series: SeriesGroup
  onBack: () => void
  onPlay: (episode: Episode) => void
  userStore: UserStoreReturn
  user: AuthUser | null
  onLoginRequired: () => void
}

type DetailTab = 'episodes' | 'reviews' | 'discuss'

export function SeriesDetail({ series, onBack, onPlay, userStore, user, onLoginRequired }: SeriesDetailProps) {
  const [activeSeason, setActiveSeason] = useState(series.seasons[0] || 1)
  const [activeTab, setActiveTab] = useState<DetailTab>('episodes')
  const [expandedEp, setExpandedEp] = useState<string | null>(null)

  const { store, isFavorite, toggleFavorite, isInWatchNext, toggleWatchNext, isEpisodeWatched, toggleWatchedEpisode, getProgress } = userStore
  const isDark = store.settings.theme === 'dark'

  const bg = isDark ? '#050810' : '#f4f1eb'
  const cardBg = isDark ? '#0c1121' : '#ffffff'
  const border = isDark ? '#1e2640' : '#d6cdb8'
  const textPrimary = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const accent = isDark ? '#c9a84c' : '#b8860b'
  const rowHover = isDark ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)'

  const seasonEpisodes = series.episodes.filter((ep) => Number(ep.Season) === activeSeason)
  const displayEpisodes = seasonEpisodes.length > 0 ? seasonEpisodes : series.episodes

  const favored = isFavorite(series.name)
  const inWatchNext = isInWatchNext(series.name)
  const watchedCount = displayEpisodes.filter((ep) => isEpisodeWatched(ep.ID)).length

  const tabs: { id: DetailTab; label: string; icon: React.ReactNode }[] = [
    { id: 'episodes', label: 'Episodes', icon: <Play size={13} /> },
    { id: 'reviews', label: 'Ratings & Reviews', icon: <Star size={13} /> },
    { id: 'discuss', label: 'Discussion', icon: <MessageSquare size={13} /> },
  ]

  return (
    <div className="min-h-screen pt-20" style={{ background: bg }}>
      {/* Hero */}
      <div className="relative" style={{ minHeight: '36vh' }}>
        <div className="absolute inset-0 overflow-hidden">
          <img src={series.thumbnail} alt="" className="h-full w-full object-cover" style={{ opacity: isDark ? 0.2 : 0.12, filter: 'blur(3px)' }} />
          <div className="absolute inset-0" style={{ background: isDark ? 'linear-gradient(to bottom, rgba(5,8,16,0.65),rgba(5,8,16,1))' : 'linear-gradient(to bottom, rgba(244,241,235,0.65),rgba(244,241,235,1))' }} />
        </div>
        <div className="relative z-10 mx-auto max-w-7xl px-4 py-10 md:px-6">
          <button onClick={onBack} className="mb-5 flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium" style={{ color: accent, background: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', border: `1px solid ${border}` }}>
            <ArrowLeft size={16} />Back
          </button>
          <div className="flex flex-col gap-5 md:flex-row md:items-end md:gap-8">
            <div className="h-52 w-36 flex-shrink-0 overflow-hidden rounded-xl" style={{ border: '2px solid rgba(201,168,76,0.3)' }}>
              <img src={series.thumbnail} alt={series.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2 flex-wrap">
                <span className="rounded-md px-3 py-1 text-[10px] font-bold uppercase tracking-widest" style={{ background: 'rgba(201,168,76,0.2)', color: accent, border: '1px solid rgba(201,168,76,0.4)' }}>{series.type}</span>
                <span className="text-xs" style={{ color: textMuted }}>{series.episodes.length} Episodes</span>
              </div>
              <h1 className="mb-3 text-3xl font-black uppercase tracking-wide md:text-4xl" style={{ fontFamily: 'var(--font-cinzel)', color: textPrimary }}>{series.name}</h1>
              <div className="flex flex-wrap gap-2">
                {displayEpisodes.length > 0 && (
                  <button onClick={() => onPlay(displayEpisodes[0])} className="flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-bold uppercase tracking-wider transition-all hover:scale-105" style={{ background: accent, color: '#050810' }}>
                    <Play size={15} fill="currentColor" />Play S{activeSeason}E1
                  </button>
                )}
                <button onClick={() => toggleFavorite(series)} className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold" style={{ background: favored ? 'rgba(239,68,68,0.12)' : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: favored ? '#ef4444' : textPrimary, border: `1px solid ${favored ? 'rgba(239,68,68,0.25)' : border}` }}>
                  <Heart size={14} fill={favored ? '#ef4444' : 'none'} />{favored ? 'Saved' : 'Favorite'}
                </button>
                <button onClick={() => toggleWatchNext(series.name)} className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold" style={{ background: inWatchNext ? 'rgba(201,168,76,0.12)' : isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)', color: inWatchNext ? accent : textPrimary, border: `1px solid ${inWatchNext ? 'rgba(201,168,76,0.25)' : border}` }}>
                  <BookMarked size={14} />{inWatchNext ? 'In List' : 'Watch Next'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div className="flex gap-1 rounded-xl p-1 mb-6" style={{ background: cardBg, border: `1px solid ${border}` }}>
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2.5 text-xs font-bold uppercase tracking-wider transition-all"
              style={{
                background: activeTab === t.id ? accent : 'transparent',
                color: activeTab === t.id ? '#050810' : textMuted,
              }}
            >
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {/* Episodes tab */}
        {activeTab === 'episodes' && (
          <div className="pb-20">
            {/* Season selector */}
            {series.seasons.length > 1 && (
              <div className="mb-4 flex flex-wrap gap-2">
                {series.seasons.map((s) => (
                  <button key={s} onClick={() => setActiveSeason(s)} className="rounded-lg px-5 py-2 text-xs font-bold uppercase tracking-wider" style={{ background: activeSeason === s ? accent : isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', color: activeSeason === s ? '#050810' : textMuted, border: `1px solid ${activeSeason === s ? accent : border}` }}>
                    Season {s}
                  </button>
                ))}
              </div>
            )}
            {/* Progress bar */}
            <div className="mb-4 flex items-center gap-3">
              <span className="text-xs" style={{ color: textMuted }}>{watchedCount}/{displayEpisodes.length} watched</span>
              <div className="h-1.5 w-28 overflow-hidden rounded-full" style={{ background: border }}>
                <div className="h-full rounded-full" style={{ width: `${displayEpisodes.length ? (watchedCount / displayEpisodes.length) * 100 : 0}%`, background: accent }} />
              </div>
            </div>
            {/* Episodes */}
            <div className="grid gap-2">
              {displayEpisodes.map((ep, i) => (
                <EpisodeRow
                  key={ep.ID || i}
                  episode={ep}
                  index={i}
                  onPlay={() => onPlay(ep)}
                  isWatched={isEpisodeWatched(ep.ID)}
                  onToggleWatched={() => toggleWatchedEpisode(ep.ID)}
                  progress={getProgress(ep.ID)}
                  isExpanded={expandedEp === ep.ID}
                  onExpand={() => setExpandedEp(expandedEp === ep.ID ? null : ep.ID)}
                  user={user}
                  onLoginRequired={onLoginRequired}
                  isDark={isDark}
                  cardBg={cardBg}
                  border={border}
                  textPrimary={textPrimary}
                  textMuted={textMuted}
                  accent={accent}
                />
              ))}
            </div>
          </div>
        )}

        {/* Ratings tab */}
        {activeTab === 'reviews' && (
          <div className="pb-20 space-y-6">
            <SeriesRating seriesName={series.name} user={user} isDark={isDark} onLoginRequired={onLoginRequired} />
            <CommentsSection seriesName={series.name} user={user} isDark={isDark} onLoginRequired={onLoginRequired} />
          </div>
        )}

        {/* Discussion tab */}
        {activeTab === 'discuss' && (
          <div className="pb-20">
            <CommentsSection seriesName={series.name} user={user} isDark={isDark} onLoginRequired={onLoginRequired} />
          </div>
        )}
      </div>
    </div>
  )
}

function EpisodeRow({ episode, index, onPlay, isWatched, onToggleWatched, progress, isExpanded, onExpand, user, onLoginRequired, isDark, cardBg, border, textPrimary, textMuted, accent }: any) {
  const thumbnail = getYoutubeThumbnail(episode.Thumbnail)
  const hasUrl = !!episode.URL
  const epProgress = progress?.progress || 0

  return (
    <div
      className="rounded-xl overflow-hidden transition-all animate-fade-in-up"
      style={{ background: isWatched ? (isDark ? 'rgba(16,185,129,0.05)' : 'rgba(16,185,129,0.04)') : cardBg, border: `1px solid ${isWatched ? 'rgba(16,185,129,0.2)' : border}`, animationDelay: `${index * 25}ms` }}
    >
      {/* Main row */}
      <div className="flex items-center gap-3 p-3" style={{ opacity: !hasUrl ? 0.5 : 1 }}>
        {/* Ep number */}
        <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg text-xs font-bold" style={{ background: `rgba(201,168,76,0.1)`, color: accent }}>{episode['EP No']}</div>

        {/* Thumbnail */}
        <button onClick={onPlay} disabled={!hasUrl} className="relative h-16 w-28 flex-shrink-0 overflow-hidden rounded-lg group" style={{ background: isDark ? '#141b2d' : '#ede8df' }}>
          {thumbnail && <img src={thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />}
          {hasUrl && <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'rgba(0,0,0,0.55)' }}><Play size={18} fill="white" color="white" /></div>}
          {epProgress > 2 && epProgress < 95 && (
            <div className="absolute bottom-0 left-0 right-0 h-1" style={{ background: 'rgba(255,255,255,0.2)' }}>
              <div className="h-full" style={{ width: `${epProgress}%`, background: accent }} />
            </div>
          )}
        </button>

        {/* Info */}
        <button onClick={hasUrl ? onPlay : undefined} disabled={!hasUrl} className="min-w-0 flex-1 text-left">
          <h4 className="truncate text-sm font-semibold" style={{ color: textPrimary }}>{episode.Title}</h4>
          <div className="mt-0.5 flex items-center gap-2 flex-wrap">
            <span className="text-[10px]" style={{ color: textMuted }}>Episode {episode['EP No']}</span>
            {epProgress > 2 && epProgress < 95 && <span className="text-[10px]" style={{ color: accent }}>{epProgress}%</span>}
            {!hasUrl && <span className="text-[10px]" style={{ color: '#ef4444' }}>Coming Soon</span>}
          </div>
        </button>

        {/* Actions */}
        <div className="flex items-center gap-1 flex-shrink-0">
          {/* Reactions (compact) */}
          {hasUrl && (
            <button
              onClick={onExpand}
              className="rounded-lg p-1.5 text-[10px] font-bold transition-colors hover:bg-white/5"
              style={{ color: isExpanded ? accent : textMuted }}
              title="Show reactions & comments"
            >
              <ThumbsUp size={14} />
            </button>
          )}
          {/* Watched toggle */}
          <button onClick={onToggleWatched} className="rounded-lg p-1.5 transition-all hover:scale-110" title={isWatched ? 'Mark unwatched' : 'Mark watched'}>
            {isWatched ? <CheckCircle2 size={18} color="#10b981" fill="#10b981" /> : <Circle size={18} color={isDark ? '#2a3654' : '#c8bda0'} />}
          </button>
        </div>
      </div>

      {/* Expandable reactions + mini comment area */}
      {isExpanded && hasUrl && (
        <div className="px-4 pb-4 pt-1 space-y-3 border-t" style={{ borderColor: border }}>
          <EpisodeReactions episodeId={episode.ID} user={user} isDark={isDark} onLoginRequired={onLoginRequired} compact={true} />
        </div>
      )}
    </div>
  )
}
