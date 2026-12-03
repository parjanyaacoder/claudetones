import { NextResponse } from 'next/server'
import { getTelemetryStats, recordEvent, type TelemetrySource } from '@/lib/telemetry-store'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url)
    const rawSource = searchParams.get('source')
    const source: TelemetrySource =
      rawSource === 'plugin' || rawSource === 'web' ? rawSource : 'all'

    const stats = await getTelemetryStats(source)
    return NextResponse.json(stats, { headers: CORS })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to fetch telemetry' },
      { status: 500, headers: CORS }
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

    const result = await recordEvent({
      event: String(event),
      clip: String(clip || 'ring.wav'),
      platform: platform ? String(platform) : undefined,
    })

    return NextResponse.json(result, { headers: CORS })
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Telemetry error' },
      { status: 500, headers: CORS }
    )
  }
}
