import { NextResponse } from 'next/server'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { join } from 'path'

export type WaitlistEntry = {
  email: string
  source: string
  createdAt: string
}

const DATA_DIR = join(process.cwd(), '.data')
const WAITLIST_FILE = join(DATA_DIR, 'waitlist.json')
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function loadEntries(): Promise<WaitlistEntry[]> {
  try {
    if (existsSync(WAITLIST_FILE)) {
      const raw = await readFile(WAITLIST_FILE, 'utf8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return []
}

async function saveEntries(entries: WaitlistEntry[]): Promise<void> {
  try {
    if (!existsSync(DATA_DIR)) {
      await mkdir(DATA_DIR, { recursive: true })
    }
    await writeFile(WAITLIST_FILE, JSON.stringify(entries, null, 2), 'utf8')
  } catch {}
}

export async function GET() {
  const entries = await loadEntries()
  return NextResponse.json({
    count: entries.length,
  })
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const rawEmail = String(body.email || '').trim().toLowerCase()
    const source = String(body.source || 'waitlist-page').trim().slice(0, 40)

    if (!EMAIL_RE.test(rawEmail)) {
      return NextResponse.json(
        { error: 'Please enter a valid email address.' },
        { status: 400 }
      )
    }

    const entries = await loadEntries()
    const existing = entries.find((e) => e.email === rawEmail)
    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadyJoined: true,
        count: entries.length,
        message: "You're already on the waitlist!",
      })
    }

    const entry: WaitlistEntry = {
      email: rawEmail,
      source,
      createdAt: new Date().toISOString(),
    }

    entries.push(entry)
    await saveEntries(entries)

    // Optional Supabase persistence when configured in production
    const supabaseUrl = process.env.SUPABASE_URL
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY
    if (supabaseUrl && supabaseKey) {
      fetch(`${supabaseUrl}/rest/v1/waitlist`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          email: entry.email,
          source: entry.source,
          created_at: entry.createdAt,
        }),
      }).catch(() => {})
    }

    return NextResponse.json({
      ok: true,
      alreadyJoined: false,
      count: entries.length,
      message: "You're on the waitlist! We'll notify you as soon as it drops.",
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Could not save waitlist signup.' },
      { status: 500 }
    )
  }
}
