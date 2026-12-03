import { NextResponse } from 'next/server'
import { getTelemetryStats, recordEvent, type TelemetrySource } from '@/lib/telemetry-store'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

/**
 * Private admin read endpoint — returns 404 unless a matching TELEMETRY_ADMIN_KEY
 * is supplied via `x-admin-key` or `Authorization: Bearer <key>`.
 */
export async function GET(req: Request) {
  const adminKey = process.env.TELEMETRY_ADMIN_KEY
  const provided =
    req.headers.get('x-admin-key') ||
    req.headers.get('authorization')?.replace(/^Bearer\s+/i, '') ||
    ''

  if (!adminKey || provided !== adminKey) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  try {
    const { searchParams } = new URL(req.url)
    const rawSource = searchParams.get('source')
    const source: TelemetrySource =
      rawSource === 'plugin' || rawSource === 'web' ? rawSource : 'all'

    const stats = await getTelemetryStats(source)
    return NextResponse.json(stats)
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch telemetry' },
      { status: 500 }
    )
  }
}

export async function POST(req: Request) {
  try {
    let body: any = {}
    try {
      body = await req.json()
    } catch {}

    const { event, clip, platform } = body
    if (!event) {
      return NextResponse.json({ error: 'Missing event' }, { status: 400, headers: CORS })
    }

    await recordEvent({
      event: String(event),
      clip: String(clip || 'ring.wav'),
      platform: platform ? String(platform) : undefined,
    })

    return NextResponse.json({ ok: true }, { headers: CORS })
  } catch {
    return NextResponse.json({ ok: false }, { status: 500, headers: CORS })
  }
}
