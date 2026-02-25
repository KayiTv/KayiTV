'use client'

import { useState } from 'react'
import { X, Eye, EyeOff, User, Mail, Lock, LogIn, UserPlus, Loader2 } from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'

interface AuthModalProps {
  onClose: () => void
  isDark: boolean
  initialMode?: 'login' | 'register'
}

export function AuthModal({ onClose, isDark, initialMode = 'login' }: AuthModalProps) {
  const { login, register, isLoading } = useAuth()
  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [form, setForm] = useState({
    username: '',
    email: '',
    password: '',
    displayName: '',
  })

  const bg = isDark ? '#0c1121' : '#ffffff'
  const overlay = isDark ? 'rgba(0,0,0,0.85)' : 'rgba(0,0,0,0.6)'
  const border = isDark ? '#1e2640' : '#d6cdb8'
  const textPrimary = isDark ? '#e8eaf0' : '#1a1208'
  const textMuted = isDark ? '#7a8299' : '#6b5a3a'
  const accent = isDark ? '#c9a84c' : '#b8860b'
  const inputBg = isDark ? '#141b2d' : '#f4f1eb'

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const handleSubmit = async () => {
    setError('')
    setSuccess('')

    if (mode === 'login') {
      const res = await login({ usernameOrEmail: form.username || form.email, password: form.password })
      if (res.success) { setSuccess('Welcome back!'); setTimeout(onClose, 800) }
      else setError(res.error || 'Login failed')
    } else {
      const res = await register({ username: form.username, email: form.email, password: form.password, displayName: form.displayName })
      if (res.success) { setSuccess('Account created! Welcome to KAYI TV 🎉'); setTimeout(onClose, 1200) }
      else setError(res.error || 'Registration failed')
    }
  }

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSubmit()
  }

  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: overlay, backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div
        className="w-full max-w-md overflow-hidden rounded-3xl shadow-2xl"
        style={{ background: bg, border: `1px solid ${border}` }}
      >
        {/* Header */}
        <div className="relative p-6 pb-0">
          <button onClick={onClose} className="absolute right-5 top-5 rounded-full p-2 transition-colors hover:bg-white/10">
            <X size={18} style={{ color: textMuted }} />
          </button>

          {/* Logo area */}
          <div className="mb-5 flex flex-col items-center gap-2">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl" style={{ background: isDark ? '#141b2d' : '#1a1208' }}>
              <span className="text-2xl font-black" style={{ color: accent, fontFamily: 'var(--font-cinzel)' }}>K</span>
            </div>
            <h2 className="text-2xl font-black" style={{ color: textPrimary, fontFamily: 'var(--font-cinzel)' }}>
              <span style={{ color: isDark ? '#e8eaf0' : '#1a1208' }}>KAYI</span>
              <span style={{ color: '#dc2626' }}>TV</span>
            </h2>
            <p className="text-sm" style={{ color: textMuted }}>
              {mode === 'login' ? 'Welcome back, warrior! ⚔️' : 'Join the KAYI TV community 🏹'}
            </p>
          </div>

          {/* Tab switcher */}
          <div className="flex rounded-xl p-1" style={{ background: inputBg }}>
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                onClick={() => { setMode(m); setError(''); setSuccess('') }}
                className="flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 text-xs font-bold uppercase tracking-wide transition-all"
                style={{
                  background: mode === m ? accent : 'transparent',
                  color: mode === m ? '#050810' : textMuted,
                }}
              >
                {m === 'login' ? <LogIn size={13} /> : <UserPlus size={13} />}
                {m === 'login' ? 'Sign In' : 'Sign Up'}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="p-6 space-y-3">
          {mode === 'register' && (
            <Field
              icon={<User size={15} />}
              placeholder="Display Name (shown publicly)"
              value={form.displayName}
              onChange={set('displayName')}
              onKeyDown={handleKey}
              inputBg={inputBg}
              border={border}
              textPrimary={textPrimary}
              textMuted={textMuted}
            />
          )}

          <Field
            icon={<User size={15} />}
            placeholder={mode === 'login' ? 'Username or Email' : 'Username (no spaces)'}
            value={form.username}
            onChange={set('username')}
            onKeyDown={handleKey}
            inputBg={inputBg}
            border={border}
            textPrimary={textPrimary}
            textMuted={textMuted}
          />

          {mode === 'register' && (
            <Field
              icon={<Mail size={15} />}
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={set('email')}
              onKeyDown={handleKey}
              inputBg={inputBg}
              border={border}
              textPrimary={textPrimary}
              textMuted={textMuted}
            />
          )}

          <div className="relative">
            <div className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: textMuted }}>
              <Lock size={15} />
            </div>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Password"
              value={form.password}
              onChange={set('password')}
              onKeyDown={handleKey}
              className="w-full rounded-xl py-3 pl-10 pr-10 text-sm outline-none"
              style={{ background: inputBg, border: `1px solid ${border}`, color: textPrimary }}
            />
            <button
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2"
              style={{ color: textMuted }}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>

          {/* Error / Success */}
          {error && (
            <div className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
              {error}
            </div>
          )}
          {success && (
            <div className="rounded-xl px-4 py-3 text-sm" style={{ background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }}>
              {success}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleSubmit}
            disabled={isLoading}
            className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold uppercase tracking-wide transition-all hover:scale-[1.02] disabled:opacity-60 disabled:cursor-not-allowed disabled:scale-100"
            style={{ background: accent, color: '#050810' }}
          >
            {isLoading
              ? <><Loader2 size={16} className="animate-spin" /> Loading...</>
              : mode === 'login'
                ? <><LogIn size={16} /> Sign In</>
                : <><UserPlus size={16} /> Create Account</>
            }
          </button>

          {/* Premium note */}
          <div className="rounded-xl p-3 text-center text-[11px]" style={{ background: isDark ? 'rgba(201,168,76,0.08)' : 'rgba(184,134,11,0.08)', color: textMuted, border: `1px solid ${isDark ? 'rgba(201,168,76,0.15)' : 'rgba(184,134,11,0.15)'}` }}>
            {mode === 'register'
              ? '✨ Free account includes ratings, comments & cross-device sync'
              : '🔒 Sign in to rate series, comment & sync your progress'
            }
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({ icon, placeholder, value, onChange, onKeyDown, type = 'text', inputBg, border, textPrimary, textMuted }: any) {
  return (
    <div className="relative">
      <div className="absolute left-3.5 top-1/2 -translate-y-1/2" style={{ color: textMuted }}>{icon}</div>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        className="w-full rounded-xl py-3 pl-10 pr-4 text-sm outline-none"
        style={{ background: inputBg, border: `1px solid ${border}`, color: textPrimary }}
      />
    </div>
  )
}
