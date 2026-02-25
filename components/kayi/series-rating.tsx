'use client'

import { useState, useEffect } from 'react'
import { Star, Lock, Loader2 } from 'lucide-react'
import { getRatingStats, submitRating } from '@/lib/social-api'
import type { SeriesRatingStats, RatingValue } from '@/lib/types'
import type { AuthUser } from '@/lib/types'

interface SeriesRatingProps {
  seriesName: string
  user: AuthUser | null
  isDark: boolean
  onLoginRequired: () => void
}

export function SeriesRating({ seriesName, user, isDark, onLoginRequired }: SeriesRatingProps) {
  const [stats, setStats] = useState<SeriesRatingStats | null>(null)
  const [hoveredStar, setHoveredStar] = useState(0)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const accent = isDark ? '#c9a84c' : '#b8860b'
  const textPrimary = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const cardBg = isDark ? '#0c1121' : '#ffffff'
  const border = isDark ? '#1e2640' : '#d6cdb8'
  const barBg = isDark ? '#1e2640' : '#ede8df'

  useEffect(() => {
    getRatingStats(seriesName, user?.id).then(setStats)
  }, [seriesName, user?.id])

  const handleRate = async (rating: RatingValue) => {
    if (!user) { onLoginRequired(); return }
    setIsSubmitting(true)
    const res = await submitRating(seriesName, rating, user.id)
    if (res.success && res.data) setStats(res.data)
    setIsSubmitting(false)
  }

  if (!stats) return (
    <div className="flex items-center justify-center py-8">
      <Loader2 size={20} className="animate-spin" style={{ color: textMuted }} />
    </div>
  )

  const displayStar = hoveredStar || stats.userRating || 0
  const maxDist = Math.max(...Object.values(stats.distribution), 1)

  return (
    <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
      <div className="flex flex-col gap-5 md:flex-row md:items-start">

        {/* Left: Big score */}
        <div className="flex flex-col items-center gap-2 md:w-32">
          <div className="text-5xl font-black" style={{ color: accent, fontFamily: 'var(--font-cinzel)' }}>
            {stats.totalRatings > 0 ? stats.averageRating.toFixed(1) : '—'}
          </div>
          <div className="flex items-center gap-0.5">
            {[1,2,3,4,5].map((s) => (
              <Star
                key={s}
                size={16}
                fill={s <= Math.round(stats.averageRating) ? accent : 'none'}
                color={accent}
              />
            ))}
          </div>
          <p className="text-[11px] text-center" style={{ color: textMuted }}>
            {stats.totalRatings} {stats.totalRatings === 1 ? 'rating' : 'ratings'}
          </p>
        </div>

        {/* Middle: Distribution bars */}
        <div className="flex-1 space-y-1.5">
          {[5,4,3,2,1].map((s) => {
            const count = stats.distribution[s] || 0
            const pct = maxDist > 0 ? (count / maxDist) * 100 : 0
            return (
              <div key={s} className="flex items-center gap-2">
                <span className="w-3 text-[11px] text-right" style={{ color: textMuted }}>{s}</span>
                <Star size={10} fill={accent} color={accent} />
                <div className="h-2 flex-1 overflow-hidden rounded-full" style={{ background: barBg }}>
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, background: accent }}
                  />
                </div>
                <span className="w-6 text-[11px]" style={{ color: textMuted }}>{count}</span>
              </div>
            )
          })}
        </div>

        {/* Right: User rating */}
        <div className="flex flex-col items-center gap-3">
          <p className="text-xs font-medium" style={{ color: textMuted }}>
            {stats.userRating ? 'Your Rating' : 'Rate This Series'}
          </p>

          {!user ? (
            <button
              onClick={onLoginRequired}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold transition-all hover:scale-105"
              style={{ background: `rgba(201,168,76,0.15)`, color: accent, border: `1px solid rgba(201,168,76,0.3)` }}
            >
              <Lock size={12} /> Sign in to Rate
            </button>
          ) : (
            <div className="flex items-center gap-1">
              {[1,2,3,4,5].map((s) => (
                <button
                  key={s}
                  disabled={isSubmitting}
                  onMouseEnter={() => setHoveredStar(s)}
                  onMouseLeave={() => setHoveredStar(0)}
                  onClick={() => handleRate(s as RatingValue)}
                  className="transition-transform hover:scale-125 disabled:cursor-not-allowed"
                  aria-label={`Rate ${s} star${s !== 1 ? 's' : ''}`}
                >
                  <Star
                    size={28}
                    fill={s <= displayStar ? accent : 'none'}
                    color={s <= displayStar ? accent : (isDark ? '#2a3654' : '#c8bda0')}
                    className="transition-all duration-100"
                  />
                </button>
              ))}
            </div>
          )}

          {isSubmitting && (
            <div className="flex items-center gap-1.5 text-xs" style={{ color: textMuted }}>
              <Loader2 size={12} className="animate-spin" /> Saving...
            </div>
          )}

          {stats.userRating && !isSubmitting && (
            <p className="text-[11px]" style={{ color: '#10b981' }}>
              ✓ You rated {stats.userRating} star{stats.userRating !== 1 ? 's' : ''}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
