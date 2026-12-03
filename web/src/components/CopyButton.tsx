'use client'

import { useState } from 'react'
import { copyTextToClipboard } from '@/lib/clipboard'

export default function CopyButton({
  value,
  label = 'Copy',
  className = '',
}: {
  value: string
  label?: string
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  async function copy() {
    const ok = await copyTextToClipboard(value)
    if (ok) {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-live="polite"
      className={`rounded-lg border border-line bg-ink-soft px-3 py-1.5 font-mono text-xs text-muted transition hover:border-pop hover:text-white ${className}`}
    >
      {copied ? 'Copied ✓' : label}
    </button>
  )
}
