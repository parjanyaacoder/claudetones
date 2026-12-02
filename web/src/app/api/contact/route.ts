import { NextResponse } from 'next/server'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { join } from 'path'
import { ensureTables } from '@/lib/db'

type ContactSubmission = {
  id: string
  name: string
  email: string
  topic: string
  message: string
  joinWaitlist: boolean
  createdAt: string
}

const DATA_DIR = join(process.cwd(), '.data')
const CONTACTS_FILE = join(DATA_DIR, 'contacts.json')
const WAITLIST_FILE = join(DATA_DIR, 'waitlist.json')
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

async function appendLocalJson<T>(filePath: string, item: T, dedupeFn?: (existing: T[]) => boolean) {
  try {
    if (!existsSync(DATA_DIR)) {
      await mkdir(DATA_DIR, { recursive: true })
    }
    let list: T[] = []
    if (existsSync(filePath)) {
      const raw = await readFile(filePath, 'utf8')
      const parsed = JSON.parse(raw)
      if (Array.isArray(parsed)) list = parsed
    }
    if (dedupeFn && dedupeFn(list)) return
    list.push(item)
    await writeFile(filePath, JSON.stringify(list, null, 2), 'utf8')
  } catch {}
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const name = String(body.name || '').trim().slice(0, 100)
    const email = String(body.email || '').trim().toLowerCase()
    const topic = String(body.topic || 'General Feedback').trim().slice(0, 60)
    const message = String(body.message || '').trim().slice(0, 2000)
    const joinWaitlist = Boolean(body.joinWaitlist)

    if (!name || name.length < 2) {
      return NextResponse.json({ error: 'Please enter your name.' }, { status: 400 })
    }
    if (!EMAIL_RE.test(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 })
    }
    if (!message || message.length < 10) {
      return NextResponse.json(
        { error: 'Please include a short message (at least 10 characters).' },
        { status: 400 }
      )
    }

    const id = `msg-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
    const createdAt = new Date().toISOString()

    const sql = await ensureTables()
    if (sql) {
      await sql`
        INSERT INTO contacts (id, name, email, topic, message, join_waitlist, created_at)
        VALUES (${id}, ${name}, ${email}, ${topic}, ${message}, ${joinWaitlist}, ${createdAt})
      `
      if (joinWaitlist) {
        await sql`
          INSERT INTO waitlist (email, source)
          VALUES (${email}, 'contact-form')
          ON CONFLICT (email) DO NOTHING
        `
      }
    } else {
      // Local development fallback when DATABASE_URL is not set
      const submission: ContactSubmission = {
        id,
        name,
        email,
        topic,
        message,
        joinWaitlist,
        createdAt,
      }
      await appendLocalJson(CONTACTS_FILE, submission)
      if (joinWaitlist) {
        await appendLocalJson(
          WAITLIST_FILE,
          { email, source: 'contact-form', createdAt },
          (existing: any[]) => existing.some((e) => e.email === email)
        )
      }
    }

    // Optional Resend email forwarding when RESEND_API_KEY + CONTACT_TO_EMAIL are configured
    const resendKey = process.env.RESEND_API_KEY
    const emailTo = process.env.CONTACT_TO_EMAIL
    if (resendKey && emailTo) {
      const emailFrom = process.env.EMAIL_FROM || 'Claudetones <onboarding@resend.dev>'
      try {
        await fetch('https://api.resend.com/emails', {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${resendKey}`,
          },
          body: JSON.stringify({
            from: emailFrom,
            to: [emailTo],
            reply_to: email,
            subject: `[Claudetones Contact · ${topic}] from ${name}`,
            text: `From: ${name} <${email}>\nTopic: ${topic}\nWaitlist Opt-In: ${joinWaitlist ? 'Yes' : 'No'}\n\n${message}`,
          }),
          signal: AbortSignal.timeout(4000),
        })
      } catch {}
    }

    return NextResponse.json({
      ok: true,
      id,
      message: 'Message received! Thanks for reaching out — we will get back to you soon.',
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Could not submit your message.' },
      { status: 500 }
    )
  }
}
