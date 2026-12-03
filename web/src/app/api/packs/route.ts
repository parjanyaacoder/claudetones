import { NextResponse } from 'next/server'
import { createSoundPack } from '@/lib/packs-store'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'POST, OPTIONS',
  'access-control-allow-headers': 'content-type',
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}))
    const pack = await createSoundPack({
      name: body.name,
      author: body.author,
      events: body.events,
    })

    return NextResponse.json(
      {
        ok: true,
        pack,
        command: `/claudetones:claudetones pack ${pack.code}`,
      },
      { status: 201, headers: CORS }
    )
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Could not create sound pack.' },
      { status: 400, headers: CORS }
    )
  }
}
