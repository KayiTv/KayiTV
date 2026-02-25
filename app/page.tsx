'use client'

import { useState, useCallback, useEffect, useMemo } from 'react'
import useSWR from 'swr'
import { fetchEpisodes, groupBySeries, SERIES_INFO } from '@/lib/api'
import type { Episode, SeriesGroup, SeriesInfo } from '@/lib/types'
import { Navbar } from '@/components/kayi/navbar'
import { HeroSection } from '@/components/kayi/hero-section'
import { SeriesGrid } from '@/components/kayi/series-grid'
import { SeriesDetail } from '@/components/kayi/series-detail'
import { PlayerModal } from '@/components/kayi/player-modal'
import { ContinueWatching } from '@/components/kayi/continue-watching'
import { TrendingRow } from '@/components/kayi/trending-row'
import { LoadingScreen } from '@/components/kayi/loading-screen'
import { Footer } from '@/components/kayi/footer'
import { ProfilePage } from '@/components/kayi/profile-page'
import { AuthModal } from '@/components/kayi/auth-modal'
import { useUserStore } from '@/hooks/use-user-store'
import { useAuth, AuthProvider } from '@/hooks/use-auth'
import { AdminPanel } from '@/components/kayi/admin-panel'

const fetcher = () => fetchEpisodes()

