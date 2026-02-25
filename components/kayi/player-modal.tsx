'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import Hls from 'hls.js'
import {
  X, Settings, Server, Maximize, Minimize,
  Volume2, VolumeX, Play, Pause, SkipForward, SkipBack,
  ChevronLeft, ChevronRight,
} from 'lucide-react'
import type { Episode, QualityOption } from '@/lib/types'
import { buildQualityUrl } from '@/lib/api'
import { QUALITY_OPTIONS as QUALITIES } from '@/lib/types'
import type { WatchProgress } from '@/hooks/use-user-store'

interface PlayerModalProps {
  episode: Episode
  defaultQuality?: string
  seriesName?: string
  onClose: () => void
  savedProgress?: WatchProgress | null
  onProgressUpdate?: (currentTime: number, duration: number) => void
}

const SPEED_OPTIONS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2]

export function PlayerModal({
  episode, onClose, savedProgress, onProgressUpdate, defaultQuality, seriesName,
}: PlayerModalProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const hlsRef = useRef<Hls | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const progressSaveRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const controlsTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const initCalledRef = useRef(false)
  const prevQualityRef = useRef(defaultQuality || '1080p')
  const prevBackupRef = useRef(false)
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const holdActiveRef = useRef(false)
  const sliderStartXRef = useRef(0)
  const seekFeedbackTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const lastTapRef = useRef<{ side: 'left' | 'right'; time: number } | null>(null)

  const [quality, setQuality] = useState<QualityOption>((defaultQuality as QualityOption) || '1080p')
  const [useBackup, setUseBackup] = useState(false)
  const [showSettings, setShowSettings] = useState(false)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [buffered, setBuffered] = useState(0)
  const [volume, setVolume] = useState(1)
  const [showVolume, setShowVolume] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showControls, setShowControls] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState(1)
  const [seekSeconds, setSeekSeconds] = useState(5)
  const [showSpeedSlider, setShowSpeedSlider] = useState(false)
  const [tempSpeed, setTempSpeed] = useState(1)
  const [seekFeedback, setSeekFeedback] = useState<{ side: 'left' | 'right'; count: number } | null>(null)
  const [resumePrompt, setResumePrompt] = useState(
    !!(savedProgress && savedProgress.currentTime && savedProgress.currentTime > 5)
  )

  const currentUrl = useBackup && episode['Backup Link'] ? episode['Backup Link'] : episode.URL
  const hlsUrl = buildQualityUrl(currentUrl, quality)
  const isHls = hlsUrl?.includes('.m3u8')

  const initPlayer = useCallback((startTime?: number) => {
    const video = videoRef.current
    if (!video || !hlsUrl) return
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null }
    setError(null)
    setLoading(true)

    const onReady = () => {
      setLoading(false)
      if (startTime !== undefined && startTime > 0) {
        video.currentTime = startTime
      }
      video.playbackRate = playbackSpeed
      video.play().catch(() => {})
    }

    if (isHls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, startLevel: -1, maxBufferLength: 30 })
      hls.loadSource(hlsUrl)
      hls.attachMedia(video)
      hls.on(Hls.Events.MANIFEST_PARSED, onReady)
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (data.fatal) {
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) { setError('Network error – retrying…'); hls.startLoad() }
          else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) { setError('Media error – recovering…'); hls.recoverMediaError() }
          else { setError(`Playback failed for ${quality}. Try another quality.`); hls.destroy() }
        }
      })
      hlsRef.current = hls
    } else if (video.canPlayType('application/vnd.apple.mpegurl') || !isHls) {
      video.src = hlsUrl
      video.addEventListener('loadedmetadata', onReady, { once: true })
    }
  }, [hlsUrl, isHls, playbackSpeed, quality])

  // Initial load
  useEffect(() => {
    if (!resumePrompt && !initCalledRef.current) {
      initCalledRef.current = true
      initPlayer(0)
    }
    return () => {
      hlsRef.current?.destroy()
      if (progressSaveRef.current) clearInterval(progressSaveRef.current)
    }
  }, []) // eslint-disable-line

  // Quality/backup change reinit
  useEffect(() => {
    if (!initCalledRef.current) return
    if (prevQualityRef.current === quality && prevBackupRef.current === useBackup) return
    prevQualityRef.current = quality
    prevBackupRef.current = useBackup
    const savedTime = videoRef.current?.currentTime || 0
    initPlayer(savedTime)
  }, [quality, useBackup]) // eslint-disable-line

  // Save progress
  useEffect(() => {
    if (progressSaveRef.current) clearInterval(progressSaveRef.current)
    progressSaveRef.current = setInterval(() => {
      const video = videoRef.current
      if (video && video.duration > 10 && onProgressUpdate) {
        onProgressUpdate(video.currentTime, video.duration)
      }
    }, 5000)
    return () => { if (progressSaveRef.current) clearInterval(progressSaveRef.current) }
  }, [onProgressUpdate])

  // Video events
  useEffect(() => {
    const video = videoRef.current
    if (!video) return
    const handlers = {
      timeupdate: () => {
        setCurrentTime(video.currentTime)
        setDuration(video.duration || 0)
        if (video.buffered.length > 0) setBuffered(video.buffered.end(video.buffered.length - 1))
      },
      play: () => setIsPlaying(true),
      pause: () => setIsPlaying(false),
      waiting: () => setLoading(true),
      canplay: () => setLoading(false),
      volumechange: () => { setIsMuted(video.muted); setVolume(video.volume) },
      ratechange: () => setPlaybackSpeed(video.playbackRate),
    }
    Object.entries(handlers).forEach(([event, handler]) => video.addEventListener(event, handler))
    return () => Object.entries(handlers).forEach(([event, handler]) => video.removeEventListener(event, handler))
  }, [])

  // Fullscreen
  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFs)
    return () => document.removeEventListener('fullscreenchange', onFs)
  }, [])

  const resetControlsTimer = useCallback(() => {
    setShowControls(true)
    if (controlsTimeout.current) clearTimeout(controlsTimeout.current)
    controlsTimeout.current = setTimeout(() => setShowControls(false), 3500)
  }, [])

  // Keyboard
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement).tagName === 'INPUT') return
      const video = videoRef.current
      if (!video) return
      switch (e.key) {
        case ' ': case 'k': e.preventDefault(); isPlaying ? video.pause() : video.play(); break
        case 'f': toggleFullscreen(); break
        case 'Escape': if (isFullscreen) toggleFullscreen(); else onClose(); break
        case 'ArrowLeft': e.preventDefault(); video.currentTime = Math.max(0, video.currentTime - seekSeconds); break
        case 'ArrowRight': e.preventDefault(); video.currentTime = Math.min(duration, video.currentTime + seekSeconds); break
        case 'm': video.muted = !video.muted; break
        case 'ArrowUp': e.preventDefault(); video.volume = Math.min(1, video.volume + 0.1); break
        case 'ArrowDown': e.preventDefault(); video.volume = Math.max(0, video.volume - 0.1); break
        case '>': changeSpeed(Math.min(2, playbackSpeed + 0.25)); break
        case '<': changeSpeed(Math.max(0.25, playbackSpeed - 0.25)); break
      }
      resetControlsTimer()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [isPlaying, duration, onClose, resetControlsTimer, isFullscreen, seekSeconds, playbackSpeed])

  const togglePlay = () => { const v = videoRef.current; if (v) isPlaying ? v.pause() : v.play() }
  const toggleMute = () => { const v = videoRef.current; if (v) v.muted = !v.muted }
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) containerRef.current?.requestFullscreen?.()
    else document.exitFullscreen?.()
  }
  const seek = (e: React.MouseEvent<HTMLDivElement>) => {
    const v = videoRef.current
    if (!v || !duration) return
    const rect = e.currentTarget.getBoundingClientRect()
    v.currentTime = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * duration
  }
  const changeVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current; if (!v) return
    const val = parseFloat(e.target.value); v.volume = val; v.muted = val === 0
  }
  const changeSpeed = (speed: number) => {
    const v = videoRef.current
    if (v) v.playbackRate = speed
    setPlaybackSpeed(speed)
    setTempSpeed(speed)
  }

  const handleResume = () => {
    setResumePrompt(false)
    initCalledRef.current = true
    initPlayer(savedProgress!.currentTime)
  }
  const handleStartOver = () => {
    setResumePrompt(false)
    initCalledRef.current = true
    initPlayer(0)
  }

  // Double tap seek
  const triggerSeekFeedback = useCallback((side: 'left' | 'right') => {
    const video = videoRef.current
    if (!video) return
    if (side === 'right') video.currentTime = Math.min(video.duration, video.currentTime + seekSeconds)
    else video.currentTime = Math.max(0, video.currentTime - seekSeconds)
    setSeekFeedback((prev) => ({ side, count: prev?.side === side ? prev.count + 1 : 1 }))
    if (seekFeedbackTimer.current) clearTimeout(seekFeedbackTimer.current)
    seekFeedbackTimer.current = setTimeout(() => setSeekFeedback(null), 900)
    resetControlsTimer()
  }, [seekSeconds, resetControlsTimer])

  const handleVideoAreaClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (showSpeedSlider) return
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    const relX = e.clientX - rect.left
    const side: 'left' | 'right' = relX < rect.width / 2 ? 'left' : 'right'
    const now = Date.now()
    const last = lastTapRef.current

    if (last && last.side === side && now - last.time < 350) {
      triggerSeekFeedback(side)
      lastTapRef.current = null
    } else {
      lastTapRef.current = { side, time: now }
      setTimeout(() => {
        if (lastTapRef.current?.time === now) {
          togglePlay()
          resetControlsTimer()
          lastTapRef.current = null
        }
      }, 350)
    }
  }

  // Hold speed slider
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()
    const relX = e.touches[0].clientX - rect.left
    if (relX < rect.width * 0.3 || relX > rect.width * 0.7) return
    holdTimerRef.current = setTimeout(() => {
      holdActiveRef.current = true
      sliderStartXRef.current = e.touches[0].clientX
      setTempSpeed(playbackSpeed)
      setShowSpeedSlider(true)
    }, 400)
  }
  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!holdActiveRef.current || !showSpeedSlider) return
    const dx = e.touches[0].clientX - sliderStartXRef.current
    const steps = Math.round(dx / 40)
    const currentIdx = SPEED_OPTIONS.indexOf(playbackSpeed)
    const newIdx = Math.max(0, Math.min(SPEED_OPTIONS.length - 1, currentIdx + steps))
    setTempSpeed(SPEED_OPTIONS[newIdx])
  }
  const handleTouchEnd = () => {
    if (holdTimerRef.current) clearTimeout(holdTimerRef.current)
    if (holdActiveRef.current && showSpeedSlider) changeSpeed(tempSpeed)
    holdActiveRef.current = false
    setShowSpeedSlider(false)
  }

  const formatTime = (s: number) => {
    if (!s || isNaN(s)) return '0:00'
    const h = Math.floor(s / 3600)
    const m = Math.floor((s % 3600) / 60)
    const sec = Math.floor(s % 60)
    if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${sec.toString().padStart(2, '0')}`
    return `${m}:${sec.toString().padStart(2, '0')}`
  }

  const progress = duration ? (currentTime / duration) * 100 : 0
  const bufferProgress = duration ? (buffered / duration) * 100 : 0

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.95)', backdropFilter: 'blur(8px)' }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="w-full max-w-5xl">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold" style={{ color: '#e8eaf0', fontFamily: 'var(--font-cinzel)' }}>
              {episode.Title}
            </h3>
            <p className="text-xs" style={{ color: '#7a8299' }}>
              {seriesName && `${seriesName} · `}S{episode.Season} · E{episode['EP No']}
              {playbackSpeed !== 1 && <span style={{ color: '#c9a84c' }}> · {playbackSpeed}x</span>}
            </p>
          </div>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-white/10" aria-label="Close">
            <X size={24} style={{ color: '#e8eaf0' }} />
          </button>
        </div>

        {/* Video */}
        <div
          ref={containerRef}
          className="relative aspect-video overflow-hidden rounded-2xl select-none"
          style={{ background: '#000', border: '1px solid rgba(201,168,76,0.2)', touchAction: 'none' }}
          onMouseMove={resetControlsTimer}
          onMouseLeave={() => isPlaying && setShowControls(false)}
          onClick={handleVideoAreaClick}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          <video ref={videoRef} className="h-full w-full" playsInline crossOrigin="anonymous" />

          {/* Resume Prompt */}
          {resumePrompt && savedProgress && (
            <div
              className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-5"
              style={{ background: 'rgba(5,8,16,0.96)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="rounded-full p-5" style={{ background: 'rgba(201,168,76,0.15)', border: '1px solid rgba(201,168,76,0.3)' }}>
                <Play size={36} style={{ color: '#c9a84c' }} fill="#c9a84c" />
              </div>
              <div className="text-center">
                <p className="text-sm" style={{ color: '#7a8299' }}>Continue watching from</p>
                <p className="text-3xl font-black mt-1" style={{ color: '#e8eaf0', fontFamily: 'var(--font-cinzel)' }}>
                  {formatTime(savedProgress.currentTime)}
                </p>
                <p className="mt-1 text-xs" style={{ color: '#4a5268' }}>{savedProgress.progress}% completed</p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleResume}
                  className="rounded-xl px-8 py-3 text-sm font-bold transition-all hover:scale-105"
                  style={{ background: '#c9a84c', color: '#050810' }}
                >
                  ▶ Resume
                </button>
                <button
                  onClick={handleStartOver}
                  className="rounded-xl px-6 py-3 text-sm font-semibold hover:bg-white/10"
                  style={{ background: 'rgba(255,255,255,0.08)', color: '#e8eaf0', border: '1px solid rgba(255,255,255,0.12)' }}
                >
                  Start Over
                </button>
              </div>
            </div>
          )}

          {/* Loading */}
          {loading && !resumePrompt && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none" style={{ background: 'rgba(0,0,0,0.4)' }}>
              <div className="h-12 w-12 animate-spin rounded-full" style={{ border: '3px solid rgba(201,168,76,0.3)', borderTopColor: '#c9a84c' }} />
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4" style={{ background: 'rgba(0,0,0,0.85)' }}>
              <p className="text-sm font-medium px-4 text-center" style={{ color: '#ef4444' }}>{error}</p>
              <div className="flex flex-wrap justify-center gap-2">
                {QUALITIES.filter((q) => q !== quality).map((q) => (
                  <button key={q} onClick={() => { setQuality(q); setError(null) }} className="rounded-lg px-4 py-2 text-xs font-bold" style={{ background: '#c9a84c', color: '#050810' }}>
                    Try {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Seek Feedback */}
          {seekFeedback && (
            <div
              className="absolute top-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center gap-1"
              style={{ [seekFeedback.side === 'left' ? 'left' : 'right']: '8%' }}
            >
              <div className="flex items-center" style={{ color: 'white' }}>
                {seekFeedback.side === 'left'
                  ? <><ChevronLeft size={32} /><ChevronLeft size={32} /></>
                  : <><ChevronRight size={32} /><ChevronRight size={32} /></>
                }
              </div>
              <p className="text-sm font-bold text-white">{seekFeedback.count * seekSeconds}s</p>
            </div>
          )}

          {/* Speed Slider */}
          {showSpeedSlider && (
            <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-30">
              <div className="rounded-2xl px-5 py-4" style={{ background: 'rgba(0,0,0,0.88)', border: '1px solid rgba(201,168,76,0.3)' }}>
                <p className="mb-3 text-center text-[10px] font-bold uppercase tracking-widest" style={{ color: '#7a8299' }}>Playback Speed</p>
                <div className="flex items-center gap-1.5">
                  {SPEED_OPTIONS.map((s) => (
                    <div
                      key={s}
                      className="rounded-lg px-2 py-1.5 text-xs font-bold transition-all"
                      style={{
                        background: tempSpeed === s ? '#c9a84c' : 'rgba(255,255,255,0.08)',
                        color: tempSpeed === s ? '#050810' : 'rgba(255,255,255,0.5)',
                        transform: tempSpeed === s ? 'scale(1.2)' : 'scale(1)',
                      }}
                    >
                      {s}x
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-center text-[10px]" style={{ color: '#4a5268' }}>Slide ← → · Release to apply</p>
              </div>
            </div>
          )}

          {/* Controls */}
          <div
            className="absolute bottom-0 left-0 right-0 transition-opacity duration-300"
            style={{
              opacity: showControls && !resumePrompt ? 1 : 0,
              pointerEvents: showControls && !resumePrompt ? 'auto' : 'none',
              background: 'linear-gradient(transparent, rgba(0,0,0,0.92))',
              padding: '3rem 1rem 1rem',
            }}
          >
            {/* Seek bar */}
            <div
              className="group relative mb-3 h-1 w-full cursor-pointer rounded-full transition-all hover:h-2"
              style={{ background: 'rgba(255,255,255,0.15)' }}
              onClick={(e) => { e.stopPropagation(); seek(e) }}
            >
              <div className="absolute top-0 h-full rounded-full" style={{ width: `${bufferProgress}%`, background: 'rgba(255,255,255,0.25)' }} />
              <div className="relative h-full rounded-full" style={{ width: `${progress}%`, background: '#c9a84c' }}>
                <div className="absolute -right-1.5 -top-1 h-3 w-3 rounded-full opacity-0 group-hover:opacity-100" style={{ background: '#c9a84c', boxShadow: '0 0 6px rgba(201,168,76,0.8)' }} />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button onClick={(e) => { e.stopPropagation(); if (videoRef.current) videoRef.current.currentTime -= seekSeconds }} className="p-1 hover:opacity-70">
                  <SkipBack size={18} style={{ color: '#e8eaf0' }} />
                </button>
                <button onClick={(e) => { e.stopPropagation(); togglePlay() }} className="p-1.5 hover:opacity-70">
                  {isPlaying ? <Pause size={22} fill="#e8eaf0" style={{ color: '#e8eaf0' }} /> : <Play size={22} fill="#e8eaf0" style={{ color: '#e8eaf0' }} />}
                </button>
                <button onClick={(e) => { e.stopPropagation(); if (videoRef.current) videoRef.current.currentTime += seekSeconds }} className="p-1 hover:opacity-70">
                  <SkipForward size={18} style={{ color: '#e8eaf0' }} />
                </button>
                <div className="relative flex items-center gap-2" onMouseEnter={() => setShowVolume(true)} onMouseLeave={() => setShowVolume(false)} onClick={(e) => e.stopPropagation()}>
                  <button onClick={toggleMute} className="p-1 hover:opacity-70">
                    {isMuted || volume === 0 ? <VolumeX size={18} style={{ color: '#e8eaf0' }} /> : <Volume2 size={18} style={{ color: '#e8eaf0' }} />}
                  </button>
                  {showVolume && (
                    <input type="range" min="0" max="1" step="0.05" value={isMuted ? 0 : volume} onChange={changeVolume} className="w-16 cursor-pointer accent-yellow-500" />
                  )}
                </div>
                <span className="text-[11px] tabular-nums hidden sm:block" style={{ color: '#7a8299' }}>
                  {formatTime(currentTime)} / {formatTime(duration)}
                </span>
              </div>

              <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                <button
                  onClick={() => changeSpeed(playbackSpeed === 1 ? 1.5 : 1)}
                  className="rounded-lg px-2 py-1 text-[11px] font-bold"
                  style={{ background: playbackSpeed !== 1 ? 'rgba(201,168,76,0.25)' : 'rgba(255,255,255,0.08)', color: playbackSpeed !== 1 ? '#c9a84c' : '#7a8299' }}
                >
                  {playbackSpeed}x
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-bold"
                    style={{ background: 'rgba(201,168,76,0.15)', color: '#c9a84c', border: '1px solid rgba(201,168,76,0.3)' }}
                  >
                    <Settings size={12} />{quality}
                  </button>

                  {showSettings && (
                    <div className="absolute bottom-full right-0 mb-2 w-44 overflow-hidden rounded-xl overflow-y-auto" style={{ background: '#0c1121', border: '1px solid #1e2640', maxHeight: '60vh' }}>
                      <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#7a8299', borderBottom: '1px solid #1e2640' }}>Quality</div>
                      {QUALITIES.map((q) => (
                        <button key={q} onClick={() => { setQuality(q); setShowSettings(false) }} className="flex w-full items-center justify-between px-3 py-2 text-xs hover:bg-white/5" style={{ color: quality === q ? '#c9a84c' : '#e8eaf0' }}>
                          {q}{quality === q && <div className="h-1.5 w-1.5 rounded-full" style={{ background: '#c9a84c' }} />}
                        </button>
                      ))}
                      <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#7a8299', borderTop: '1px solid #1e2640' }}>Speed</div>
                      {SPEED_OPTIONS.map((s) => (
                        <button key={s} onClick={() => { changeSpeed(s); setShowSettings(false) }} className="flex w-full items-center justify-between px-3 py-2 text-xs hover:bg-white/5" style={{ color: playbackSpeed === s ? '#c9a84c' : '#e8eaf0' }}>
                          {s === 1 ? 'Normal' : `${s}x`}{playbackSpeed === s && <div className="h-1.5 w-1.5 rounded-full" style={{ background: '#c9a84c' }} />}
                        </button>
                      ))}
                      <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#7a8299', borderTop: '1px solid #1e2640' }}>Seek Amount</div>
                      {[5, 10, 15, 30].map((s) => (
                        <button key={s} onClick={() => { setSeekSeconds(s); setShowSettings(false) }} className="flex w-full items-center justify-between px-3 py-2 text-xs hover:bg-white/5" style={{ color: seekSeconds === s ? '#c9a84c' : '#e8eaf0' }}>
                          {s}s{seekSeconds === s && <div className="h-1.5 w-1.5 rounded-full" style={{ background: '#c9a84c' }} />}
                        </button>
                      ))}
                      {episode['Backup Link'] && (
                        <>
                          <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-wider" style={{ color: '#7a8299', borderTop: '1px solid #1e2640' }}>Server</div>
                          <button onClick={() => { setUseBackup(!useBackup); setShowSettings(false) }} className="flex w-full items-center gap-2 px-3 py-2 text-xs hover:bg-white/5" style={{ color: '#e8eaf0' }}>
                            <Server size={12} />{useBackup ? 'Main Server' : 'Backup Server'}
                          </button>
                        </>
                      )}
                    </div>
                  )}
                </div>

                <button onClick={toggleFullscreen} className="rounded-lg p-1.5 hover:bg-white/10">
                  {isFullscreen ? <Minimize size={16} style={{ color: '#e8eaf0' }} /> : <Maximize size={16} style={{ color: '#e8eaf0' }} />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop hints */}
        <div className="mt-3 hidden items-center justify-center gap-5 md:flex">
          {[['Space', 'Play/Pause'], ['← →', `Seek ${seekSeconds}s`], ['> <', 'Speed'], ['F', 'Fullscreen'], ['M', 'Mute']].map(([k, a]) => (
            <span key={k} className="flex items-center gap-1.5 text-[10px]" style={{ color: '#4a5268' }}>
              <kbd className="rounded px-1.5 py-0.5 font-mono text-[9px]" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', color: '#7a8299' }}>{k}</kbd>
              {a}
            </span>
          ))}
        </div>

        {/* Mobile hints */}
        <div className="mt-2 flex justify-center gap-4 md:hidden">
          {['👆👆 Tap sides to seek', '✋ Hold center for speed', `⏱ ${seekSeconds}s per tap`].map((h) => (
            <span key={h} className="text-[10px]" style={{ color: '#4a5268' }}>{h}</span>
          ))}
        </div>
      </div>
    </div>
  )
}
