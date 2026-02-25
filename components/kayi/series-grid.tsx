'use client'

import { Film, Heart } from 'lucide-react'
import type { SeriesGroup } from '@/lib/types'
import type { UserStoreReturn } from '@/hooks/use-user-store'

interface SeriesGridProps {
  groups: SeriesGroup[]
  categories: string[]
  activeCategory: string
  onCategoryChange: (cat: string) => void
  onSelectSeries: (series: SeriesGroup) => void
  userStore: UserStoreReturn
}

export function SeriesGrid({ groups, categories, activeCategory, onCategoryChange, onSelectSeries, userStore }: SeriesGridProps) {
  const isDark = userStore.store.settings.theme === 'dark'
  const accent = isDark ? '#c9a84c' : '#b8860b'
  const textPrimary = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const border = isDark ? '#1e2640' : '#d6cdb8'

  return (
    <section className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-6 md:px-6">
      <div className="mb-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <div className="h-5 w-1 rounded-full" style={{ background: accent }} />
            <h3 className="text-2xl font-bold tracking-wide" style={{ fontFamily: 'var(--font-cinzel)', color: textPrimary }}>All Series</h3>
          </div>
          <p className="text-sm pl-4" style={{ color: textMuted }}>{groups.length} titles available</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button key={cat} onClick={() => onCategoryChange(cat)}
              className="rounded-lg px-4 py-2 text-xs font-semibold uppercase tracking-wider transition-all"
              style={{ background: activeCategory === cat ? accent : isDark ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)', color: activeCategory === cat ? '#050810' : textMuted, border: `1px solid ${activeCategory === cat ? accent : border}` }}>
              {cat}
            </button>
          ))}
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20">
          <Film size={48} style={{ color: border }} />
          <p className="mt-4 text-lg font-medium" style={{ color: textMuted }}>No series found</p>
          <p className="text-sm" style={{ color: isDark ? '#4a5268' : '#9a8a6a' }}>Try adjusting your search or filter</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {groups.map((group, i) => (
            <SeriesCard
              key={group.name}
              group={group}
              index={i}
              onClick={() => onSelectSeries(group)}
              isFavorite={userStore.isFavorite(group.name)}
              onToggleFavorite={() => userStore.toggleFavorite(group)}
              isDark={isDark}
              accent={accent}
              textPrimary={textPrimary}
              textMuted={textMuted}
              border={border}
            />
          ))}
        </div>
      )}
    </section>
  )
}

function SeriesCard({ group, index, onClick, isFavorite, onToggleFavorite, isDark, accent, textPrimary, textMuted, border }: any) {
  const cardBg = isDark ? '#0c1121' : '#ffffff'

  return (
    <div className="group relative animate-fade-in-up" style={{ animationDelay: `${index * 40}ms` }}>
      {/* Main clickable poster */}
      <div
        className="relative aspect-[2/3] overflow-hidden rounded-xl transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-2xl cursor-pointer"
        style={{ background: cardBg, border: `1px solid ${border}` }}
        onClick={onClick}
      >
        <img
          src={group.thumbnail}
          alt={group.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
          onError={(e) => { (e.currentTarget as HTMLImageElement).style.display = 'none' }}
        />

        <div className="absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
          style={{ background: 'linear-gradient(to top, rgba(5,8,16,0.95) 0%, rgba(5,8,16,0.4) 40%, transparent 100%)' }} />

        <div className="absolute bottom-0 left-0 right-0 p-2 flex items-center gap-1.5">
          <span className="rounded px-1.5 py-0.5 text-[9px] font-bold uppercase" style={{ background: accent, color: '#050810' }}>{group.type}</span>
          <span className="text-[9px] font-medium text-white/70">{group.episodes.length} EP</span>
        </div>

        {/* Favorite — div[role=button] to avoid nested button */}
        <div
          role="button"
          tabIndex={0}
          onClick={(e) => { e.stopPropagation(); onToggleFavorite() }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.stopPropagation(); onToggleFavorite() } }}
          className="absolute right-2 top-2 rounded-full p-1.5 opacity-0 transition-all group-hover:opacity-100"
          style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)', cursor: 'pointer' }}
          aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          <Heart size={12} fill={isFavorite ? '#ef4444' : 'none'} color={isFavorite ? '#ef4444' : 'white'} />
        </div>

        <div className="absolute inset-0 flex items-center justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 pointer-events-none">
          <div className="flex h-14 w-14 items-center justify-center rounded-full" style={{ background: 'rgba(201,168,76,0.9)' }}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#050810"><path d="M8 5v14l11-7z" /></svg>
          </div>
        </div>
      </div>

      <div className="cursor-pointer" onClick={onClick}>
        <h4 className="mt-2 truncate text-xs font-semibold" style={{ color: textPrimary }}>{group.name}</h4>
        <p className="text-[10px]" style={{ color: textMuted }}>{group.seasons.length} Season{group.seasons.length !== 1 ? 's' : ''}</p>
      </div>
    </div>
  )
}
