'use client'

import { useState } from 'react'
import { X, Plus, Trash2, Save, Shield, LogOut, Film, Users, Settings, ChevronDown, ChevronUp, Check } from 'lucide-react'

const ADMIN_PASSWORD = 'kayitv2024'

interface AdminPanelProps {
  onClose: () => void
  isDark: boolean
}

type AdminTab = 'series' | 'episodes' | 'users' | 'settings'

const MOCK_SERIES = [
  { name: 'Kurulus Osman', type: 'Series', seasons: 5, episodes: 169 },
  { name: 'Dirilis Ertugrul', type: 'Series', seasons: 5, episodes: 448 },
  { name: 'Barbaroslar', type: 'Series', seasons: 1, episodes: 32 },
]

export function AdminPanel({ onClose, isDark }: AdminPanelProps) {
  const [authed, setAuthed] = useState(false)
  const [pw, setPw] = useState('')
  const [pwError, setPwError] = useState('')
  const [tab, setTab] = useState<AdminTab>('series')

  const bg = '#050810'
  const card = '#0c1121'
  const border = '#1e2640'
  const accent = '#c9a84c'
  const text = '#e8eaf0'
  const muted = '#7a8299'

  if (!authed) {
    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.92)', backdropFilter: 'blur(8px)' }}>
        <div className="w-full max-w-sm rounded-2xl p-8" style={{ background: card, border: `1px solid ${border}` }}>
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ background: 'rgba(201,168,76,0.15)', border: `1px solid rgba(201,168,76,0.3)` }}>
                <Shield size={20} style={{ color: accent }} />
              </div>
              <div>
                <h2 className="font-black text-lg" style={{ color: text, fontFamily: 'var(--font-cinzel)' }}>Admin Panel</h2>
                <p className="text-xs" style={{ color: muted }}>Enter password to continue</p>
              </div>
            </div>
            <button onClick={onClose} className="rounded-full p-2 hover:bg-white/10"><X size={18} style={{ color: muted }} /></button>
          </div>
          <input
            type="password"
            placeholder="Admin password"
            value={pw}
            onChange={(e) => { setPw(e.target.value); setPwError('') }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                if (pw === ADMIN_PASSWORD) setAuthed(true)
                else setPwError('Wrong password')
              }
            }}
            autoFocus
            className="w-full rounded-xl px-4 py-3 text-sm outline-none mb-3"
            style={{ background: '#141b2d', color: text, border: `1px solid ${pwError ? '#ef4444' : border}` }}
          />
          {pwError && <p className="mb-3 text-xs text-red-400">{pwError}</p>}
          <button
            onClick={() => { if (pw === ADMIN_PASSWORD) setAuthed(true); else setPwError('Wrong password') }}
            className="w-full rounded-xl py-3 font-bold text-sm"
            style={{ background: accent, color: '#050810' }}
          >
            Unlock Admin
          </button>
          <p className="mt-4 text-center text-[10px]" style={{ color: muted }}>Default password: kayitv2024</p>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 z-[200] flex flex-col" style={{ background: bg }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: `1px solid ${border}`, background: card }}>
        <div className="flex items-center gap-3">
          <Shield size={18} style={{ color: accent }} />
          <span className="font-black text-base" style={{ color: text, fontFamily: 'var(--font-cinzel)' }}>
            KAYI<span style={{ color: '#dc2626' }}>TV</span> Admin
          </span>
        </div>
        <button onClick={onClose} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium hover:bg-white/10" style={{ color: muted }}>
          <X size={14} /> Close
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 py-2 overflow-x-auto" style={{ borderBottom: `1px solid ${border}` }}>
        {([
          { id: 'series', label: 'Series', icon: <Film size={13} /> },
          { id: 'episodes', label: 'Add Episode', icon: <Plus size={13} /> },
          { id: 'users', label: 'Users', icon: <Users size={13} /> },
          { id: 'settings', label: 'Settings', icon: <Settings size={13} /> },
        ] as const).map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className="flex flex-shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition-all"
            style={{ background: tab === t.id ? accent : 'transparent', color: tab === t.id ? '#050810' : muted }}>
            {t.icon}{t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'series' && <SeriesTab card={card} border={border} text={text} muted={muted} accent={accent} />}
        {tab === 'episodes' && <AddEpisodeTab card={card} border={border} text={text} muted={muted} accent={accent} />}
        {tab === 'users' && <UsersTab card={card} border={border} text={text} muted={muted} accent={accent} />}
        {tab === 'settings' && <SettingsTab card={card} border={border} text={text} muted={muted} accent={accent} onLogout={onClose} />}
      </div>
    </div>
  )
}

