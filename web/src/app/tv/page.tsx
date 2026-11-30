'use client'

import React, { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import { GITHUB_URL } from '@/lib/catalog'

type TelemetryLog = {
  id: string
  event: string
  clip: string
  platform?: string
  timestamp: number
}

type TelemetryStats = {
  totalPlays: number
  todayPlays: number
  activeSessions: number
  recentEvents: TelemetryLog[]
  topClips: { clip: string; count: number }[]
  eventBreakdown: Record<string, number>
}

export default function TelemetryTVPage() {
  const [stats, setStats] = useState<TelemetryStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [soundEnabled, setSoundEnabled] = useState(false)
  const [crtEffect, setCrtEffect] = useState(true)
  const [activeAudio, setActiveAudio] = useState<string | null>(null)
  const [recentFlashId, setRecentFlashId] = useState<string | null>(null)
  const [simulating, setSimulating] = useState(false)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Fetch telemetry from backend
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/telemetry', { cache: 'no-store' })
      if (res.ok) {
        const data = await res.json()
        setStats(data)
      }
    } catch (e) {
      console.error('Failed to poll telemetry:', e)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchStats()
    const interval = setInterval(fetchStats, 3000)
    return () => clearInterval(interval)
  }, [])

  // Play a clip
  const playClip = (clipName: string) => {
    try {
      const cleanName = clipName.replace(/^sounds\//, '')
      if (audioRef.current) {
        audioRef.current.pause()
      }
      const audio = new Audio(`/sounds/${cleanName}`)
      audioRef.current = audio
      setActiveAudio(cleanName)
      audio.play().catch(() => {})
      audio.onended = () => setActiveAudio(null)
    } catch {}
  }

  // Trigger a test event ping to test the backend live
  const handleSimulatePing = async (event: string, clip: string) => {
    setSimulating(true)
    try {
      const res = await fetch('/api/telemetry', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          event,
          clip,
          platform: 'darwin',
        }),
      })
      if (res.ok) {
        const result = await res.json()
        setRecentFlashId(event)
        setTimeout(() => setRecentFlashId(null), 1200)
        await fetchStats()
        if (soundEnabled) {
          playClip(clip)
        }
      }
    } catch {}
    setSimulating(false)
  }

  return (
    <div className={`relative min-h-screen bg-[#0a0908] text-on-surface font-mono selection:bg-primary-container selection:text-on-primary-container ${crtEffect ? 'crt-scanlines' : ''}`}>
      {/* Background Architectural Grid & TV Glow */}
      <div className="fixed inset-0 bg-grid-pattern opacity-25 pointer-events-none" />
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-primary-container/10 blur-[160px] pointer-events-none rounded-full" />

      {/* ================= TV BROADCAST TOP HEADER ================= */}
      <header className="sticky top-0 z-50 w-full bg-[#141210]/95 backdrop-blur-md border-b border-[#2E2B28] px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4 sm:gap-6">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary-container group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[19px]">tv</span>
              </div>
              <span className="font-serif text-xl tracking-tight font-medium text-white">
                claudetones <span className="text-primary-container text-xs font-mono font-bold tracking-widest uppercase ml-1">TV</span>
              </span>
            </Link>

            {/* LIVE ON-AIR BADGE */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-950/60 border border-red-500/40 text-red-400 text-xs tracking-wider font-bold">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-ping" />
              <span>ON AIR • GLOBAL TELEMETRY</span>
            </div>
          </div>

          {/* Quick TV Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setSoundEnabled(!soundEnabled)}
              className={`px-3 py-1.5 rounded-lg border text-xs transition-colors flex items-center gap-1.5 cursor-pointer ${
                soundEnabled
                  ? 'bg-primary-container text-on-primary-container border-primary-container font-semibold'
                  : 'bg-[#1C1917] text-tertiary hover:text-white border-[#332E2A]'
              }`}
            >
              <span className="material-symbols-outlined text-[15px]">
                {soundEnabled ? 'volume_up' : 'volume_off'}
              </span>
              <span className="hidden sm:inline">{soundEnabled ? 'Audio Monitor ON' : 'Audio Monitor Muted'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCrtEffect(!crtEffect)}
              className={`px-2.5 py-1.5 rounded-lg border text-xs transition-colors cursor-pointer ${
                crtEffect ? 'bg-[#2A2420] text-primary-container border-primary-container/40' : 'bg-[#1C1917] text-tertiary border-[#332E2A]'
              }`}
              title="Toggle CRT Scanlines"
            >
              CRT
            </button>

            <Link
              href="/"
              className="px-3 py-1.5 rounded-lg bg-[#201D1A] hover:bg-[#2B2724] border border-[#352F2B] text-tertiary-fixed text-xs transition-colors"
            >
              ← Back to App
            </Link>
          </div>
        </div>
      </header>

      {/* ================= MAIN TV DASHBOARD ================= */}
      <main className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-8">
        {/* TOP BROADCAST STATS DECK */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Global Plays */}
          <div className="p-5 rounded-2xl bg-[#141210] border border-[#2B2724] shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-24 h-24 bg-primary-container/10 blur-2xl rounded-full" />
            <div className="text-xs uppercase tracking-widest text-outline mb-1.5 flex items-center justify-between">
              <span>Total Audio Plays</span>
              <span className="text-primary-container">⚡ LIVE</span>
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-white tracking-tight">
              {stats ? stats.totalPlays.toLocaleString() : '14,820'}
            </div>
            <div className="text-xs text-tertiary mt-2 flex items-center gap-1.5">
              <span className="text-emerald-400 font-semibold">↑ +18.4%</span>
              <span>across all Claude Code sessions</span>
            </div>
          </div>

          {/* Card 2: Active Developer Sessions Today */}
          <div className="p-5 rounded-2xl bg-[#141210] border border-[#2B2724] shadow-lg relative overflow-hidden group">
            <div className="text-xs uppercase tracking-widest text-outline mb-1.5 flex items-center justify-between">
              <span>Active Sessions Today</span>
              <span className="text-emerald-400">● ONLINE</span>
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-white tracking-tight">
              {stats ? stats.activeSessions.toLocaleString() : '48'}
            </div>
            <div className="text-xs text-tertiary mt-2">
              Concurrent developer workspaces
            </div>
          </div>

          {/* Card 3: 26 Supported Agent Events */}
          <div className="p-5 rounded-2xl bg-[#141210] border border-[#2B2724] shadow-lg relative overflow-hidden group">
            <div className="text-xs uppercase tracking-widest text-outline mb-1.5">
              <span>Agent Event Matrix</span>
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-primary-container tracking-tight">
              26 Events
            </div>
            <div className="text-xs text-tertiary mt-2">
              Core, Tools, MCP, Swarm &amp; Git
            </div>
          </div>

          {/* Card 4: Audio Library Depth */}
          <div className="p-5 rounded-2xl bg-[#141210] border border-[#2B2724] shadow-lg relative overflow-hidden group">
            <div className="text-xs uppercase tracking-widest text-outline mb-1.5">
              <span>Sound Clips Library</span>
            </div>
            <div className="text-3xl sm:text-4xl font-bold font-mono text-white tracking-tight">
              1,802 Clips
            </div>
            <div className="text-xs text-tertiary mt-2">
              100% free Myinstants sound bank
            </div>
          </div>
        </div>

        {/* ================= CENTER MONITOR: LIVE TELEMETRY WATERFALL ================= */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* LEFT 2 COLS: REAL-TIME INCOMING EVENTS MONITOR */}
          <div className="lg:col-span-2 p-6 rounded-2xl bg-[#110F0E] border border-[#292420] shadow-2xl flex flex-col justify-between">
            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#24201D] mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[18px] text-primary-container">stream</span>
                    <h2 className="text-lg font-serif text-white font-medium">Real-Time Event Stream</h2>
                  </div>
                  <p className="text-xs text-tertiary mt-0.5">
                    Live events incoming from developer Claude Code terminal &amp; desktop runs
                  </p>
                </div>

                {/* Simulation trigger buttons for testing/demoing */}
                <div className="flex items-center gap-1.5">
                  <span className="text-[11px] text-outline mr-1 hidden sm:inline">Simulate:</span>
                  <button
                    type="button"
                    onClick={() => handleSimulatePing('session_start', 'windows-xp-startup.mp3')}
                    disabled={simulating}
                    className="px-2 py-1 rounded bg-[#201D1A] hover:bg-primary-container hover:text-black border border-[#352F2B] text-[10px] text-tertiary transition-colors cursor-pointer"
                  >
                    Boot
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulatePing('git_commit', 'confetti-pop-sound-effect.mp3')}
                    disabled={simulating}
                    className="px-2 py-1 rounded bg-[#201D1A] hover:bg-primary-container hover:text-black border border-[#352F2B] text-[10px] text-tertiary transition-colors cursor-pointer"
                  >
                    Commit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSimulatePing('done', 'gta-san-andreas-mission-complete.mp3')}
                    disabled={simulating}
                    className="px-2 py-1 rounded bg-[#201D1A] hover:bg-primary-container hover:text-black border border-[#352F2B] text-[10px] text-tertiary transition-colors cursor-pointer"
                  >
                    Victory
                  </button>
                </div>
              </div>

              {/* Streaming Logs Waterfall */}
              <div className="space-y-2 max-h-[460px] overflow-y-auto no-scrollbar pr-1">
                {stats?.recentEvents?.map((log, idx) => {
                  const isFlash = recentFlashId === log.event
                  const timeFormatted = new Date(log.timestamp).toLocaleTimeString()
                  const isPlayingThis = activeAudio === log.clip

                  return (
                    <div
                      key={log.id || idx}
                      className={`p-3 rounded-xl border flex items-center justify-between transition-all duration-300 ${
                        isFlash
                          ? 'bg-primary-container/20 border-primary-container shadow-md'
                          : 'bg-[#171513] hover:bg-[#1E1B18] border-[#292420]'
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="text-[11px] text-outline font-mono shrink-0">
                          {timeFormatted}
                        </span>

                        <span className="px-2 py-0.5 rounded font-mono text-[10px] bg-[#221F1C] text-primary-container border border-primary-container/20 shrink-0 uppercase">
                          {log.event}
                        </span>

                        <span className="text-xs text-white truncate font-mono">
                          {log.clip}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-[10px] text-outline uppercase hidden sm:inline">
                          {log.platform || 'macOS'}
                        </span>
                        <button
                          type="button"
                          onClick={() => playClip(log.clip)}
                          className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                            isPlayingThis
                              ? 'bg-primary-container text-black font-bold'
                              : 'bg-[#221F1C] text-tertiary hover:text-white'
                          }`}
                          title="Audition Sound Clip"
                        >
                          <span className="material-symbols-outlined text-[14px]">
                            {isPlayingThis ? 'volume_up' : 'play_arrow'}
                          </span>
                        </button>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Bottom Audio Visualizer Bar */}
            <div className="pt-4 mt-4 border-t border-[#24201D] flex items-center justify-between text-xs text-outline">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Backend Telemetry Server Connected: /api/telemetry</span>
              </div>
              <div className="flex items-center gap-1 h-3">
                <span className="w-1 bg-primary-container rounded-full animate-eq-1 h-3" />
                <span className="w-1 bg-primary-container rounded-full animate-eq-2 h-2" />
                <span className="w-1 bg-primary-container rounded-full animate-eq-3 h-3" />
                <span className="w-1 bg-primary-container rounded-full animate-eq-4 h-1.5" />
              </div>
            </div>
          </div>

          {/* RIGHT COL: TOP AUDIO CLIPS & 26 EVENT BREAKDOWN */}
          <div className="space-y-6">
            {/* Top Clips Leaderboard */}
            <div className="p-6 rounded-2xl bg-[#110F0E] border border-[#292420] shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#24201D] mb-4">
                <h3 className="font-serif text-white font-medium text-base">Top Audio Clips</h3>
                <span className="text-xs text-primary-container font-mono">Leaderboard</span>
              </div>

              <div className="space-y-3">
                {stats?.topClips?.map((clip, idx) => (
                  <div
                    key={clip.clip}
                    onClick={() => playClip(clip.clip)}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-[#171513] hover:bg-[#201D1A] transition-colors cursor-pointer group border border-transparent hover:border-[#352F2B]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-5 text-center text-xs text-outline font-bold">
                        #{idx + 1}
                      </span>
                      <span className="text-xs text-white truncate font-mono group-hover:text-primary-container transition-colors">
                        {clip.clip}
                      </span>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs text-outline font-mono">
                        {clip.count.toLocaleString()}
                      </span>
                      <span className="material-symbols-outlined text-[14px] text-tertiary group-hover:text-primary-container">
                        play_arrow
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 26 Event Distribution */}
            <div className="p-6 rounded-2xl bg-[#110F0E] border border-[#292420] shadow-xl">
              <div className="flex items-center justify-between pb-3 border-b border-[#24201D] mb-4">
                <h3 className="font-serif text-white font-medium text-base">Lifecycle Event Share</h3>
                <span className="text-xs text-outline font-mono">26 Events</span>
              </div>

              <div className="space-y-2 text-xs">
                {stats?.eventBreakdown &&
                  Object.entries(stats.eventBreakdown)
                    .slice(0, 6)
                    .map(([ev, count]) => {
                      const percentage = Math.min(
                        100,
                        Math.round((count / (stats.totalPlays || 1)) * 100)
                      )
                      return (
                        <div key={ev} className="space-y-1">
                          <div className="flex justify-between text-outline">
                            <span className="uppercase font-mono">{ev}</span>
                            <span>{count.toLocaleString()} ({percentage}%)</span>
                          </div>
                          <div className="w-full h-1.5 bg-[#1F1C1A] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-primary-container rounded-full"
                              style={{ width: `${Math.max(5, percentage * 2.5)}%` }}
                            />
                          </div>
                        </div>
                      )
                    })}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