function AppContent() {
  const { data: episodes, error, isLoading } = useSWR('episodes', fetcher, {
    revalidateOnFocus: false,
    dedupingInterval: 300000,
  })

  const userStore = useUserStore()
  const auth = useAuth()
  const { store } = userStore
  const isDark = store.settings.theme === 'dark'

  useEffect(() => {
    if (!userStore.hydrated) return
    const root = document.documentElement
    if (isDark) { root.classList.remove('light'); root.classList.add('dark') }
    else { root.classList.remove('dark'); root.classList.add('light') }
  }, [isDark, userStore.hydrated])

  const [search, setSearch] = useState('')
  const [selectedSeries, setSelectedSeries] = useState<SeriesGroup | null>(null)
  const [playingEpisode, setPlayingEpisode] = useState<Episode | null>(null)
  const [activeCategory, setActiveCategory] = useState<string>('All')
  const [showProfile, setShowProfile] = useState(false)
  const [showAuth, setShowAuth] = useState(false)
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [showAdmin, setShowAdmin] = useState(false)

  const openAuth = useCallback((mode: 'login' | 'register' = 'login') => {
    setAuthMode(mode)
    setShowAuth(true)
  }, [])

  // Go home — clears everything
  const goHome = useCallback(() => {
    setSelectedSeries(null)
    setShowProfile(false)
    setSearch('')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const seriesInfoMap = useMemo(() => {
    const map = new Map<string, SeriesInfo>()
    SERIES_INFO.forEach((s) => map.set(s.Title, s))
    return map
  }, [])

  const seriesGroups = useMemo(() =>
    episodes ? groupBySeries(episodes, seriesInfoMap) : [],
    [episodes, seriesInfoMap]
  )

  const categories = useMemo(() =>
    ['All', ...new Set(seriesGroups.map((s) => s.type))],
    [seriesGroups]
  )

  const filteredGroups = useMemo(() => {
    if (!search) return seriesGroups.filter((g) => activeCategory === 'All' || g.type === activeCategory)
    const q = search.toLowerCase()
    return seriesGroups.filter((group) => {
      const matchSeries = group.name.toLowerCase().includes(q)
      const matchEpisode = group.episodes.some((ep) => ep.Title.toLowerCase().includes(q))
      const matchCategory = activeCategory === 'All' || group.type === activeCategory
      return (matchSeries || matchEpisode) && matchCategory
    })
  }, [seriesGroups, search, activeCategory])

  const trendingGroups = useMemo(() => {
    const withTrending = seriesGroups.filter((g) =>
      g.episodes.some((ep) => (ep as any).Trending === 'Yes' || (ep as any).Trending === 'TRUE')
    )
    return (withTrending.length >= 3 ? withTrending : seriesGroups).slice(0, 8)
  }, [seriesGroups])

  const handleSelectSeries = useCallback((series: SeriesGroup) => {
    setSelectedSeries(series)
    setShowProfile(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const handlePlayEpisode = useCallback((episode: Episode, seriesName?: string) => {
    setPlayingEpisode(episode)
    userStore.addToHistory(seriesName || episode.Category || '', episode)
  }, [userStore])

  const handleClosePlayer = useCallback(() => setPlayingEpisode(null), [])

  const handleProgressUpdate = useCallback((currentTime: number, duration: number) => {
    if (playingEpisode) userStore.saveProgress(playingEpisode, currentTime, duration)
  }, [playingEpisode, userStore])

  const themeToggle = useCallback(() => {
    userStore.updateSettings({ theme: isDark ? 'light' : 'dark' })
  }, [isDark, userStore])

  // Footer navigation handler
  const handleFooterNav = useCallback((section: 'home' | 'series' | 'profile') => {
    if (section === 'home') goHome()
    else if (section === 'series') { setSelectedSeries(null); setShowProfile(false); window.scrollTo({ top: 800, behavior: 'smooth' }) }
    else if (section === 'profile') { setShowProfile(true); setSelectedSeries(null); window.scrollTo({ top: 0 }) }
  }, [goHome])

  if (isLoading || !userStore.hydrated) return <LoadingScreen />

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center" style={{ background: isDark ? '#050810' : '#f4f1eb' }}>
        <div className="text-center">
          <h2 className="mb-4 text-2xl font-bold" style={{ color: isDark ? '#c9a84c' : '#b8860b', fontFamily: 'var(--font-cinzel)' }}>Connection Error</h2>
          <p className="mb-6 text-sm" style={{ color: isDark ? '#7a8299' : '#6b5a3a' }}>Failed to load content.</p>
          <button onClick={() => window.location.reload()} className="rounded-xl px-6 py-3 font-bold" style={{ background: isDark ? '#c9a84c' : '#b8860b', color: '#050810' }}>Retry</button>
        </div>
      </div>
    )
  }

  const bg = isDark ? '#050810' : '#f4f1eb'

  return (
    <div className="min-h-screen" style={{ background: bg }}>
      <Navbar
        search={search}
        onSearchChange={setSearch}
        onLogoClick={goHome}
        onProfileClick={() => { setShowProfile(true); setSelectedSeries(null); window.scrollTo({ top: 0 }) }}
        onAdminClick={() => setShowAdmin(true)}
        theme={store.settings.theme}
        onThemeToggle={themeToggle}
        user={auth.user}
        onLoginClick={() => openAuth('login')}
        onLogout={auth.logout}
      />

      {showProfile ? (
        <ProfilePage
          userStore={userStore}
          allSeries={seriesGroups}
          onBack={() => setShowProfile(false)}
          onPlayEpisode={(ep) => handlePlayEpisode(ep)}
          onSelectSeries={handleSelectSeries}
        />
      ) : selectedSeries ? (
        <SeriesDetail
          series={selectedSeries}
          onBack={() => setSelectedSeries(null)}
          onPlay={(ep) => handlePlayEpisode(ep, selectedSeries.name)}
          userStore={userStore}
          user={auth.user}
          onLoginRequired={() => openAuth('login')}
        />
      ) : (
        <>
          <HeroSection seriesGroups={seriesGroups} onSelectSeries={handleSelectSeries} />
          {!search && <TrendingRow groups={trendingGroups} onSelectSeries={handleSelectSeries} isDark={isDark} />}
          {!search && userStore.continueWatching.length > 0 && (
            <ContinueWatching
              items={userStore.continueWatching}
              onPlay={(ep) => handlePlayEpisode(ep)}
              onRemove={userStore.removeProgress}
              isDark={isDark}
            />
          )}
          <SeriesGrid
            groups={filteredGroups}
            categories={categories}
            activeCategory={activeCategory}
            onCategoryChange={setActiveCategory}
            onSelectSeries={handleSelectSeries}
            userStore={userStore}
          />
        </>
      )}

      <Footer isDark={isDark} onNavigate={handleFooterNav} />

      {playingEpisode && (
        <PlayerModal
          episode={playingEpisode}
          onClose={handleClosePlayer}
          savedProgress={userStore.getProgress(playingEpisode.ID)}
          onProgressUpdate={handleProgressUpdate}
          defaultQuality={store.settings.defaultQuality}
          seriesName={playingEpisode.Category}
        />
      )}

      {showAuth && (
        <AuthModal
          onClose={() => setShowAuth(false)}
          isDark={isDark}
          initialMode={authMode}
        />
      )}

      {showAdmin && (
        <AdminPanel onClose={() => setShowAdmin(false)} isDark={isDark} />
      )}
    </div>
  )
}

export default function Home() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