function SeriesTab({ card, border, text, muted, accent }: any) {
  const [showAdd, setShowAdd] = useState(false)
  const [newSeries, setNewSeries] = useState({ name: '', type: 'Series', thumbnail: '', description: '' })
  const [saved, setSaved] = useState(false)

  const save = () => {
    if (!newSeries.name) return
    setSaved(true)
    setTimeout(() => { setSaved(false); setShowAdd(false); setNewSeries({ name: '', type: 'Series', thumbnail: '', description: '' }) }, 1500)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm" style={{ color: text }}>All Series ({MOCK_SERIES.length})</h3>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold" style={{ background: accent, color: '#050810' }}>
          <Plus size={13} /> Add Series
        </button>
      </div>

      {showAdd && (
        <div className="rounded-2xl p-4 space-y-3" style={{ background: card, border: `1px solid ${border}` }}>
          <h4 className="font-bold text-sm" style={{ color: text }}>New Series</h4>
          {[
            { label: 'Series Name', key: 'name', placeholder: 'e.g. Kurulus Osman' },
            { label: 'Thumbnail URL', key: 'thumbnail', placeholder: 'https://...' },
            { label: 'Description', key: 'description', placeholder: 'Brief description...' },
          ].map((f) => (
            <div key={f.key}>
              <label className="block text-xs mb-1" style={{ color: muted }}>{f.label}</label>
              <input value={(newSeries as any)[f.key]} onChange={(e) => setNewSeries((p) => ({ ...p, [f.key]: e.target.value }))}
                placeholder={f.placeholder} className="w-full rounded-xl px-3 py-2.5 text-sm outline-none"
                style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
            </div>
          ))}
          <div>
            <label className="block text-xs mb-1" style={{ color: muted }}>Type</label>
            <select value={newSeries.type} onChange={(e) => setNewSeries((p) => ({ ...p, type: e.target.value }))}
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-none"
              style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }}>
              <option>Series</option><option>Movie</option><option>Mini Series</option>
            </select>
          </div>
          <button onClick={save} className="w-full rounded-xl py-2.5 text-sm font-bold flex items-center justify-center gap-2"
            style={{ background: saved ? '#10b981' : accent, color: '#050810' }}>
            {saved ? <><Check size={14} /> Saved!</> : <><Save size={14} /> Save Series</>}
          </button>
          <p className="text-[10px] text-center" style={{ color: muted }}>Note: Connect to Google Sheets API to persist data</p>
        </div>
      )}

      <div className="space-y-2">
        {MOCK_SERIES.map((s) => (
          <div key={s.name} className="flex items-center justify-between rounded-xl p-3" style={{ background: card, border: `1px solid ${border}` }}>
            <div>
              <p className="font-semibold text-sm" style={{ color: text }}>{s.name}</p>
              <p className="text-[10px]" style={{ color: muted }}>{s.type} · {s.seasons} seasons · {s.episodes} episodes</p>
            </div>
            <div className="flex gap-2">
              <button className="rounded-lg px-2.5 py-1.5 text-xs font-medium" style={{ background: 'rgba(201,168,76,0.1)', color: accent }}>Edit</button>
              <button className="rounded-lg p-1.5" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444' }}><Trash2 size={13} /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function AddEpisodeTab({ card, border, text, muted, accent }: any) {
  const [form, setForm] = useState({ series: '', season: '1', episode: '', title: '', url: '', backup: '', thumbnail: '', trending: 'No' })
  const [saved, setSaved] = useState(false)

  const set = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }))

  const save = () => {
    if (!form.series || !form.url) return
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  return (
    <div className="space-y-4">
      <h3 className="font-bold text-sm" style={{ color: text }}>Add New Episode</h3>
      <div className="rounded-2xl p-4 space-y-3" style={{ background: card, border: `1px solid ${border}` }}>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs mb-1" style={{ color: muted }}>Series Name *</label>
            <input value={form.series} onChange={(e) => set('series', e.target.value)} placeholder="Kurulus Osman"
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
          </div>
          <div>
            <label className="block text-xs mb-1" style={{ color: muted }}>Episode Title *</label>
            <input value={form.title} onChange={(e) => set('title', e.target.value)} placeholder="Episode title"
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
          </div>
          <div>
            <label className="block text-xs mb-1" style={{ color: muted }}>Season</label>
            <input value={form.season} onChange={(e) => set('season', e.target.value)} type="number" min="1"
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
          </div>
          <div>
            <label className="block text-xs mb-1" style={{ color: muted }}>Episode No</label>
            <input value={form.episode} onChange={(e) => set('episode', e.target.value)} type="number" min="1"
              className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
          </div>
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: muted }}>Video URL (HLS .m3u8) *</label>
          <input value={form.url} onChange={(e) => set('url', e.target.value)} placeholder="https://..."
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: muted }}>Backup URL (optional)</label>
          <input value={form.backup} onChange={(e) => set('backup', e.target.value)} placeholder="https://..."
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: muted }}>Thumbnail URL</label>
          <input value={form.thumbnail} onChange={(e) => set('thumbnail', e.target.value)} placeholder="YouTube video ID or image URL"
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
        </div>
        <div>
          <label className="block text-xs mb-1" style={{ color: muted }}>Trending</label>
          <select value={form.trending} onChange={(e) => set('trending', e.target.value)}
            className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }}>
            <option>No</option><option>Yes</option>
          </select>
        </div>
        <button onClick={save} className="w-full rounded-xl py-3 text-sm font-bold flex items-center justify-center gap-2"
          style={{ background: saved ? '#10b981' : (!form.series || !form.url ? '#1e2640' : accent), color: saved ? 'white' : '#050810' }}>
          {saved ? <><Check size={14} /> Episode Added!</> : <><Plus size={14} /> Add Episode</>}
        </button>
        <p className="text-[10px] text-center" style={{ color: muted }}>Connect Google Sheets API to save permanently without restart</p>
      </div>
    </div>
  )
}

