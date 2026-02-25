'use client'

import { useState } from 'react'
import {
  ArrowLeft, User, Heart, Clock, BookMarked, Settings,
  CheckCircle2, Play, Trash2, Sun, Moon,
  Film, Eye
} from 'lucide-react'
import type { UserStoreReturn } from '@/hooks/use-user-store'
import type { AppSettings, UserProfile } from '@/hooks/use-user-store'
import type { SeriesGroup } from '@/lib/types'
import { getYoutubeThumbnail } from '@/lib/api'

const AVATARS = ['👤', '🦁', '⚔️', '🏹', '🌙', '🦅', '👑', '🛡️', '🌟', '🔥']
const QUALITIES = ['1080p', '720p', '480p', '360p'] as const

interface ProfilePageProps {
  userStore: UserStoreReturn
  allSeries: SeriesGroup[]
  onBack: () => void
  onPlayEpisode: (ep: import('@/lib/types').Episode) => void
  onSelectSeries: (series: SeriesGroup) => void
}

type Tab = 'overview' | 'history' | 'favorites' | 'watchnext' | 'settings'

export function ProfilePage({ userStore, allSeries, onBack, onPlayEpisode, onSelectSeries }: ProfilePageProps) {
  const [activeTab, setActiveTab] = useState<Tab>('overview')
  const [editingName, setEditingName] = useState(false)
  const [nameInput, setNameInput] = useState(userStore.store.profile.name)
  const { store, stats } = userStore

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <User size={15} /> },
    { id: 'history', label: 'History', icon: <Clock size={15} /> },
    { id: 'favorites', label: 'Favorites', icon: <Heart size={15} /> },
    { id: 'watchnext', label: 'Watch Next', icon: <BookMarked size={15} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={15} /> },
  ]

  const th = (dark: string, light: string) => store.settings.theme === 'dark' ? dark : light
  const bg = th('#050810', '#f4f1eb')
  const cardBg = th('#0c1121', '#ffffff')
  const border = th('#1e2640', '#d6cdb8')
  const textPrimary = th('#e8eaf0', '#1a1208')
  const textMuted = th('#7a8299', '#6b5a3a')
  const accent = th('#c9a84c', '#b8860b')

  return (
    <div className="min-h-screen pt-20 pb-20" style={{ background: bg }}>
      <div className="mx-auto max-w-4xl px-4 md:px-6">

        {/* Back */}
        <button onClick={onBack} className="mb-6 flex items-center gap-2 text-sm font-medium hover:opacity-70" style={{ color: accent }}>
          <ArrowLeft size={16} />Back
        </button>

        {/* Profile Card */}
        <div className="mb-6 rounded-2xl p-6" style={{ background: cardBg, border: `1px solid ${border}` }}>
          <div className="flex flex-col gap-4 md:flex-row md:items-center">
            {/* Avatar Picker */}
            <div className="flex flex-col items-center gap-3">
              <div className="flex h-20 w-20 items-center justify-center rounded-full text-4xl" style={{ background: 'rgba(201,168,76,0.15)', border: `2px solid ${accent}` }}>
                {store.profile.avatar}
              </div>
              <div className="flex flex-wrap justify-center gap-1">
                {AVATARS.map((a) => (
                  <button key={a} onClick={() => userStore.updateProfile({ avatar: a })} className="rounded-lg p-1 text-lg transition-all hover:scale-110"
                    style={{ background: store.profile.avatar === a ? 'rgba(201,168,76,0.2)' : 'transparent', border: store.profile.avatar === a ? `1px solid ${accent}` : '1px solid transparent' }}>
                    {a}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex-1">
              {editingName ? (
                <div className="flex items-center gap-2">
                  <input value={nameInput} onChange={(e) => setNameInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter') { userStore.updateProfile({ name: nameInput }); setEditingName(false) } if (e.key === 'Escape') setEditingName(false) }}
                    autoFocus maxLength={30} className="rounded-xl px-4 py-2 text-lg font-bold outline-none"
                    style={{ background: th('#141b2d', '#ede8df'), color: textPrimary, border: `1px solid ${border}` }} />
                  <button onClick={() => { userStore.updateProfile({ name: nameInput }); setEditingName(false) }}
                    className="rounded-xl px-4 py-2 text-sm font-bold" style={{ background: accent, color: '#050810' }}>Save</button>
                </div>
              ) : (
                <div className="group flex items-center gap-2 cursor-pointer" onClick={() => setEditingName(true)}>
                  <h2 className="text-2xl font-black" style={{ color: textPrimary, fontFamily: 'var(--font-cinzel)' }}>{store.profile.name}</h2>
                  <span className="text-xs opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: textMuted }}>✏️ edit</span>
                </div>
              )}
              <p className="mt-1 text-xs" style={{ color: textMuted }}>Member since {new Date(store.profile.joinedAt).toLocaleDateString()}</p>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { icon: <Eye size={14} />, label: 'Watched', value: stats.totalWatched },
                  { icon: <Play size={14} />, label: 'In Progress', value: stats.seriesInProgress },
                  { icon: <Heart size={14} />, label: 'Favorites', value: stats.favorites },
                  { icon: <BookMarked size={14} />, label: 'Watch Next', value: stats.watchNext },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl p-3 text-center" style={{ background: th('#141b2d', '#ede8df') }}>
                    <div className="flex items-center justify-center gap-1 text-xs font-medium mb-1" style={{ color: textMuted }}>{s.icon}{s.label}</div>
                    <div className="text-2xl font-black" style={{ color: accent, fontFamily: 'var(--font-cinzel)' }}>{s.value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex gap-1 overflow-x-auto rounded-xl p-1" style={{ background: cardBg, border: `1px solid ${border}` }}>
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className="flex flex-shrink-0 items-center gap-1.5 rounded-lg px-4 py-2.5 text-xs font-bold uppercase tracking-wider transition-all"
              style={{ background: activeTab === t.id ? accent : 'transparent', color: activeTab === t.id ? '#050810' : textMuted }}>
              {t.icon}{t.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && <OverviewTab userStore={userStore} onPlayEpisode={onPlayEpisode} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />}
        {activeTab === 'history' && <HistoryTab userStore={userStore} onPlayEpisode={onPlayEpisode} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />}
        {activeTab === 'favorites' && <FavoritesTab userStore={userStore} allSeries={allSeries} onSelectSeries={onSelectSeries} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />}
        {activeTab === 'watchnext' && <WatchNextTab userStore={userStore} allSeries={allSeries} onSelectSeries={onSelectSeries} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />}
        {activeTab === 'settings' && <SettingsTab userStore={userStore} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />}
      </div>
    </div>
  )
}

function OverviewTab({ userStore, onPlayEpisode, textPrimary, textMuted, accent, cardBg, border, th }: any) {
  const inProgress = userStore.continueWatching.slice(0, 6)
  const recentHistory = userStore.store.watchHistory.slice(0, 6)
  return (
    <div className="space-y-6">
      {inProgress.length > 0 && (
        <Section title="Currently Watching" icon={<Play size={15} />} accent={accent} textPrimary={textPrimary}>
          <div className="grid gap-2">
            {inProgress.map((p: any) => (
              <MiniEpisodeRow key={p.episode.ID} ep={p.episode} progress={p.progress} timeLeft={p.duration - p.currentTime} onPlay={() => onPlayEpisode(p.episode)} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />
            ))}
          </div>
        </Section>
      )}
      {recentHistory.length > 0 && (
        <Section title="Recently Watched" icon={<Clock size={15} />} accent={accent} textPrimary={textPrimary}>
          <div className="grid gap-2">
            {recentHistory.map((h: any, i: number) => (
              <MiniEpisodeRow key={`${h.episode.ID}-${i}`} ep={h.episode} watchedAt={h.watchedAt} onPlay={() => onPlayEpisode(h.episode)} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />
            ))}
          </div>
        </Section>
      )}
      {inProgress.length === 0 && recentHistory.length === 0 && (
        <EmptyState icon={<Film size={40} />} message="Nothing here yet" sub="Start watching to see your activity" textMuted={textMuted} />
      )}
    </div>
  )
}

function HistoryTab({ userStore, onPlayEpisode, textPrimary, textMuted, accent, cardBg, border, th }: any) {
  const history = userStore.store.watchHistory
  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <span className="text-sm" style={{ color: textMuted }}>{history.length} entries</span>
        {history.length > 0 && (
          <button onClick={userStore.clearHistory} className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium hover:opacity-70" style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)' }}>
            <Trash2 size={12} /> Clear All
          </button>
        )}
      </div>
      {history.length === 0
        ? <EmptyState icon={<Clock size={40} />} message="No watch history" sub="Episodes you watch will appear here" textMuted={textMuted} />
        : <div className="grid gap-2">
            {history.map((h: any, i: number) => (
              <MiniEpisodeRow key={`${h.episode.ID}-${i}`} ep={h.episode} watchedAt={h.watchedAt} completed={h.completed} onPlay={() => onPlayEpisode(h.episode)} textPrimary={textPrimary} textMuted={textMuted} accent={accent} cardBg={cardBg} border={border} th={th} />
            ))}
          </div>
      }
    </div>
  )
}

function FavoritesTab({ userStore, allSeries, onSelectSeries, textPrimary, textMuted, accent, cardBg, border, th }: any) {
  const favorites = userStore.favoritesList
  return (
    <div>
      {favorites.length === 0
        ? <EmptyState icon={<Heart size={40} />} message="No favorites yet" sub="Tap the heart on any series to save it" textMuted={textMuted} />
        : <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {favorites.map((f: any) => {
              const series = allSeries.find((s: SeriesGroup) => s.name === f.seriesName)
              return (
                // ✅ div instead of button to avoid nested button issue
                <div key={f.seriesName} className="group relative cursor-pointer" onClick={() => series && onSelectSeries(series)}>
                  <div className="relative aspect-[2/3] overflow-hidden rounded-xl" style={{ background: cardBg, border: `1px solid ${border}` }}>
                    <img src={f.thumbnail} alt={f.seriesName} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
                      <Play size={24} fill="white" color="white" />
                    </div>
                    {/* ✅ div[role=button] instead of button */}
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={(e) => { e.stopPropagation(); series && userStore.toggleFavorite(series) }}
                      onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); series && userStore.toggleFavorite(series) } }}
                      className="absolute right-2 top-2 rounded-full p-1.5 cursor-pointer"
                      style={{ background: 'rgba(0,0,0,0.6)' }}
                    >
                      <Heart size={14} fill="#ef4444" color="#ef4444" />
                    </div>
                  </div>
                  <h4 className="mt-2 truncate text-xs font-semibold" style={{ color: textPrimary }}>{f.seriesName}</h4>
                  <p className="text-[10px]" style={{ color: textMuted }}>{f.episodeCount} Episodes</p>
                </div>
              )
            })}
          </div>
      }
    </div>
  )
}

