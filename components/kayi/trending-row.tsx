'use client'

import { TrendingUp, Play } from 'lucide-react'
import type { SeriesGroup } from '@/lib/types'

interface TrendingRowProps {
  groups: SeriesGroup[]
  onSelectSeries: (series: SeriesGroup) => void
  isDark: boolean
}

export function TrendingRow({ groups, onSelectSeries, isDark }: TrendingRowProps) {
  // Use series that have trending episodes, or just top 6 if no Trending field
  const trending = groups.slice(0, 8)
  if (trending.length === 0) return null

  const accent = isDark ? '#c9a84c' : '#b8860b'
  const cardBg = isDark ? '#0c1121' : '#ffffff'
  const border = isDark ? '#1e2640' : '#d6cdb8'
  const textPrimary = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 pt-4 pb-2 md:px-6">
      <div className="mb-4 flex items-center gap-3">
        <div className="h-5 w-1 rounded-full" style={{ background: '#ef4444' }} />
        <h3 className="flex items-center gap-2 text-xl font-bold tracking-wide" style={{ fontFamily: 'var(--font-cinzel)', color: textPrimary }}>
          <TrendingUp size={18} style={{ color: '#ef4444' }} />
          Trending Now
        </h3>
      </div>

      <div className="flex gap-3 overflow-x-auto pb-3" style={{ scrollbarWidth: 'none' }}>
        {trending.map((series, i) => (
          <button
            key={series.name}
            onClick={() => onSelectSeries(series)}
            className="group relative flex-shrink-0 text-left"
            style={{ width: '140px' }}
          >
            {/* Rank badge */}
            <div
              className="absolute -left-1 -top-1 z-10 flex h-7 w-7 items-center justify-center rounded-full text-xs font-black"
              style={{
                background: i < 3 ? accent : (isDark ? '#1e2640' : '#d6cdb8'),
                color: i < 3 ? '#050810' : textMuted,
                fontFamily: 'var(--font-cinzel)',
              }}
            >
              {i + 1}
            </div>

            <div
              className="relative aspect-[2/3] overflow-hidden rounded-xl"
              style={{ background: cardBg, border: `1px solid ${border}` }}
            >
              <img
                src={series.thumbnail}
                alt={series.name}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              />
              <div
                className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity group-hover:opacity-100"
                style={{ background: 'rgba(0,0,0,0.5)' }}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-full" style={{ background: 'rgba(201,168,76,0.9)' }}>
                  <Play size={16} fill="#050810" color="#050810" />
                </div>
              </div>
              {/* Bottom gradient */}
              <div className="absolute bottom-0 left-0 right-0 p-2" style={{ background: 'linear-gradient(transparent, rgba(0,0,0,0.8))' }}>
                <span className="text-[9px] font-medium text-white">{series.episodes.length} EP</span>
              </div>
            </div>
            <h4 className="mt-1.5 truncate text-[11px] font-semibold" style={{ color: textPrimary }}>{series.name}</h4>
          </button>
        ))}
      </div>
    </section>
  )
}
