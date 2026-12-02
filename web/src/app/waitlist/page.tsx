'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { GITHUB_URL } from '@/lib/catalog'
import { audioEngine } from '@/lib/audio'

export default function WaitlistPage() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!email.trim()) return

    setStatus('loading')
    setFeedback('')

    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          source: 'waitlist-page',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus('error')
        setFeedback(data.error || 'Please enter a valid email address.')
        return
      }
      setStatus('success')
      setFeedback(data.message || "You're on the waitlist!")
      setEmail('')
      audioEngine.play('waitlist-success', 'fanfare', '/sounds/gta-san-andreas-mission-complete.mp3')
    } catch {
      setStatus('error')
      setFeedback('Network error. Please try again.')
    }
  }

  return (
    <div className="relative min-h-screen bg-surface text-on-surface flex flex-col font-sans selection:bg-primary-container selection:text-on-primary-container">
      {/* HEADER */}
      <header className="sticky top-0 z-50 w-full bg-[#181615]/90 backdrop-blur-md border-b border-[#2E2B28]">
        <div className="h-16 max-w-7xl mx-auto px-6 lg:px-12 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2.5 group focus:outline-none">
              <div className="w-8 h-8 rounded-lg bg-primary-container/20 border border-primary-container/40 flex items-center justify-center text-primary-container group-hover:scale-105 transition-transform">
                <span className="material-symbols-outlined text-[19px]">graphic_eq</span>
              </div>
              <span className="font-serif text-xl tracking-tight font-medium text-on-surface">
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
                className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-body-sm font-body-sm flex items-center gap-1.5"
              >
                <span>Pack Studio</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-primary-container/20 text-primary-container font-semibold">
                  New
                </span>
              </Link>
              <Link
                href="/waitlist"
                className="px-3 py-1.5 rounded-lg bg-surface-container text-primary-container transition-colors text-body-sm font-body-sm flex items-center gap-1.5 font-semibold"
              >
                <span>Waitlist</span>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#61C554]/15 text-[#61C554] font-semibold">
                  Soon
                </span>
              </Link>
              <Link
                href="/#slash-commands"
                className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-body-sm font-body-sm"
              >
                Slash Commands
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-1.5 rounded-lg text-tertiary hover:text-on-surface hover:bg-surface-container transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              <span className="material-symbols-outlined text-[22px]">
                {mobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
            <a
              href={GITHUB_URL}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-bright text-tertiary-fixed text-xs font-mono transition-colors border border-outline-variant/30 shrink-0"
            >
              <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                />
              </svg>
              <span className="hidden xs:inline">GitHub</span>
            </a>
            <Link
              href="/#claude-desktop-demo"
              className="inline-flex items-center justify-center px-3 sm:px-4 py-1.5 rounded-lg bg-primary-container text-on-primary-container font-label-md text-xs sm:text-label-md hover:bg-primary hover:text-on-primary transition-all duration-200 shadow-md font-medium whitespace-nowrap shrink-0"
            >
              Live Demo
            </Link>
            <Link
              href="/contact"
              className="hidden sm:inline-flex items-center justify-center px-3 sm:px-3.5 py-1.5 rounded-lg bg-surface-container-high hover:bg-surface-bright text-tertiary-fixed text-xs font-mono transition-colors border border-outline-variant/30 whitespace-nowrap shrink-0"
            >
              Contact Us
            </Link>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#161413] border-b border-[#2E2B28] px-6 py-4 space-y-3 font-mono text-sm">
            <Link href="/#claude-desktop-demo" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-on-surface-variant">
              Interactive App
            </Link>
            <Link href="/#soundboard-matrix" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-on-surface-variant">
              Soundboard
            </Link>
            <Link href="/studio" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-on-surface-variant">
              Pack Studio
            </Link>
            <Link href="/waitlist" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-primary-container font-semibold">
              Waitlist
            </Link>
            <Link href="/#slash-commands" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-on-surface-variant">
              Slash Commands
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-on-surface-variant">
              Contact Us
            </Link>
          </div>
        )}
      </header>

      {/* MINIMAL CENTERED WAITLIST */}
      <main className="relative flex-1 flex flex-col items-center justify-center px-6 py-20 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_70%_55%_at_50%_45%,#000_25%,transparent_80%)] opacity-65 pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[360px] bg-primary-container/12 blur-[140px] pointer-events-none rounded-full" />

        <div className="relative w-full max-w-xl text-center space-y-7">
          <h1 className="font-headline-lg text-2xl sm:text-4xl text-on-surface tracking-tight leading-tight">
            Something new for <span className="italic text-primary-container">Claude Code</span> is coming.
          </h1>

          <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@domain.com"
              aria-label="Email address"
              className="flex-1 px-4 py-3 rounded-xl bg-surface-container-low border border-outline-variant/30 focus:border-primary-container focus:outline-none text-sm text-on-surface placeholder:text-outline font-mono"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-6 py-3 rounded-xl bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-all font-label-md text-label-md font-semibold cursor-pointer shrink-0 disabled:opacity-60 shadow-lg"
            >
              {status === 'loading' ? 'Joining...' : 'Join Waitlist'}
            </button>
          </form>

          {feedback && (
            <p
              className={`text-xs font-mono ${
                status === 'success' ? 'text-[#61C554]' : 'text-error'
              }`}
            >
              {feedback}
            </p>
          )}
        </div>
      </main>
    </div>
  )
}
