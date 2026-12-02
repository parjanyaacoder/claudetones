import { NextResponse } from 'next/server'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { join } from 'path'
import { ensureTables } from '@/lib/db'

export type WaitlistEntry = {
  email: string
  source: string
  createdAt: string
}

const DATA_DIR = join(process.cwd(), '.data')
const WAITLIST_FILE = join(DATA_DIR, 'waitlist.json')
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function loadLocalEntries(): Promise<WaitlistEntry[]> {
  try {
    if (existsSync(WAITLIST_FILE)) {
      const raw = await readFile(WAITLIST_FILE, 'utf8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) return parsed
    }
  } catch {}
  return []
}

async function saveLocalEntries(entries: WaitlistEntry[]): Promise<void> {
  try {
    if (!existsSync(DATA_DIR)) {
      await mkdir(DATA_DIR, { recursive: true })
    }
    await writeFile(WAITLIST_FILE, JSON.stringify(entries, null, 2), 'utf8')
  } catch {}
}

export async function GET() {
  try {
    const sql = await ensureTables()
    if (sql) {
      const rows = await sql`SELECT COUNT(*)::int AS count FROM waitlist`
      return NextResponse.json({ count: rows[0]?.count ?? 0, storage: 'neon' })
    }

    const entries = await loadLocalEntries()
    return NextResponse.json({ count: entries.length, storage: 'local' })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to read waitlist count.' },
      { status: 500 }
    )
  }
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

    const sql = await ensureTables()
    if (sql) {
      const inserted = await sql`
        INSERT INTO waitlist (email, source)
        VALUES (${rawEmail}, ${source})
        ON CONFLICT (email) DO NOTHING
        RETURNING id
      `
      const countRows = await sql`SELECT COUNT(*)::int AS count FROM waitlist`
      const count = countRows[0]?.count ?? 0
      const alreadyJoined = inserted.length === 0

      // Optional Resend notification to owner when configured
      if (!alreadyJoined && process.env.RESEND_API_KEY && process.env.CONTACT_TO_EMAIL) {
        const emailFrom = process.env.EMAIL_FROM || 'Claudetones <onboarding@resend.dev>'
        fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          },
          body: JSON.stringify({
            from: emailFrom,
            to: [process.env.CONTACT_TO_EMAIL],
            subject: `[Claudetones Waitlist] New signup (#${count})`,
            text: `Email: ${rawEmail}\nSource: ${source}\nTotal waitlist signups: ${count}`,
          }),
        }).catch(() => {})
      }

      return NextResponse.json({
        ok: true,
        alreadyJoined,
        count,
        message: alreadyJoined
          ? "You're already on the waitlist!"
          : "You're on the waitlist! We'll notify you as soon as it drops.",
      })
    }

    // Local development fallback when DATABASE_URL is not set
    const entries = await loadLocalEntries()
    const existing = entries.find((e) => e.email === rawEmail)
    if (existing) {
      return NextResponse.json({
        ok: true,
        alreadyJoined: true,
        count: entries.length,
        message: "You're already on the waitlist!",
      })
    }

    entries.push({
      email: rawEmail,
      source,
      createdAt: new Date().toISOString(),
    })
    await saveLocalEntries(entries)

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
