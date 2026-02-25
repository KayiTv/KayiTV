'use client'

interface FooterProps {
  isDark?: boolean
  onNavigate?: (section: 'home' | 'series' | 'profile') => void
}

export function Footer({ isDark = true, onNavigate }: FooterProps) {
  const accent = isDark ? '#c9a84c' : '#b8860b'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const border = isDark ? 'rgba(201,168,76,0.1)' : 'rgba(184,134,11,0.15)'
  const bg = isDark ? 'rgba(5,8,16,0.95)' : 'rgba(244,241,235,0.95)'

  const links = [
    { label: 'Home', action: () => onNavigate?.('home') },
    { label: 'Series', action: () => onNavigate?.('series') },
    { label: 'Profile', action: () => onNavigate?.('profile') },
  ]

  return (
    <footer className="relative z-10 mt-12" style={{ borderTop: `1px solid ${border}`, background: bg }}>
      <div className="mx-auto max-w-7xl px-4 py-10 md:px-6">
        <div className="flex flex-col items-center gap-5 text-center">
          {/* Logo — clicking goes home */}
          <button onClick={() => onNavigate?.('home')} className="hover:opacity-80 transition-opacity">
            <h3 className="text-xl font-black tracking-wider" style={{ fontFamily: 'var(--font-cinzel)' }}>
              <span style={{ color: isDark ? 'white' : '#1a1208' }}>KAYI</span>
              <span style={{ color: '#dc2626' }}>TV</span>
            </h3>
          </button>

          <p className="max-w-md text-sm leading-relaxed" style={{ color: textMuted }}>
            The best Turkish historical series streaming platform. Watch Ottoman and Islamic history dramas for free in HD quality.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6">
            {links.map((link) => (
              <button
                key={link.label}
                onClick={link.action}
                className="text-xs font-medium uppercase tracking-wider transition-colors hover:opacity-100"
                style={{ color: textMuted }}
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="h-px w-full max-w-xs" style={{ background: border }} />
          <p className="text-[10px]" style={{ color: isDark ? '#4a5268' : '#9a8a6a' }}>
            KAYI TV © {new Date().getFullYear()} · Turkish Historical Series Streaming
          </p>
        </div>
      </div>
    </footer>
  )
}
