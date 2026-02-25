'use client'

import { useEffect, useState } from 'react'
import { Play, ChevronRight } from 'lucide-react'
import type { SeriesGroup } from '@/lib/types'

interface HeroSectionProps {
  seriesGroups: SeriesGroup[]
  onSelectSeries: (series: SeriesGroup) => void
}

export function HeroSection({ seriesGroups, onSelectSeries }: HeroSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [fade, setFade] = useState(true)
  const featured = seriesGroups.slice(0, 5)

  useEffect(() => {
    if (featured.length === 0) return
    const interval = setInterval(() => {
      setFade(false)
      setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % featured.length)
        setFade(true)
      }, 300)
    }, 6000)
    return () => clearInterval(interval)
  }, [featured.length])

  if (featured.length === 0) return null
  const current = featured[activeIndex]

  return (
    <section className="relative pt-16" style={{ minHeight: '80vh' }}>
      {/* Background — reduced blur, more visible poster */}
      <div className="absolute inset-0 overflow-hidden">
        <img
          src={current.thumbnail}
          alt=""
          className="h-full w-full object-cover transition-opacity duration-500"
          style={{ opacity: fade ? 0.55 : 0, filter: 'blur(0px)', objectPosition: 'center top' }}
        />
        {/* Dark gradient overlay — less aggressive so image shows through */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(to right, rgba(5,8,16,0.92) 0%, rgba(5,8,16,0.65) 45%, rgba(5,8,16,0.2) 100%)',
        }} />
        <div className="absolute bottom-0 left-0 right-0 h-40" style={{
          background: 'linear-gradient(to top, #050810, transparent)',
        }} />
      </div>

      {/* Content */}
      <div className="relative z-10 mx-auto flex max-w-7xl items-center px-4 md:px-6" style={{ minHeight: '75vh', paddingTop: '5rem' }}>
        <div className="flex w-full items-end gap-8 md:items-center">

          {/* Left: Text content */}
          <div className="flex-1 max-w-xl" style={{ opacity: fade ? 1 : 0, transition: 'opacity 0.3s' }}>
            <div className="mb-4 flex items-center gap-3">
              <span className="rounded-md px-3 py-1 text-xs font-bold uppercase tracking-widest" style={{ background: 'rgba(201,168,76,0.2)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.4)' }}>
                {current.type}
              </span>
              <span className="text-xs font-medium" style={{ color: '#7a8299' }}>
                {current.episodes.length} Episodes · {current.seasons.length} Season{current.seasons.length !== 1 ? 's' : ''}
              </span>
            </div>

            <h2 className="mb-4 text-4xl font-black uppercase leading-tight tracking-wide md:text-5xl" style={{
              fontFamily: 'var(--font-cinzel)',
              color: '#e8eaf0',
              textShadow: '0 2px 20px rgba(0,0,0,0.8)',
            }}>
              {current.name}
            </h2>

            <p className="mb-8 text-sm leading-relaxed md:text-base" style={{ color: 'rgba(255,255,255,0.65)' }}>
              Watch the complete {current.name} series in HD quality. Stream all {current.episodes.length} episodes for free.
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => onSelectSeries(current)}
                className="flex items-center gap-2 rounded-xl px-7 py-3.5 text-sm font-bold uppercase tracking-wider transition-all hover:scale-105 hover:brightness-110"
                style={{ background: '#c9a84c', color: '#050810', boxShadow: '0 4px 20px rgba(201,168,76,0.4)' }}
              >
                <Play size={17} fill="currentColor" /> Watch Now
              </button>
              <button
                onClick={() => onSelectSeries(current)}
                className="flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold transition-all hover:bg-white/15"
                style={{ background: 'rgba(255,255,255,0.1)', color: '#e8eaf0', border: '1px solid rgba(255,255,255,0.15)' }}
              >
                View Episodes <ChevronRight size={16} />
              </button>
            </div>
          </div>

          {/* Right: Poster card (visible on md+) */}
          <div
            className="hidden md:block flex-shrink-0"
            style={{ opacity: fade ? 1 : 0, transition: 'opacity 0.3s' }}
          >
            <div className="relative w-48 overflow-hidden rounded-2xl shadow-2xl" style={{ border: '2px solid rgba(201,168,76,0.35)' }}>
              <img src={current.thumbnail} alt={current.name} className="w-full object-cover" style={{ aspectRatio: '2/3' }} />
              <div className="absolute inset-0 rounded-2xl" style={{ boxShadow: 'inset 0 0 0 1px rgba(201,168,76,0.2)' }} />
            </div>
          </div>
        </div>

        {/* Slide dots */}
        <div className="absolute bottom-8 left-0 right-0 flex justify-center items-center gap-2">
          {featured.map((s, i) => (
            <button
              key={i}
              onClick={() => { setFade(false); setTimeout(() => { setActiveIndex(i); setFade(true) }, 300) }}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === activeIndex ? '32px' : '10px',
                height: '8px',
                background: i === activeIndex ? '#c9a84c' : 'rgba(255,255,255,0.25)',
              }}
              aria-label={`Go to ${s.name}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
