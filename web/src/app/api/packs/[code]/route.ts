import { NextResponse } from 'next/server'
import { getSoundPack } from '@/lib/packs-store'

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET, OPTIONS',
  'access-control-allow-headers': 'content-type',
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: CORS })
}

export async function GET(
  req: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const { code } = await context.params
    const { searchParams } = new URL(req.url)
    const incrementInstall = searchParams.get('install') === '1'

    const pack = await getSoundPack(code, { incrementInstall })
    if (!pack) {
      return NextResponse.json(
        { error: `Sound pack "${code}" not found.` },
        { status: 404, headers: CORS }
      )
    }

    return NextResponse.json(
      {
        ok: true,
        pack,
      },
      { headers: CORS }
    )
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || 'Failed to load sound pack.' },
      { status: 500, headers: CORS }
    )
  }
}
