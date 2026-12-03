'use client'

import React, { useState, useMemo, useRef, useEffect } from 'react'
import Link from 'next/link'
import JSZip from 'jszip'
import {
  STUDIO_TONES,
  AGENT_EVENTS,
  studioSynth,
  type StudioTone,
  type ToneCategory,
} from '@/lib/studio-tones'
import { GITHUB_URL } from '@/lib/catalog'
import { copyTextToClipboard } from '@/lib/clipboard'

export default function StudioPage() {
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [])
  // Navigation & Step state: 1 = Select Sounds, 2 = Map to Events, 3 = Export & Publish
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1)
  const [playingToneId, setPlayingToneId] = useState<string | null>(null)

  // Catalog filtering & selection
  const [category, setCategory] = useState<ToneCategory>('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [visibleCount, setVisibleCount] = useState(60)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(
    new Set(STUDIO_TONES.slice(0, 26).map((t) => t.id))
  )

  // Reset pagination when category or search changes
  useEffect(() => {
    setVisibleCount(60)
  }, [category, searchQuery])

  // Event Mapping State: map eventId -> toneId ('' means keep plugin default)
  const [eventMapping, setEventMapping] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {}
    AGENT_EVENTS.forEach((ev, idx) => {
      initial[ev.id] = STUDIO_TONES[idx % STUDIO_TONES.length]?.id || ''
    })
    return initial
  })

  // Export & Pack Code Publish State (empty by default so inputs use placeholders)
  const [packName, setPackName] = useState('')
  const [authorName, setAuthorName] = useState('')
  const [isExporting, setIsExporting] = useState(false)
  const [isPublishing, setIsPublishing] = useState(false)
  const [publishedPack, setPublishedPack] = useState<{
    code: string
    command: string
    eventCount: number
  } | null>(null)
  const [publishError, setPublishError] = useState('')
  const [showCliModal, setShowCliModal] = useState(false)
  const [copiedCli, setCopiedCli] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  // Reset published code if user edits pack name or mapping
  useEffect(() => {
    setPublishedPack(null)
    setPublishError('')
  }, [packName, authorName, eventMapping])

  // Load shared pack if ?pack=CODE is in the URL
  useEffect(() => {
    if (typeof window === 'undefined') return
    const code = new URLSearchParams(window.location.search).get('pack')
    if (!code) return
    fetch(`/api/packs/${encodeURIComponent(code)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data?.pack?.events) return
        const loaded = data.pack
        setPackName(loaded.name || 'shared-pack')
        setAuthorName(loaded.author || 'community-dev')
        const nextMap: Record<string, string> = {}
        const nextSelected = new Set<string>()
        for (const ev of AGENT_EVENTS) {
          const clip = loaded.events[ev.pluginEvent]
          if (clip) {
            const filename = String(clip).replace(/^\/?sounds\//, '')
            const matched = STUDIO_TONES.find((t) => t.filename === filename)
            if (matched) {
              nextMap[ev.id] = matched.id
              nextSelected.add(matched.id)
              continue
            }
          }
          nextMap[ev.id] = ''
        }
        if (nextSelected.size > 0) setSelectedIds(nextSelected)
        setEventMapping(nextMap)
        setActiveStep(2)
      })
      .catch(() => {})
  }, [])

  // Catalog Section ref for smooth scroll
  const catalogSectionRef = useRef<HTMLDivElement | null>(null)

  // Filtered tones based on category and search across all 1,802 sound clips
  const filteredTones = useMemo(() => {
    return STUDIO_TONES.filter((tone) => {
      const matchesCategory = category === 'all' || tone.category === category
      const q = searchQuery.toLowerCase().trim()
      const matchesSearch =
        !q ||
        tone.name.toLowerCase().includes(q) ||
        tone.subtitle.toLowerCase().includes(q) ||
        tone.tag.toLowerCase().includes(q) ||
        (tone.filename && tone.filename.toLowerCase().includes(q))
      return matchesCategory && matchesSearch
    })
  }, [category, searchQuery])

  // Play / audition tone with Web Audio Synthesizer
  const handlePlayTone = (tone: StudioTone) => {
    if (playingToneId === tone.id) {
      studioSynth.stop()
      setPlayingToneId(null)
      return
    }

    setPlayingToneId(tone.id)

    studioSynth.playTone(tone, () => {
      setPlayingToneId(null)
    })
  }

  // Toggle selection for a tone card
  const toggleSelectTone = (toneId: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(toneId)) {
        next.delete(toneId)
      } else {
        next.add(toneId)
      }
      return next
    })
  }

  // Randomize 26 Presets
  const handleRandomize26 = () => {
    const shuffled = [...STUDIO_TONES].sort(() => 0.5 - Math.random())
    const picked26 = shuffled.slice(0, 26).map((t) => t.id)
    setSelectedIds(new Set(picked26))

    // Update event mapping automatically
    const newMapping: Record<string, string> = {}
    AGENT_EVENTS.forEach((ev, idx) => {
      newMapping[ev.id] = picked26[idx % picked26.length]
    })
    setEventMapping(newMapping)

    // Audition the first sound for feedback
    const firstTone = STUDIO_TONES.find((t) => t.id === picked26[0])
    if (firstTone) {
      handlePlayTone(firstTone)
    }
  }

  // Clear all selections & event overrides
  const handleClearAll = () => {
    setSelectedIds(new Set())
    const cleared: Record<string, string> = {}
    AGENT_EVENTS.forEach((ev) => {
      cleared[ev.id] = ''
    })
    setEventMapping(cleared)
  }

  // When moving from Step 1 -> Step 2, keep only overrides whose tone is selected,
  // and if the user picked a small custom subset (e.g. 1-25 sounds), map them cleanly to the first N events.
  const handleProceedToMapping = () => {
    const picked = Array.from(selectedIds)
    if (picked.length > 0) {
      setEventMapping((prev) => {
        const hasValidOverride = AGENT_EVENTS.some((ev) => prev[ev.id] && selectedIds.has(prev[ev.id]))
        const next: Record<string, string> = {}
        if (!hasValidOverride) {
          AGENT_EVENTS.forEach((ev, idx) => {
            next[ev.id] = idx < picked.length ? picked[idx] : ''
          })
        } else {
          AGENT_EVENTS.forEach((ev) => {
            next[ev.id] = prev[ev.id] && selectedIds.has(prev[ev.id]) ? prev[ev.id] : ''
          })
        }
        return next
      })
    }
    setActiveStep(2)
  }

  // Build { pluginEvent -> "sounds/filename.mp3" } only for customized events
  const customEventsPayload = useMemo(() => {
    const map: Record<string, string> = {}
    for (const ev of AGENT_EVENTS) {
      const toneId = eventMapping[ev.id]
      if (!toneId) continue
      const tone = STUDIO_TONES.find((t) => t.id === toneId)
      if (tone?.filename) {
        map[ev.pluginEvent] = `sounds/${tone.filename}`
      }
    }
    return map
  }, [eventMapping])

  const customEventCount = Object.keys(customEventsPayload).length

  // Publish pack to Neon Postgres and get a shareable Pack Code
  const handlePublishPackCode = async () => {
    if (customEventCount === 0) {
      setPublishError('Customize at least 1 event sound in Step 2 before generating a pack code.')
      return
    }
    setIsPublishing(true)
    setPublishError('')
    try {
      const res = await fetch('/api/packs', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name: packName.trim() || 'arcade-flow',
          author: authorName.trim() || 'community-dev',
          events: customEventsPayload,
        }),
      })
      const data = await res.json()
      if (!res.ok || !data?.pack?.code) {
        setPublishError(data?.error || 'Could not generate pack code. Please try again.')
        return
      }
      setPublishedPack({
        code: data.pack.code,
        command: data.command || `/claudetones:claudetones pack ${data.pack.code}`,
        eventCount: Object.keys(data.pack.events || {}).length,
      })
    } catch {
      setPublishError('Network error while saving pack. Please try again.')
    } finally {
      setIsPublishing(false)
    }
  }

  // Smooth scroll to catalog with header offset flush with horizontal separator line
  const scrollToCatalog = () => {
    const el = document.getElementById("catalog-section")
    if (el) {
      const navHeight = 64
      const top = el.getBoundingClientRect().top + window.scrollY - navHeight
      window.scrollTo({ top, behavior: "smooth" })
    }
  }

  // Handle Export Soundpack Zip
  const handleExportSoundpack = async () => {
    setIsExporting(true)
    try {
      const zip = new JSZip()
      const soundsFolder = zip.folder('sounds')
      const blobCache = new Map<string, Blob>()

      const eventsManifest: Record<string, string> = {}
      const effectivePackName = packName.trim() || 'arcade-flow'
      const effectiveAuthorName = authorName.trim() || 'community-dev'

      const fetchAudioBlob = async (src: string): Promise<Blob | null> => {
        if (blobCache.has(src)) return blobCache.get(src)!
        try {
          const res = await fetch(src)
          if (!res.ok) return null
          const blob = await res.blob()
          blobCache.set(src, blob)
          return blob
        } catch {
          return null
        }
      }

      for (const ev of AGENT_EVENTS) {
        const toneId = eventMapping[ev.id]
        const customTone = toneId ? STUDIO_TONES.find((t) => t.id === toneId) : undefined
        const audioSrc = customTone?.audioSrc || `/${ev.defaultClip}`
        const extMatch = audioSrc.match(/\.(mp3|wav|ogg|m4a)(?:$|\?)/i)
        const ext = extMatch ? extMatch[1].toLowerCase() : 'mp3'
        const filename = `${ev.pluginEvent}.${ext}`
        eventsManifest[ev.pluginEvent] = `sounds/${filename}`

        const blob = await fetchAudioBlob(audioSrc)
        if (blob) {
          soundsFolder?.file(filename, blob)
        } else {
          soundsFolder?.file(
            filename,
            `// Claudetones fallback placeholder for ${ev.pluginEvent} (${audioSrc})`
          )
        }
      }

      const manifest = {
        name: effectivePackName,
        version: '1.0.0',
        author: effectiveAuthorName,
        description: 'Bespoke acoustic soundpack composed in Claudetones Studio',
        events: eventsManifest,
      }

      zip.file('pack.json', JSON.stringify(manifest, null, 2))
      zip.file(
        'README.md',
        `# ${effectivePackName}\n\nCreated with Claudetones Soundpack Studio.\n\n## Installation\nGenerate a Pack Code in Studio and run:\n\`\`\`\n/claudetones:claudetones pack <CODE>\n\`\`\`\n`
      )

      const zipBlob = await zip.generateAsync({ type: 'blob' })
      const downloadUrl = URL.createObjectURL(zipBlob)
      const a = document.createElement('a')
      a.href = downloadUrl
      a.download = `${effectivePackName}.zip`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(downloadUrl)
    } catch (err) {
      console.error('Export error:', err)
      alert('Failed to package soundpack. Please try again.')
    } finally {
      setIsExporting(false)
    }
  }

  const cliInstallCommand = publishedPack
    ? publishedPack.command
    : `/claudetones:claudetones pack <GENERATE-CODE-BELOW>`

  const copyCliCommand = async () => {
    if (!publishedPack) return
    const ok = await copyTextToClipboard(publishedPack.command)
    if (ok) {
      setCopiedCli(true)
      setTimeout(() => setCopiedCli(false), 2000)
    }
  }

  return (
    <div className="relative min-h-screen overflow-x-clip bg-[#0e0d0c] text-on-surface flex flex-col font-sans selection:bg-primary-container selection:text-on-primary-container">
      {/* Background Architectural Grid Pattern & Atmosphere */}
      <div className="fixed inset-0 bg-grid-pattern opacity-30 pointer-events-none" />
      <div className="fixed top-1/4 left-1/2 -translate-x-1/2 w-[900px] h-[550px] bg-primary-container/10 blur-[180px] pointer-events-none rounded-full" />

      {/* ================= FULL-WIDTH TOP NAVIGATION BAR ================= */}
      <header className="sticky top-0 z-50 w-full bg-[#181615]/90 backdrop-blur-md border-b border-[#2E2B28] select-none">
        <div className="h-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 lg:gap-6 min-w-0">
            <Link href="/" className="flex items-center gap-2 sm:gap-2.5 group focus:outline-none shrink-0">
              <div className="w-8 h-8 rounded-lg bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary-container group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[19px]">graphic_eq</span>
              </div>
              <span className="font-serif text-lg sm:text-xl tracking-tight font-medium text-on-surface">
                claudetones
              </span>
            </Link>

            <nav className="hidden lg:flex items-center gap-1 text-sm font-medium">
              <Link
                href="/#claude-desktop-demo"
                className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-body-sm font-body-sm"
              >
                Interactive App
              </Link>
              <Link
                href="/#soundboard-matrix"
                className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-body-sm font-body-sm"
              >
                Soundboard
              </Link>
              <Link
                href="/studio"
                className="px-3 py-1.5 rounded-lg bg-surface-container text-primary-container transition-colors text-body-sm font-body-sm flex items-center gap-1.5 font-semibold"
              >
                <span>Pack Studio</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-primary-container/20 text-primary-container font-semibold">New</span>
              </Link>
              <Link
                href="/waitlist"
                className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-body-sm font-body-sm flex items-center gap-1.5"
              >
                <span>Waitlist</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#61C554]/15 text-[#61C554] font-semibold">Soon</span>
              </Link>
              <Link
                href="/#slash-commands"
                className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-body-sm font-body-sm"
              >
                Slash Commands
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg text-tertiary hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? "close" : "menu"}
              </span>
            </button>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub repository"
              className="inline-flex items-center gap-2 px-2 sm:px-3.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-bright text-tertiary-fixed text-xs font-mono transition-colors border border-outline-variant/30 shrink-0"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span className="hidden sm:inline">GitHub</span>
            </a>

            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className="inline-flex items-center justify-center px-2.5 sm:px-4 py-1.5 rounded-lg bg-primary-container text-on-primary-container font-label-md text-xs sm:text-label-md hover:bg-primary hover:text-on-primary transition-all duration-200 shadow-md font-medium cursor-pointer whitespace-nowrap shrink-0"
            >
              <span className="sm:hidden">Export</span>
              <span className="hidden sm:inline">Export Soundpack</span>
            </button>

            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center justify-center px-3.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-bright text-tertiary-fixed text-xs font-mono transition-colors border border-outline-variant/30 whitespace-nowrap shrink-0"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#161413] border-b border-[#2E2B28] px-6 py-4 space-y-3 font-mono text-sm animate-in fade-in slide-in-from-top-2 duration-200">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-on-surface-variant hover:text-primary-container transition-colors"
            >
              Home
            </Link>
            <Link
              href="/#claude-desktop-demo"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-on-surface-variant hover:text-primary-container transition-colors"
            >
              Interactive App
            </Link>
            <Link
              href="/#soundboard-matrix"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-on-surface-variant hover:text-primary-container transition-colors"
            >
              Soundboard
            </Link>
            <Link
              href="/studio"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1.5 text-primary-container font-semibold transition-colors"
            >
              <span>Pack Studio</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-primary-container/20 text-primary-container font-semibold">New</span>
            </Link>
            <Link
              href="/waitlist"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center justify-between py-1.5 text-on-surface-variant hover:text-primary-container transition-colors"
            >
              <span>Waitlist</span>
              <span className="px-1.5 py-0.5 rounded text-[10px] bg-[#61C554]/15 text-[#61C554] font-semibold">Soon</span>
            </Link>
            <Link
              href="/#slash-commands"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-on-surface-variant hover:text-primary-container transition-colors"
            >
              Slash Commands
            </Link>
            <Link
              href="/contact"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-1.5 text-on-surface-variant hover:text-primary-container transition-colors"
            >
              Contact
            </Link>
          </div>
        )}
      </header>

      {/* ================= FULL-WIDTH SUB-HEADER 3-STEP STEPPER ================= */}
      <div className="w-full border-b border-[#201D1B] bg-[#141211] select-none">
        <div className="h-14 max-w-7xl mx-auto px-3 sm:px-6 lg:px-12 flex items-center justify-between gap-1.5 sm:gap-4 overflow-x-auto">
          {/* 3-Step Stepper Pills */}
          <div className="flex items-center gap-1 sm:gap-3 shrink-0">
            {/* Step 1 */}
            <button
              type="button"
              onClick={() => setActiveStep(1)}
              className={`px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono transition-all flex items-center gap-1 sm:gap-2 cursor-pointer whitespace-nowrap ${
                activeStep === 1
                  ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                  : "bg-[#1C1917] text-tertiary hover:text-on-surface border border-[#2D2825]"
              }`}
            >
              <span>1</span>
              <span className="hidden sm:inline">Select </span><span>Sounds</span>
              <span
                className={`hidden sm:inline-flex px-1.5 py-0.2 rounded-full text-[10px] ${
                  activeStep === 1 ? "bg-black/25 text-white" : "bg-primary-container/20 text-primary-container"
                }`}
              >
                {selectedIds.size}/26
              </span>
            </button>

            <span className="text-[#3A3530] text-xs">›</span>

            {/* Step 2 */}
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className={`px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono transition-all flex items-center gap-1 sm:gap-2 cursor-pointer whitespace-nowrap ${
                activeStep === 2
                  ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                  : "bg-[#1C1917] text-tertiary hover:text-on-surface border border-[#2D2825]"
              }`}
            >
              <span>2</span>
              <span className="hidden sm:inline">Map to </span><span>Events</span>
            </button>

            <span className="text-[#3A3530] text-xs">›</span>

            {/* Step 3 */}
            <button
              type="button"
              onClick={() => setActiveStep(3)}
              className={`px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-mono transition-all flex items-center gap-1 sm:gap-2 cursor-pointer whitespace-nowrap ${
                activeStep === 3
                  ? "bg-primary-container text-on-primary-container font-semibold shadow-sm"
                  : "bg-[#1C1917] text-tertiary hover:text-on-surface border border-[#2D2825]"
              }`}
            >
              <span>3</span>
              <span>Export</span><span className="hidden sm:inline"> & Publish</span>
            </button>
          </div>

          {/* Right: Randomize 26 Presets Button */}
          <button
            type="button"
            onClick={handleRandomize26}
            className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3.5 py-1 sm:py-1.5 rounded-lg bg-[#201D1A] hover:bg-[#2B2724] border border-[#352F2B] text-tertiary-fixed text-[11px] sm:text-xs font-mono transition-colors shrink-0 cursor-pointer whitespace-nowrap"
          >
            <span>🎲</span>
            <span className="hidden sm:inline">Random </span><span>26<span className="hidden sm:inline"> Presets</span></span>
          </button>
        </div>
      </div>

      {/* ================= STEP 1: SOUND SELECTION VIEW ================= */}
      {activeStep === 1 && (
        <main className="relative flex-1 w-full flex flex-col">
          {/* HERO SECTION - FULL VIEWPORT HEIGHT */}
          <section className="relative w-full min-h-[calc(100dvh-7.5rem)] flex flex-col justify-center items-center text-center px-4 sm:px-6 py-12 pb-20 border-b border-[#1E1C1A] overflow-hidden">
            {/* Palette Composer Pill */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1B1816] border border-[#302B27] text-xs font-mono text-tertiary mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-primary-container" />
              <span>PALETTE COMPOSER</span>
              <span className="text-outline">•</span>
              <span className="text-primary-container font-semibold">1,802 Web Audio Synthetics</span>
            </div>

            {/* Exact Headline from Stitch Screenshot */}
            <h1 className="font-serif text-3xl sm:text-5xl md:text-6xl text-on-surface tracking-tight leading-[1.12] mb-5">
              Craft Your Claude Code<br />Soundpack
            </h1>

            {/* Exact Subtitle from Stitch Screenshot */}
            <p className="font-body-md text-sm sm:text-base text-tertiary max-w-2xl mx-auto leading-relaxed mb-8">
              Compose bespoke acoustic textures for your terminal workflow. Select 26 tactile cues to map to your
              agent lifecycle events and export directly to CLI.
            </p>

            {/* Action Buttons */}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-mono text-xs font-semibold flex items-center gap-2 transition-all shadow-md cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]">graphic_eq</span>
                <span>Explore Soundboard</span>
              </button>

              <button
                type="button"
                onClick={handleRandomize26}
                className="px-4 py-2.5 rounded-xl bg-[#1C1917] hover:bg-[#26221F] border border-[#332E2A] text-tertiary-fixed font-mono text-xs flex items-center gap-2 transition-all cursor-pointer"
              >
                <span>🎲</span>
                <span className="hidden sm:inline">Random </span><span>26<span className="hidden sm:inline"> Presets</span></span>
              </button>
            </div>

            {/* Interactive Scroll Down Button - positioned cleanly above floating dock */}
            <div className="absolute bottom-24 sm:bottom-28 left-1/2 -translate-x-1/2 z-20">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="flex flex-col items-center gap-1.5 text-[10px] font-mono tracking-widest uppercase text-outline hover:text-primary-container transition-colors cursor-pointer group"
                aria-label="Scroll down to sound catalog"
              >
                <span className="group-hover:text-primary-container transition-colors">Scroll to explore sounds</span>
                <span className="material-symbols-outlined text-[18px] animate-bounce text-primary-container">keyboard_arrow_down</span>
              </button>
            </div>
          </section>

          {/* ================= SOUND CATALOG SECTION ================= */}
          <section
            ref={catalogSectionRef}
            id="catalog-section"
            className="w-full max-w-7xl mx-auto p-4 sm:p-8 space-y-6 scroll-mt-16"
          >
            {/* Catalog Section Header with Search Bar */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-primary-container text-sm">✦</span>
                  <h2 className="font-serif text-2xl font-medium text-on-surface">Sound Catalog</h2>
                </div>
                <p className="text-xs text-tertiary font-mono mt-0.5">Filter and audition individual tones</p>
              </div>

              {/* Timbre / Frequency Search Input */}
              <div className="relative w-full md:w-72">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-outline pointer-events-none">
                  search
                </span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search timbre, frequency, tag..."
                  className="w-full pl-9 pr-3.5 py-2 rounded-xl bg-[#181513] border border-[#2E2825] text-xs font-mono text-on-surface placeholder-outline focus:outline-none focus:border-primary-container transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface text-xs font-mono"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Pills Matching Stitch Screenshot */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 select-none text-xs font-mono">
              {[
                { key: 'all', label: `All Clips (${STUDIO_TONES.length.toLocaleString()})` },
                { key: 'gaming', label: 'Gaming & Nostalgia' },
                { key: 'memes', label: 'Memes & Viral' },
                { key: 'chimes', label: 'Ambient Chimes' },
                { key: 'keys', label: 'Mechanical Keys' },
                { key: 'telemetry', label: 'Sci-Fi Telemetry' },
                { key: 'synths', label: 'Warm Synths' },
                { key: 'organic', label: 'Organic Audio' },
              ].map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setCategory(cat.key as ToneCategory)}
                  className={`px-3.5 py-1.5 rounded-lg whitespace-nowrap transition-all cursor-pointer ${
                    category === cat.key
                      ? 'bg-primary-container text-on-primary-container font-semibold shadow-sm'
                      : 'bg-[#181513] text-tertiary hover:text-on-surface hover:bg-[#221E1B] border border-[#292420]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* 3-Column Sound Cards Grid Exactly Matching Stitch Screenshot */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 pb-8">
              {filteredTones.slice(0, visibleCount).map((tone) => {
                const isSelected = selectedIds.has(tone.id)
                const isPlaying = playingToneId === tone.id

                return (
                  <div
                    key={tone.id}
                    onClick={() => toggleSelectTone(tone.id)}
                    className={`relative rounded-xl p-3.5 border transition-all duration-200 select-none cursor-pointer flex items-center justify-between gap-3 group ${
                      isSelected
                        ? 'bg-[#1C1815] border-primary-container shadow-[0_0_15px_rgba(249,115,22,0.12)]'
                        : 'bg-[#161412] border-[#292421] hover:border-[#3D3732] hover:bg-[#1A1715]'
                    }`}
                  >
                    {/* Left: Play Button + Animated Waveform Bars */}
                    <div className="flex flex-col items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          handlePlayTone(tone)
                        }}
                        className={`w-8 h-8 rounded-full flex items-center justify-center transition-all cursor-pointer shadow-sm ${
                          isPlaying
                            ? 'bg-primary-container text-on-primary-container scale-105'
                            : 'bg-primary-container/20 text-primary-container hover:bg-primary-container hover:text-on-primary-container'
                        }`}
                        title="Audition Tone"
                      >
                        <span className="material-symbols-outlined text-[16px]">
                          {isPlaying ? 'pause' : 'play_arrow'}
                        </span>
                      </button>

                      {/* Waveform Bars */}
                      <div className="flex items-center gap-0.5 h-3">
                        <span
                          className={`w-0.5 rounded-full ${
                            isPlaying
                              ? 'h-3 bg-primary-container animate-pulse'
                              : 'h-1.5 bg-[#403B36] group-hover:bg-[#605850]'
                          }`}
                        />
                        <span
                          className={`w-0.5 rounded-full ${
                            isPlaying
                              ? 'h-2 bg-primary-container animate-ping'
                              : 'h-2.5 bg-[#403B36] group-hover:bg-[#605850]'
                          }`}
                        />
                        <span
                          className={`w-0.5 rounded-full ${
                            isPlaying
                              ? 'h-3.5 bg-primary-container animate-bounce'
                              : 'h-1.5 bg-[#403B36] group-hover:bg-[#605850]'
                          }`}
                        />
                        <span
                          className={`w-0.5 rounded-full ${
                            isPlaying
                              ? 'h-2 bg-primary-container animate-pulse'
                              : 'h-2 bg-[#403B36] group-hover:bg-[#605850]'
                          }`}
                        />
                      </div>
                    </div>

                    {/* Middle: Sound Name & Frequency Subtitle */}
                    <div className="flex-1 min-w-0">
                      <div className="font-mono text-xs font-bold text-on-surface truncate group-hover:text-primary-container transition-colors">
                        {tone.name}
                      </div>
                      <div className="text-[10px] font-mono text-outline truncate mt-0.5">
                        {tone.subtitle}
                      </div>
                    </div>

                    {/* Right: Checkmark Selection Circle + Category Tag */}
                    <div className="flex flex-col items-end justify-between h-full py-0.5 shrink-0">
                      {/* Selection Checkmark */}
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-primary-container text-on-primary-container font-bold shadow-sm'
                            : 'border border-[#38332E] group-hover:border-[#524B45]'
                        }`}
                      >
                        {isSelected && (
                          <span className="material-symbols-outlined text-[14px]">check</span>
                        )}
                      </div>

                      {/* Tag Badge */}
                      <span className="text-[9px] font-mono tracking-wider px-1.5 py-0.2 rounded bg-[#201D1A] text-outline border border-[#302B26] uppercase mt-2">
                        {tone.tag}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Status footer & Load More pagination */}
            <div className="pt-4 flex flex-col items-center justify-center gap-3 text-xs font-mono text-outline pb-24">
              {filteredTones.length > visibleCount && (
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => Math.min(prev + 60, filteredTones.length))}
                  className="px-6 py-2.5 rounded-full bg-[#1C1814] hover:bg-[#28231D] text-[#E08A68] hover:text-[#FFA07A] border border-[#3C3228] transition-all flex items-center gap-2 font-mono text-xs shadow-lg hover:shadow-orange-950/20 active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]">expand_more</span>
                  Load More Sounds (+60) • {filteredTones.length - visibleCount} Remaining
                </button>
              )}
              <div className="flex items-center text-outline">
                <span className="w-1.5 h-1.5 rounded-full bg-[#61C554] mr-2" />
                <span>
                  Showing {Math.min(visibleCount, filteredTones.length)} of {filteredTones.length} sounds ({STUDIO_TONES.length} total library) • Scroll for more
                </span>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* ================= STEP 2: EVENT MAPPING VIEW ================= */}
      {activeStep === 2 && (
        <main className="w-full max-w-7xl mx-auto p-4 sm:p-8 space-y-6 flex-1 pb-24">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#25221F] gap-4">
            <div>
              <h2 className="font-serif text-2xl font-medium text-on-surface">Map to 26 Agent Lifecycle Events</h2>
              <p className="text-xs text-tertiary font-mono mt-1">
                Fine-tune your acoustic mapping before exporting. Each event triggers automatically during Claude Code execution.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleRandomize26}
                className="px-3.5 py-1.5 rounded-lg bg-[#201D1A] hover:bg-[#2A2623] border border-[#332E2A] text-tertiary-fixed font-mono text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <span>Auto-Balance Timbres</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="px-4 py-1.5 rounded-lg bg-primary-container hover:bg-primary text-on-primary-container font-mono text-xs font-semibold flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                <span>Proceed to Export</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            </div>
          </div>

          {/* 26 Events Table (Supports partial overrides: pick only the events you want to customize) */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-tertiary bg-[#141210] border border-[#272320] rounded-xl px-4 py-2.5">
            <span>
              <strong className="text-primary-container">{customEventCount}</strong> of 26 events customized — untouched
              events automatically keep their default Claudetones sound.
            </span>
            <button
              type="button"
              onClick={() => {
                const reset: Record<string, string> = {}
                AGENT_EVENTS.forEach((ev) => {
                  reset[ev.id] = ''
                })
                setEventMapping(reset)
              }}
              className="text-outline hover:text-on-surface underline cursor-pointer"
            >
              Reset all to defaults
            </button>
          </div>

          <div className="space-y-2.5">
            {AGENT_EVENTS.map((ev, idx) => {
              const assignedToneId = eventMapping[ev.id] || ''
              const assignedTone = assignedToneId ? STUDIO_TONES.find((t) => t.id === assignedToneId) : null
              const isPlaying = assignedTone ? playingToneId === assignedTone.id : false
              const dropdownOptions = selectedIds.size > 0
                ? Array.from(selectedIds)
                    .map((sId) => STUDIO_TONES.find((item) => item.id === sId))
                    .filter((t): t is StudioTone => Boolean(t))
                : STUDIO_TONES.slice(0, 60)

              return (
                <div
                  key={ev.id}
                  className={`p-3 rounded-xl border flex flex-col md:flex-row md:items-center justify-between gap-3 transition-colors ${
                    assignedTone
                      ? 'bg-[#171412] border-primary-container/35 hover:border-primary-container/60'
                      : 'bg-[#12100E] border-[#221F1C] opacity-80 hover:opacity-100'
                  }`}
                >
                  {/* Left: Event Details */}
                  <div className="flex items-center gap-3 min-w-0 md:w-1/2">
                    <span className="w-6 h-6 rounded-md bg-[#221F1C] border border-[#332E2A] text-[10px] font-mono text-primary-container flex items-center justify-center font-bold shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-semibold text-on-surface">{ev.name}</span>
                        <span className="text-[10px] font-mono text-primary-container px-1.5 py-0.2 rounded bg-primary-container/10">
                          {ev.pluginEvent}
                        </span>
                      </div>
                      <div className="text-[11px] text-tertiary font-mono truncate">{ev.trigger}</div>
                    </div>
                  </div>

                  {/* Right: Sound Selector + Mini Play button */}
                  <div className="flex items-center gap-2 sm:gap-3 w-full md:w-auto min-w-0 shrink-0">
                    <button
                      type="button"
                      disabled={!assignedTone}
                      onClick={() => assignedTone && handlePlayTone(assignedTone)}
                      className={`w-7 h-7 rounded-full flex items-center justify-center transition-all shrink-0 ${
                        !assignedTone
                          ? 'bg-[#1B1816] text-outline/40 border border-[#282420] cursor-not-allowed'
                          : isPlaying
                          ? 'bg-primary-container text-on-primary-container cursor-pointer'
                          : 'bg-[#221F1C] hover:bg-[#2E2925] text-primary-container border border-[#332E2A] cursor-pointer'
                      }`}
                      title={assignedTone ? 'Audition Mapped Sound' : 'Using default plugin sound'}
                    >
                      <span className="material-symbols-outlined text-[14px]">
                        {isPlaying ? 'pause' : 'play_arrow'}
                      </span>
                    </button>

                    {/* Dropdown Selector of Selected Sounds + Keep Default */}
                    <select
                      value={assignedToneId}
                      onChange={(e) => {
                        const newId = e.target.value
                        setEventMapping((prev) => ({ ...prev, [ev.id]: newId }))
                      }}
                      className="px-2.5 sm:px-3 py-1.5 rounded-lg bg-[#141210] border border-[#332E2A] text-xs font-mono text-on-surface focus:outline-none focus:border-primary-container cursor-pointer flex-1 min-w-0 md:flex-none md:max-w-[240px]"
                    >
                      <option value="">— Keep Default Sound —</option>
                      {dropdownOptions.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.name} ({t.tag})
                        </option>
                      ))}
                    </select>

                    <span
                      className={`text-[9px] font-mono uppercase px-2 py-0.5 rounded border ${
                        assignedTone
                          ? 'bg-primary-container/15 text-primary-container border-primary-container/30'
                          : 'bg-[#201D1A] text-outline border-[#302B26]'
                      }`}
                    >
                      {assignedTone ? 'CUSTOM' : 'DEFAULT'}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </main>
      )}

      {/* ================= STEP 3: EXPORT & PUBLISH VIEW ================= */}
      {activeStep === 3 && (
        <main className="w-full max-w-3xl mx-auto p-4 sm:p-10 space-y-8 flex-1 pb-24">
          <div className="text-center">
            <span className="w-10 h-10 rounded-2xl bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary-container mx-auto mb-3">
              <span className="material-symbols-outlined text-[22px]">package_2</span>
            </span>
            <h2 className="font-serif text-3xl font-medium text-on-surface">Export &amp; Publish Soundpack</h2>
            <p className="text-xs text-tertiary font-mono max-w-md mx-auto mt-1 leading-relaxed">
              Packaged as a 100% offline, zero-latency plugin soundpack ready for Claude Code CLI.
            </p>
          </div>

          {/* Pack Metadata Form */}
          <div className="bg-[#171412] border border-[#272320] rounded-2xl p-6 space-y-5 shadow-xl">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-tertiary mb-1">Soundpack Name</label>
                <input
                  type="text"
                  value={packName}
                  onChange={(e) => setPackName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#110F0E] border border-[#332E2A] text-xs font-mono text-on-surface focus:outline-none focus:border-primary-container"
                  placeholder="arcade-flow"
                />
              </div>
              <div>
                <label className="block text-xs font-mono text-tertiary mb-1">Author / Maintainer</label>
                <input
                  type="text"
                  value={authorName}
                  onChange={(e) => setAuthorName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-[#110F0E] border border-[#332E2A] text-xs font-mono text-on-surface focus:outline-none focus:border-primary-container"
                  placeholder="community-dev"
                />
              </div>
            </div>

            {/* Generate Pack Code CTA & Live Command Box */}
            {!publishedPack ? (
              <div className="p-4 rounded-xl bg-[#110F0E] border border-primary-container/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs font-mono font-semibold text-on-surface">
                    Generate Shareable Pack Code
                  </div>
                  <p className="text-[11px] font-mono text-tertiary leading-relaxed">
                    Saves your {customEventCount} custom event override{customEventCount === 1 ? '' : 's'} and generates
                    a 1-line Claude Code command to apply it instantly.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handlePublishPackCode}
                  disabled={isPublishing || customEventCount === 0}
                  className="px-5 py-2.5 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-mono text-xs font-semibold flex items-center gap-2 transition-all shadow-md cursor-pointer shrink-0 disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[16px]">auto_awesome</span>
                  <span>{isPublishing ? 'Generating...' : 'Generate Pack Code'}</span>
                </button>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-[#121712] border border-[#61C554]/40 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-[#61C554]">verified</span>
                    <span className="text-xs font-mono font-semibold text-[#61C554]">
                      Pack Ready — Code:
                    </span>
                    <span className="px-2.5 py-0.5 rounded-md bg-[#1D281D] border border-[#61C554]/40 font-mono text-sm font-bold text-on-surface tracking-wider">
                      {publishedPack.code}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-tertiary">
                    {publishedPack.eventCount} custom event{publishedPack.eventCount === 1 ? '' : 's'}
                  </span>
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-tertiary mb-1">
                    Run inside Claude Code Desktop or Terminal:
                  </label>
                  <div className="flex items-center justify-between gap-2 p-3 rounded-xl bg-[#0F0D0C] border border-[#2E2825] font-mono text-xs text-on-surface min-w-0">
                    <span className="truncate min-w-0 text-primary-container font-semibold">{cliInstallCommand}</span>
                    <button
                      type="button"
                      onClick={copyCliCommand}
                      className="ml-2 px-3 py-1 rounded bg-primary-container hover:bg-primary text-xs text-on-primary-container font-semibold transition-colors cursor-pointer shrink-0"
                    >
                      {copiedCli ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                </div>

                <p className="text-[11px] font-mono text-outline">
                  Only your {publishedPack.eventCount} customized event{publishedPack.eventCount === 1 ? '' : 's'} will
                  be replaced — all other events keep their defaults. Run{' '}
                  <code className="text-tertiary-fixed">/claudetones:claudetones pack reset</code> anytime to restore defaults.
                </p>
              </div>
            )}

            {publishError && (
              <p className="text-xs font-mono text-error">{publishError}</p>
            )}

            {/* Status summary */}
            <div className="pt-2 flex items-center justify-between text-xs font-mono text-outline border-t border-[#23201D]">
              <span>
                {customEventCount} of 26 events customized ({26 - customEventCount} using defaults)
              </span>
              <span className="text-[#61C554] flex items-center gap-1">
                <span className="material-symbols-outlined text-[13px]">verified</span>
                <span>{customEventCount > 0 ? 'Ready to Publish' : 'Select >= 1 Event'}</span>
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => setActiveStep(2)}
              className="px-5 py-2.5 rounded-xl bg-[#1B1816] hover:bg-[#25211E] border border-[#302B27] text-tertiary-fixed font-mono text-xs cursor-pointer"
            >
              ← Back to Mapping
            </button>

            <button
              type="button"
              onClick={handleExportSoundpack}
              disabled={isExporting}
              className="px-5 py-2.5 rounded-xl bg-[#1B1816] hover:bg-[#25211E] border border-[#302B27] text-tertiary-fixed font-mono text-xs font-medium flex items-center gap-2 transition-all cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">download</span>
              <span>{isExporting ? 'Packaging...' : 'Download Offline (.zip)'}</span>
            </button>
          </div>
        </main>
      )}

      {/* ================= FIXED BOTTOM FLOATING BAR ================= */}
      <div className="fixed bottom-3 sm:bottom-6 left-1/2 -translate-x-1/2 z-40 w-full max-w-2xl px-2.5 sm:px-4 pointer-events-none">
        <div className="pointer-events-auto rounded-2xl bg-[#181513]/95 border border-[#332E2A] p-2 sm:p-3 shadow-[0_15px_40px_rgba(0,0,0,0.6)] backdrop-blur-xl flex items-center justify-between gap-1.5 sm:gap-3">
          {/* Left: Selected count & Threshold Met badge */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 font-mono text-xs shrink-0">
            <span className="material-symbols-outlined text-[17px] text-primary-container shrink-0">
              queue_music
            </span>
            <span className="font-bold text-on-surface whitespace-nowrap text-xs sm:text-sm">{selectedIds.size}/26</span>
            <span
              className={`px-1.5 sm:px-2 py-0.5 rounded text-[9.5px] sm:text-[10px] font-semibold shrink-0 whitespace-nowrap ${
                selectedIds.size === 26
                  ? "bg-[#61C554]/20 text-[#61C554] border border-[#61C554]/30"
                  : "bg-primary-container/20 text-primary-container border border-primary-container/30"
              }`}
            >
              {selectedIds.size === 26 ? (
                <>
                  <span className="sm:hidden">✓ Met</span>
                  <span className="hidden sm:inline">Threshold Met</span>
                </>
              ) : (
                `${selectedIds.size}/26`
              )}
            </span>
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={handleClearAll}
              className="px-2 py-1 rounded-lg text-outline hover:text-on-surface text-xs font-mono hover:bg-[#201D1A] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="sm:hidden">Clear</span>
              <span className="hidden sm:inline">Clear All</span>
            </button>

            {activeStep === 1 && (
              <button
                type="button"
                onClick={handleProceedToMapping}
                className="px-2.5 sm:px-4 py-1.5 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-mono text-xs font-semibold flex items-center gap-1 transition-all shadow-md cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">Map Events</span>
                <span className="hidden sm:inline">Proceed to Event Mapping</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            )}

            {activeStep === 2 && (
              <button
                type="button"
                onClick={() => setActiveStep(3)}
                className="px-2.5 sm:px-4 py-1.5 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-mono text-xs font-semibold flex items-center gap-1 transition-all shadow-md cursor-pointer whitespace-nowrap"
              >
                <span className="sm:hidden">Export</span>
                <span className="hidden sm:inline">Proceed to Export</span>
                <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
              </button>
            )}

            {activeStep === 3 && (
              <button
                type="button"
                onClick={handleExportSoundpack}
                disabled={isExporting}
                className="px-2.5 sm:px-4 py-1.5 rounded-xl bg-primary-container hover:bg-primary text-on-primary-container font-mono text-xs font-semibold flex items-center gap-1 transition-all shadow-md cursor-pointer whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[14px]">download</span>
                <span>{isExporting ? "Packaging..." : "Download"}</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ================= CLI INSPECT MODAL ================= */}
      {showCliModal && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg bg-[#141210] border border-[#2E2825] rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#26211E]">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-primary-container text-[18px]">terminal</span>
                <h3 className="font-mono text-sm font-semibold text-on-surface">CLI Manifest Inspector</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCliModal(false)}
                className="text-outline hover:text-on-surface cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="p-3 bg-[#0C0B0A] rounded-xl border border-[#231F1C] font-mono text-[11px] text-on-surface-variant overflow-x-auto max-h-64 leading-relaxed">
              <pre>{JSON.stringify({ name: packName, author: authorName, events: eventMapping }, null, 2)}</pre>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowCliModal(false)}
                className="px-4 py-1.5 rounded-xl bg-primary-container text-on-primary-container font-mono text-xs font-semibold cursor-pointer"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
