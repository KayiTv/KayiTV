'use client'

import { useEffect, useState } from 'react'

export function LoadingScreen() {
  const [phase, setPhase] = useState(0)

  // Animate: 0=spin, 1=reveal K, 2=reveal AYITV, 3=done
  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 600)
    const t2 = setTimeout(() => setPhase(2), 1100)
    const t3 = setTimeout(() => setPhase(3), 1600)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [])

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8" style={{ background: '#050810' }}>

      {/* Single box with animated logo */}
      <div className="relative flex items-center justify-center">
        {/* Outer spinning ring */}
        <div
          className="absolute rounded-2xl animate-spin"
          style={{
            width: 120, height: 120,
            border: '2px solid transparent',
            borderTopColor: '#c9a84c',
            borderRightColor: 'rgba(201,168,76,0.2)',
            animationDuration: '1.5s',
          }}
        />
        {/* Inner glow ring */}
        <div
          className="absolute rounded-2xl transition-all duration-700"
          style={{
            width: 108, height: 108,
            border: '1px solid rgba(201,168,76,0.25)',
            background: 'rgba(201,168,76,0.05)',
            boxShadow: phase >= 2 ? '0 0 30px rgba(201,168,76,0.2), inset 0 0 20px rgba(201,168,76,0.05)' : 'none',
          }}
        />

        {/* Logo text inside box */}
        <div className="relative flex items-center" style={{ gap: 1 }}>
          {/* KAYI — white */}
          <span
            className="font-black transition-all duration-500"
            style={{
              fontFamily: 'var(--font-cinzel)',
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: '#ffffff',
              opacity: phase >= 1 ? 1 : 0,
              transform: phase >= 1 ? 'translateX(0)' : 'translateX(-8px)',
            }}
          >
            KAYI
          </span>
          {/* TV — red */}
          <span
            className="font-black transition-all duration-500"
            style={{
              fontFamily: 'var(--font-cinzel)',
              fontSize: 28,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: '#dc2626',
              opacity: phase >= 2 ? 1 : 0,
              transform: phase >= 2 ? 'translateX(0)' : 'translateX(8px)',
              transitionDelay: '0.1s',
            }}
          >
            TV
          </span>
        </div>
      </div>

      {/* Loading bar */}
      <div
        className="overflow-hidden rounded-full transition-all duration-300"
        style={{ height: 2, width: phase >= 3 ? 192 : 96, background: '#1e2640' }}
      >
        <div
          className="h-full rounded-full transition-all duration-1000"
          style={{
            background: 'linear-gradient(to right, #c9a84c, #e8cc7a)',
            width: phase >= 3 ? '100%' : '40%',
          }}
        />
      </div>

      <p
        className="text-sm font-medium transition-all duration-500"
        style={{ color: '#7a8299', opacity: phase >= 1 ? 1 : 0 }}
      >
        Loading your content...
      </p>
    </div>
  )
}