function UsersTab({ card, border, text, muted, accent }: any) {
  const stored = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('kayi_tv_registered_users') || '[]') : []
  const users = stored.map((u: any) => ({ ...u, _password: undefined }))

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-bold text-sm" style={{ color: text }}>Registered Users ({users.length})</h3>
      </div>
      {users.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <Users size={40} style={{ color: muted, opacity: 0.4 }} />
          <p style={{ color: muted }}>No registered users yet</p>
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u: any) => (
            <div key={u.id} className="flex items-center gap-3 rounded-xl p-3" style={{ background: card, border: `1px solid ${border}` }}>
              <div className="flex h-9 w-9 items-center justify-center rounded-full text-lg" style={{ background: 'rgba(201,168,76,0.1)' }}>
                {u.avatarEmoji || '👤'}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-sm truncate" style={{ color: text }}>{u.displayName || u.username}</p>
                <p className="text-[10px] truncate" style={{ color: muted }}>{u.email} · @{u.username}</p>
              </div>
              <p className="text-[10px]" style={{ color: muted }}>{new Date(u.joinedAt).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SettingsTab({ card, border, text, muted, accent, onLogout }: any) {
  const [adminPw, setAdminPw] = useState('')
  const [saved, setSaved] = useState(false)

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-5 space-y-4" style={{ background: card, border: `1px solid ${border}` }}>
        <h3 className="font-bold text-sm" style={{ color: text }}>Change Admin Password</h3>
        <input value={adminPw} onChange={(e) => setAdminPw(e.target.value)} type="password" placeholder="New password"
          className="w-full rounded-xl px-3 py-2.5 text-sm outline-none" style={{ background: '#141b2d', color: text, border: `1px solid ${border}` }} />
        <button onClick={() => { setSaved(true); setTimeout(() => setSaved(false), 1500) }}
          className="w-full rounded-xl py-2.5 text-sm font-bold" style={{ background: saved ? '#10b981' : accent, color: '#050810' }}>
          {saved ? '✓ Saved' : 'Update Password'}
        </button>
        <p className="text-[10px]" style={{ color: muted }}>Currently stored in code only. Backend needed for persistence.</p>
      </div>

      <div className="rounded-2xl p-5" style={{ background: card, border: '1px solid rgba(239,68,68,0.3)' }}>
        <h3 className="mb-3 font-bold text-sm" style={{ color: '#ef4444' }}>Exit Admin</h3>
        <button onClick={onLogout} className="flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold"
          style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
          <LogOut size={14} /> Exit Admin Panel
        </button>
      </div>
    </div>
  )
}
