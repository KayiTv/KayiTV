'use client'

import { useState, useEffect } from 'react'
import { ThumbsUp, ThumbsDown, Lock, Loader2 } from 'lucide-react'
import { getReactionStats, submitReaction, formatCount } from '@/lib/social-api'
import type { EpisodeReactionStats, ReactionType, AuthUser } from '@/lib/types'

interface EpisodeReactionsProps {
  episodeId: string
  user: AuthUser | null
  isDark: boolean
  onLoginRequired: () => void
  compact?: boolean
}

export function EpisodeReactions({
  episodeId, user, isDark, onLoginRequired, compact = false
}: EpisodeReactionsProps) {
  const [stats, setStats] = useState<EpisodeReactionStats | null>(null)
  const [submitting, setSubmitting] = useState(false)

  const accent = isDark ? '#c9a84c' : '#b8860b'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const cardBg = isDark ? '#141b2d' : '#ede8df'
  const border = isDark ? '#1e2640' : '#d6cdb8'

  useEffect(() => {
    getReactionStats(episodeId, user?.id).then(setStats)
  }, [episodeId, user?.id])

  const handle = async (type: ReactionType) => {
    if (!user) { onLoginRequired(); return }
    setSubmitting(true)
    const res = await submitReaction(episodeId, type, user.id)
    if (res.success && res.data) setStats(res.data)
    setSubmitting(false)
  }

  if (!stats) return null

  const total = stats.likes + stats.dislikes
  const likePercent = total > 0 ? (stats.likes / total) * 100 : 0

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <button
          onClick={() => handle('like')}
          disabled={submitting}
          className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all hover:scale-105 disabled:opacity-60"
          style={{
            background: stats.userReaction === 'like' ? 'rgba(16,185,129,0.15)' : cardBg,
            color: stats.userReaction === 'like' ? '#10b981' : textMuted,
            border: `1px solid ${stats.userReaction === 'like' ? 'rgba(16,185,129,0.3)' : border}`,
          }}
        >
          <ThumbsUp size={13} fill={stats.userReaction === 'like' ? '#10b981' : 'none'} />
          {formatCount(stats.likes)}
        </button>
        <button
          onClick={() => handle('dislike')}
          disabled={submitting}
          className="flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all hover:scale-105 disabled:opacity-60"
          style={{
            background: stats.userReaction === 'dislike' ? 'rgba(239,68,68,0.1)' : cardBg,
            color: stats.userReaction === 'dislike' ? '#ef4444' : textMuted,
            border: `1px solid ${stats.userReaction === 'dislike' ? 'rgba(239,68,68,0.25)' : border}`,
          }}
        >
          <ThumbsDown size={13} fill={stats.userReaction === 'dislike' ? '#ef4444' : 'none'} />
          {formatCount(stats.dislikes)}
        </button>
        {submitting && <Loader2 size={13} className="animate-spin" style={{ color: textMuted }} />}
      </div>
    )
  }

  return (
    <div className="rounded-2xl p-4" style={{ background: cardBg, border: `1px solid ${border}` }}>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-semibold" style={{ color: textMuted }}>
          {total > 0 ? `${formatCount(total)} viewers rated this episode` : 'Be the first to react!'}
        </p>
        {!user && (
          <button onClick={onLoginRequired} className="flex items-center gap-1.5 text-xs" style={{ color: accent }}>
            <Lock size={12} /> Sign in to react
          </button>
        )}
      </div>

      {/* Like bar */}
      {total > 0 && (
        <div className="mb-4 overflow-hidden rounded-full h-2" style={{ background: border }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{ width: `${likePercent}%`, background: 'linear-gradient(to right, #10b981, #34d399)' }}
          />
        </div>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => handle('like')}
          disabled={submitting || !user}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
          style={{
            background: stats.userReaction === 'like' ? 'rgba(16,185,129,0.15)' : isDark ? '#1e2640' : '#f4f1eb',
            color: stats.userReaction === 'like' ? '#10b981' : textMuted,
            border: `1px solid ${stats.userReaction === 'like' ? 'rgba(16,185,129,0.3)' : border}`,
          }}
        >
          <ThumbsUp size={17} fill={stats.userReaction === 'like' ? '#10b981' : 'none'} />
          {formatCount(stats.likes)} {stats.likes === 1 ? 'Like' : 'Likes'}
        </button>
        <button
          onClick={() => handle('dislike')}
          disabled={submitting || !user}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition-all hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
          style={{
            background: stats.userReaction === 'dislike' ? 'rgba(239,68,68,0.1)' : isDark ? '#1e2640' : '#f4f1eb',
            color: stats.userReaction === 'dislike' ? '#ef4444' : textMuted,
            border: `1px solid ${stats.userReaction === 'dislike' ? 'rgba(239,68,68,0.25)' : border}`,
          }}
        >
          <ThumbsDown size={17} fill={stats.userReaction === 'dislike' ? '#ef4444' : 'none'} />
          {formatCount(stats.dislikes)} {stats.dislikes === 1 ? 'Dislike' : 'Dislikes'}
        </button>
      </div>
    </div>
  )
}
