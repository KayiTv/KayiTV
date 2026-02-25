'use client'

import { useState, useRef, useEffect } from 'react'
import { Search, X, User, Sun, Moon, LogIn, LogOut, ChevronDown, Settings, Shield } from 'lucide-react'
import type { AuthUser } from '@/lib/types'

interface NavbarProps {
  search: string
  onSearchChange: (v: string) => void
  onLogoClick?: () => void
  onProfileClick: () => void
  onAdminClick?: () => void
  theme: 'dark' | 'light'
  onThemeToggle: () => void
  user: AuthUser | null
  onLoginClick: () => void
  onLogout: () => void
}

export function Navbar({ search, onSearchChange, onLogoClick, onProfileClick, onAdminClick, theme, onThemeToggle, user, onLoginClick, onLogout }: NavbarProps) {
  const [searchOpen, setSearchOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)

  const isDark = theme === 'dark'
  const navBg = isDark ? 'rgba(5,8,16,0.95)' : 'rgba(244,241,235,0.97)'
  const navBorder = isDark ? 'rgba(201,168,76,0.15)' : 'rgba(184,134,11,0.2)'
  const inputBg = isDark ? '#0c1121' : '#ffffff'
  const inputBorder = isDark ? '#1e2640' : '#d6cdb8'
  const textColor = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const accent = isDark ? '#c9a84c' : '#b8860b'
  const menuBg = isDark ? '#0c1121' : '#ffffff'

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) setUserMenuOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <nav className="fixed top-0 z-50 w-full" style={{ background: navBg, backdropFilter: 'blur(16px)', borderBottom: `1px solid ${navBorder}` }}>
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">

        {/* Logo */}
        <button onClick={onLogoClick} className="flex items-center hover:opacity-85 transition-opacity">
          <div className="flex items-center justify-center rounded-xl px-3 py-2" style={{ background: isDark ? '#0c1121' : '#1a1208' }}>
            <span className="font-black" style={{ fontFamily: 'var(--font-cinzel)', fontSize: 22, fontWeight: 900, letterSpacing: '-0.02em' }}>
              <span style={{ color: '#ffffff' }}>KAYI</span><span style={{ color: '#dc2626' }}>TV</span>
            </span>
          </div>
        </button>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-3">
          <div className="relative flex items-center rounded-xl" style={{ background: inputBg, border: `1px solid ${inputBorder}` }}>
            <Search className="ml-4" size={15} style={{ color: textMuted }} />
            <input type="text" value={search} onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search series or episodes..." className="w-64 bg-transparent px-3 py-2.5 text-sm outline-none" style={{ color: textColor }} />
            {search && <button onClick={() => onSearchChange('')} className="mr-3"><X size={13} style={{ color: textMuted }} /></button>}
          </div>

          <button onClick={onThemeToggle} className="rounded-xl p-2.5" style={{ background: inputBg, border: `1px solid ${inputBorder}` }}>
            {isDark ? <Sun size={16} style={{ color: accent }} /> : <Moon size={16} style={{ color: accent }} />}
          </button>

          {/* Admin button */}
          <button onClick={onAdminClick} className="rounded-xl p-2.5 hover:opacity-80 transition-opacity" style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.25)' }} title="Admin Panel">
            <Shield size={16} style={{ color: '#ef4444' }} />
          </button>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2 rounded-xl px-3 py-2"
                style={{ background: 'rgba(201,168,76,0.1)', border: '1px solid rgba(201,168,76,0.25)' }}>
                <div className="flex h-7 w-7 items-center justify-center rounded-full text-sm" style={{ background: 'rgba(201,168,76,0.2)' }}>
                  {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full rounded-full object-cover" /> : user.avatarEmoji}
                </div>
                <span className="text-xs font-semibold max-w-24 truncate" style={{ color: accent }}>{user.displayName}</span>
                <ChevronDown size={12} style={{ color: accent }} />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl shadow-2xl" style={{ background: menuBg, border: `1px solid ${inputBorder}` }}>
                  <div className="px-4 py-3" style={{ borderBottom: `1px solid ${inputBorder}` }}>
                    <p className="text-xs font-bold truncate" style={{ color: textColor }}>{user.displayName}</p>
                    <p className="text-[10px] truncate" style={{ color: textMuted }}>@{user.username}</p>
                  </div>
                  <button onClick={() => { onProfileClick(); setUserMenuOpen(false) }} className="flex w-full items-center gap-2 px-4 py-3 text-xs hover:bg-white/5" style={{ color: textColor }}>
                    <Settings size={14} /> Profile & Settings
                  </button>
                  <button onClick={() => { onAdminClick?.(); setUserMenuOpen(false) }} className="flex w-full items-center gap-2 px-4 py-3 text-xs hover:bg-white/5" style={{ color: '#ef4444' }}>
                    <Shield size={14} /> Admin Panel
                  </button>
                  <div style={{ borderTop: `1px solid ${inputBorder}` }} />
                  {/* ✅ Clearly visible logout */}
                  <button onClick={() => { onLogout(); setUserMenuOpen(false) }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-sm font-bold hover:bg-red-500/10"
                    style={{ color: '#ef4444' }}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={onLoginClick} className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold uppercase tracking-wide hover:scale-105 transition-all" style={{ background: accent, color: '#050810' }}>
              <LogIn size={14} /> Sign In
            </button>
          )}
        </div>

        {/* Mobile */}
        <div className="flex items-center gap-2 md:hidden">
          <button onClick={onThemeToggle} className="rounded-lg p-2" style={{ background: inputBg }}>
            {isDark ? <Sun size={17} style={{ color: accent }} /> : <Moon size={17} style={{ color: accent }} />}
          </button>

          {/* Mobile admin */}
          <button onClick={onAdminClick} className="rounded-lg p-2" style={{ background: 'rgba(239,68,68,0.1)' }} title="Admin">
            <Shield size={17} style={{ color: '#ef4444' }} />
          </button>

          {user ? (
            <div className="relative" ref={menuRef}>
              <button onClick={() => setUserMenuOpen(!userMenuOpen)} className="rounded-lg p-1.5" style={{ background: inputBg }}>
                <div className="flex h-7 w-7 items-center justify-center rounded-full text-base" style={{ background: 'rgba(201,168,76,0.2)' }}>
                  {user.avatarUrl ? <img src={user.avatarUrl} alt="" className="h-full w-full rounded-full object-cover" /> : user.avatarEmoji}
                </div>
              </button>
              {userMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-52 overflow-hidden rounded-xl shadow-2xl z-50" style={{ background: menuBg, border: `1px solid ${inputBorder}` }}>
                  <div className="px-4 py-3" style={{ borderBottom: `1px solid ${inputBorder}` }}>
                    <p className="text-xs font-bold" style={{ color: textColor }}>{user.displayName}</p>
                    <p className="text-[10px]" style={{ color: textMuted }}>@{user.username}</p>
                  </div>
                  <button onClick={() => { onProfileClick(); setUserMenuOpen(false) }} className="flex w-full items-center gap-2 px-4 py-3 text-xs hover:bg-white/5" style={{ color: textColor }}>
                    <Settings size={14} /> Profile & Settings
                  </button>
                  <div style={{ borderTop: `1px solid ${inputBorder}` }} />
                  <button onClick={() => { onLogout(); setUserMenuOpen(false) }}
                    className="flex w-full items-center gap-2 px-4 py-3 text-sm font-bold hover:bg-red-500/10"
                    style={{ color: '#ef4444' }}>
                    <LogOut size={15} /> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button onClick={onLoginClick} className="rounded-lg p-2" style={{ background: inputBg }}>
              <LogIn size={17} style={{ color: accent }} />
            </button>
          )}
          <button onClick={() => setSearchOpen(!searchOpen)} className="rounded-lg p-2" style={{ background: inputBg }}>
            {searchOpen ? <X size={18} style={{ color: accent }} /> : <Search size={18} style={{ color: accent }} />}
          </button>
        </div>
      </div>

      {searchOpen && (
        <div className="px-4 pb-3 md:hidden">
          <input type="text" value={search} onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search series or episodes..." autoFocus
            className="w-full rounded-xl px-4 py-3 text-sm outline-none"
            style={{ background: inputBg, color: textColor, border: `1px solid ${inputBorder}` }} />
        </div>
      )}
    </nav>
  )
}