function WatchNextTab({ userStore, allSeries, onSelectSeries, textPrimary, textMuted, accent, cardBg, border, th }: any) {
  const list = userStore.store.watchNextList
  return (
    <div>
      {list.length === 0
        ? <EmptyState icon={<BookMarked size={40} />} message="Watch Next list is empty" sub='Tap "Watch Next" on any series to add it' textMuted={textMuted} />
        : <div className="grid gap-3">
            {list.map((name: string, i: number) => {
              const series = allSeries.find((s: SeriesGroup) => s.name === name)
              if (!series) return null
              return (
                // ✅ div instead of button — removes nested button error
                <div
                  key={name}
                  className="group flex items-center gap-4 rounded-xl p-3 cursor-pointer transition-colors hover:bg-white/5"
                  style={{ background: cardBg, border: `1px solid ${border}` }}
                  onClick={() => onSelectSeries(series)}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg font-bold text-sm flex-shrink-0" style={{ background: 'rgba(201,168,76,0.1)', color: accent }}>
                    {i + 1}
                  </div>
                  <img src={series.thumbnail} alt={name} className="h-14 w-10 flex-shrink-0 rounded-lg object-cover" />
                  <div className="flex-1 min-w-0">
                    <h4 className="truncate font-semibold text-sm" style={{ color: textPrimary }}>{name}</h4>
                    <p className="text-[10px]" style={{ color: textMuted }}>{series.episodes.length} Episodes · {series.seasons.length} Season{series.seasons.length !== 1 ? 's' : ''}</p>
                  </div>
                  {/* ✅ div[role=button] instead of nested button */}
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={(e) => { e.stopPropagation(); userStore.toggleWatchNext(name) }}
                    onKeyDown={(e) => { if (e.key === 'Enter') { e.stopPropagation(); userStore.toggleWatchNext(name) } }}
                    className="flex-shrink-0 rounded-lg p-1.5 transition-opacity hover:opacity-70 cursor-pointer"
                    style={{ color: '#ef4444', background: 'rgba(239,68,68,0.1)' }}
                  >
                    <Trash2 size={14} />
                  </div>
                </div>
              )
            })}
          </div>
      }
    </div>
  )
}

