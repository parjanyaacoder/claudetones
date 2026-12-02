'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { GITHUB_URL } from '@/lib/catalog'
import { audioEngine } from '@/lib/audio'

const TOPICS = [
  'General Feedback',
  'Custom Sound Pack / Clip Request',
  'Sponsorship / Partnership',
  'Bug Report',
]

export default function ContactPage() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState(TOPICS[0])
  const [message, setMessage] = useState('')
  const [joinWaitlist, setJoinWaitlist] = useState(true)
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [feedback, setFeedback] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setFeedback('')

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          topic,
          message,
          joinWaitlist,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        setStatus('error')
        setFeedback(data.error || 'Could not send message. Please check the fields and try again.')
        return
      }
      setStatus('success')
      setFeedback(data.message || 'Thanks for reaching out!')
      setName('')
      setEmail('')
      setMessage('')
      audioEngine.play('contact-success', 'fanfare', '/sounds/gta-san-andreas-mission-complete.mp3')
    } catch {
      setStatus('error')
      setFeedback('Network error. Please try again in a moment.')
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
                className="px-3 py-1.5 rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container transition-colors text-body-sm font-body-sm flex items-center gap-1.5"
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
              className="hidden sm:inline-flex items-center justify-center px-3 sm:px-3.5 py-1.5 rounded-lg bg-surface-container text-primary-container text-xs font-mono font-semibold border border-primary-container/40 whitespace-nowrap shrink-0"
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
            <Link href="/waitlist" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-on-surface-variant">
              Waitlist
            </Link>
            <Link href="/#slash-commands" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-on-surface-variant">
              Slash Commands
            </Link>
            <Link href="/contact" onClick={() => setMobileMenuOpen(false)} className="block py-1.5 text-primary-container font-semibold">
              Contact Us
            </Link>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="relative flex-1 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern [mask-image:radial-gradient(ellipse_80%_60%_at_50%_10%,#000_30%,transparent_80%)] opacity-60 pointer-events-none" />

        <section className="relative max-w-5xl mx-auto px-6 py-16">
          <div className="max-w-2xl mb-10">
            <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary-container block mb-2">
              Get in Touch
            </span>
            <h1 className="font-headline-lg text-3xl sm:text-4xl text-on-surface tracking-tight mb-3">
              Contact Claudetones
            </h1>
            <p className="font-body-md text-body-md text-tertiary leading-relaxed">
              Have a bug report, custom sound pack suggestion, or sponsorship inquiry? Drop a note below or reach out
              directly.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
            {/* CONTACT FORM */}
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-3 bg-surface-container-low border border-outline-variant/20 rounded-2xl p-6 sm:p-8 space-y-5 shadow-xl"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono text-tertiary mb-1.5" htmlFor="contact-name">
                    Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Rivera"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 focus:border-primary-container focus:outline-none text-sm text-on-surface placeholder:text-outline"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono text-tertiary mb-1.5" htmlFor="contact-email">
                    Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 focus:border-primary-container focus:outline-none text-sm text-on-surface placeholder:text-outline"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono text-tertiary mb-1.5" htmlFor="contact-topic">
                  Topic
                </label>
                <select
                  id="contact-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 focus:border-primary-container focus:outline-none text-sm text-on-surface font-mono"
                >
                  {TOPICS.map((t) => (
                    <option key={t} value={t} className="bg-[#181615] text-on-surface">
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-tertiary mb-1.5" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tell us what you're building, a sound clip you'd love to see, or how we can help..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/30 focus:border-primary-container focus:outline-none text-sm text-on-surface placeholder:text-outline resize-y"
                />
              </div>

              <label className="flex items-center gap-2.5 text-xs font-mono text-tertiary cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={joinWaitlist}
                  onChange={(e) => setJoinWaitlist(e.target.checked)}
                  className="accent-[#d97757] w-4 h-4 rounded"
                />
                <span>Also notify me when our next Claude Code plugin launches</span>
              </label>

              <button
                type="submit"
                disabled={status === 'loading'}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary transition-all font-label-md text-label-md font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 shadow-md"
              >
                <span>{status === 'loading' ? 'Sending...' : 'Send Message'}</span>
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </button>

              {feedback && (
                <div
                  className={`px-4 py-3 rounded-xl text-xs font-mono flex items-center gap-2 border ${
                    status === 'success'
                      ? 'bg-[#61C554]/10 border-[#61C554]/30 text-[#61C554]'
                      : 'bg-error-container/20 border-error/40 text-error'
                  }`}
                >
                  <span className="material-symbols-outlined text-[16px]">
                    {status === 'success' ? 'check_circle' : 'warning'}
                  </span>
                  <span>{feedback}</span>
                </div>
              )}
            </form>

            {/* DIRECT CHANNELS */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-surface-container-low border border-outline-variant/15 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-primary-container font-mono text-xs font-semibold">
                  <span className="material-symbols-outlined text-[17px]">code</span>
                  <span>Bug Reports &amp; PRs</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Found an issue on macOS, Linux, or Windows? Open a GitHub issue for the fastest turnaround.
                </p>
                <a
                  href={`${GITHUB_URL}/issues`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-mono text-tertiary-fixed hover:text-primary-container transition-colors pt-1"
                >
                  <span>Open GitHub Issues</span>
                  <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                </a>
              </div>

              <div className="bg-surface-container-low border border-outline-variant/15 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-primary-container font-mono text-xs font-semibold">
                  <span className="material-symbols-outlined text-[17px]">public</span>
                  <span>Direct on X (Twitter)</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Quick questions, sound pack demos, or sponsorship inquiries — DM anytime.
                </p>
                <a
                  href="https://x.com/AdityaParjanya"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-mono text-tertiary-fixed hover:text-primary-container transition-colors pt-1"
                >
                  <span>@AdityaParjanya</span>
                  <span className="material-symbols-outlined text-[13px]">arrow_outward</span>
                </a>
              </div>

              <div className="bg-surface-container border border-primary-container/30 rounded-2xl p-5 space-y-2">
                <div className="flex items-center gap-2 text-[#61C554] font-mono text-xs font-semibold">
                  <span className="material-symbols-outlined text-[17px]">auto_awesome</span>
                  <span>Coming Soon</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Something new for Claude Code is on the way.
                </p>
                <Link
                  href="/waitlist"
                  className="inline-flex items-center gap-1 text-xs font-mono text-primary-container hover:underline font-semibold pt-1"
                >
                  <span>Join Early Access Waitlist</span>
                  <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="w-full bg-[#181615] border-t border-[#2E2B28] mt-auto">
        <div className="max-w-7xl mx-auto px-6 lg:px-12 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-mono text-on-surface-variant">
          <Link href="/" className="hover:text-on-surface transition-colors">
            ← Back to Claudetones
          </Link>
          <div className="flex items-center gap-6">
            <Link href="/studio" className="hover:text-on-surface transition-colors">
              Pack Studio
            </Link>
            <Link href="/waitlist" className="hover:text-on-surface transition-colors">
              Waitlist
            </Link>
            <a href={GITHUB_URL} target="_blank" rel="noreferrer" className="hover:text-on-surface transition-colors">
              GitHub
            </a>
          </div>
        </div>
      </footer>
    </div>
  )
}