function SettingsTab({ userStore, textPrimary, textMuted, accent, cardBg, border, th }: any) {
  const settings = userStore.store.settings
  return (
    <div className="space-y-4">
      <SettingRow title="Theme" description="Choose your preferred appearance" cardBg={cardBg} border={border} textPrimary={textPrimary} textMuted={textMuted}>
        <div className="flex gap-2">
          {(['dark', 'light'] as const).map((t) => (
            <button key={t} onClick={() => userStore.updateSettings({ theme: t })}
              className="flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-bold capitalize transition-all"
              style={{ background: settings.theme === t ? accent : th('#141b2d', '#ede8df'), color: settings.theme === t ? '#050810' : textMuted, border: `1px solid ${settings.theme === t ? accent : border}` }}>
              {t === 'dark' ? <Moon size={14} /> : <Sun size={14} />}{t}
            </button>
          ))}
        </div>
      </SettingRow>

      <SettingRow title="Default Quality" description="Preferred streaming quality" cardBg={cardBg} border={border} textPrimary={textPrimary} textMuted={textMuted}>
        <div className="flex gap-2 flex-wrap">
          {QUALITIES.map((q) => (
            <button key={q} onClick={() => userStore.updateSettings({ defaultQuality: q })}
              className="rounded-xl px-4 py-2 text-sm font-bold transition-all"
              style={{ background: settings.defaultQuality === q ? accent : th('#141b2d', '#ede8df'), color: settings.defaultQuality === q ? '#050810' : textMuted, border: `1px solid ${settings.defaultQuality === q ? accent : border}` }}>
              {q}
            </button>
          ))}
        </div>
      </SettingRow>

      <SettingRow title="Auto-Resume" description="Automatically resume from where you left off" cardBg={cardBg} border={border} textPrimary={textPrimary} textMuted={textMuted}>
        <button onClick={() => userStore.updateSettings({ autoplay: !settings.autoplay })}
          className="relative h-7 w-12 rounded-full transition-colors"
          style={{ background: settings.autoplay ? accent : th('#1e2640', '#d6cdb8') }}>
          <div className="absolute top-1 h-5 w-5 rounded-full transition-all duration-200" style={{ background: 'white', left: settings.autoplay ? '24px' : '4px' }} />
        </button>
      </SettingRow>

      <div className="rounded-2xl p-5" style={{ background: cardBg, border: '1px solid rgba(239,68,68,0.3)' }}>
        <h3 className="mb-4 text-sm font-bold" style={{ color: '#ef4444' }}>Danger Zone</h3>
        <div className="flex flex-wrap gap-3">
          <button onClick={userStore.clearHistory} className="rounded-xl px-4 py-2 text-xs font-medium" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
            Clear Watch History
          </button>
          <button onClick={() => { if (confirm('Reset ALL data? This cannot be undone.')) { localStorage.removeItem('kayi_tv_user_v3'); window.location.reload() } }}
            className="rounded-xl px-4 py-2 text-xs font-medium" style={{ background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)' }}>
            Reset All Data
          </button>
        </div>
      </div>
    </div>
  )
}

function Section({ title, icon, accent, textPrimary, children }: any) {
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <div className="h-4 w-1 rounded-full" style={{ background: accent }} />
        <h3 className="flex items-center gap-2 text-sm font-bold" style={{ color: textPrimary }}>{icon}{title}</h3>
      </div>
      {children}
    </div>
  )
}

function SettingRow({ title, description, cardBg, border, textPrimary, textMuted, children }: any) {
  return (
    <div className="rounded-2xl p-5" style={{ background: cardBg, border: `1px solid ${border}` }}>
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h3 className="text-sm font-bold" style={{ color: textPrimary }}>{title}</h3>
          <p className="text-xs mt-0.5" style={{ color: textMuted }}>{description}</p>
        </div>
        {children}
      </div>
    </div>
  )
}

function MiniEpisodeRow({ ep, progress, timeLeft, watchedAt, completed, onPlay, textPrimary, textMuted, accent, cardBg, border, th }: any) {
  const thumb = getYoutubeThumbnail(ep.Thumbnail) || ep.Thumbnail
  const minutesLeft = timeLeft ? Math.round(timeLeft / 60) : null
  return (
    <button onClick={onPlay} className="group flex w-full items-center gap-3 rounded-xl p-3 text-left transition-colors hover:bg-white/5" style={{ background: cardBg, border: `1px solid ${border}` }}>
      <div className="relative h-12 w-20 flex-shrink-0 overflow-hidden rounded-lg" style={{ background: th('#141b2d', '#ede8df') }}>
        {thumb && <img src={thumb} alt="" className="h-full w-full object-cover" />}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity" style={{ background: 'rgba(0,0,0,0.5)' }}>
          <Play size={16} fill="white" color="white" />
        </div>
        {typeof progress === 'number' && (
          <div className="absolute bottom-0 left-0 right-0 h-0.5" style={{ background: 'rgba(255,255,255,0.2)' }}>
            <div className="h-full" style={{ width: `${progress}%`, background: accent }} />
          </div>
        )}
        {completed && <div className="absolute right-1 top-1"><CheckCircle2 size={12} color="#10b981" fill="#10b981" /></div>}
      </div>
      <div className="min-w-0 flex-1">
        <h4 className="truncate text-xs font-semibold" style={{ color: textPrimary }}>{ep.Title} - Ep {ep['EP No']}</h4>
        <p className="text-[10px]" style={{ color: textMuted }}>
          S{ep.Season} · E{ep['EP No']}
          {minutesLeft !== null && minutesLeft > 0 && <span style={{ color: accent }}> · {minutesLeft}m left</span>}
          {watchedAt && <span> · {timeAgo(watchedAt)}</span>}
        </p>
      </div>
    </button>
  )
}

function EmptyState({ icon, message, sub, textMuted }: any) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-3">
      <div style={{ color: textMuted, opacity: 0.4 }}>{icon}</div>
      <p className="text-base font-medium" style={{ color: textMuted }}>{message}</p>
      <p className="text-sm" style={{ color: textMuted, opacity: 0.6 }}>{sub}</p>
    </div>
  )
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts
  const m = Math.floor(diff / 60000)
  const h = Math.floor(m / 60)
  const d = Math.floor(h / 24)
  if (d > 0) return `${d}d ago`
  if (h > 0) return `${h}h ago`
  if (m > 0) return `${m}m ago`
  return 'just now'
}
