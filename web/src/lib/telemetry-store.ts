import { readFile, writeFile, mkdir } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'
import { ensureTables } from '@/lib/db'

export type TelemetrySource = 'all' | 'plugin' | 'web'

export type TelemetryStats = {
  storage: 'neon' | 'local'
  source: TelemetrySource
  totalPlays: number
  pluginPlays: number
  webPlays: number
  todayPlays: number
  topClips: { clip: string; count: number }[]
  topEvents: { event: string; count: number }[]
  eventBreakdown: Record<string, number>
  platformBreakdown: Record<string, number>
}

type LocalStore = {
  // key: `${source}|${event}|${clip}` -> count
  counts: Record<string, number>
  platforms: Record<string, number>
  daily: Record<string, number> // `${YYYY-MM-DD}|${source}` -> count
}

const DATA_DIR = join(process.cwd(), '.data')
const TELEMETRY_FILE = join(DATA_DIR, 'telemetry.json')

let localCache: LocalStore | null = null

async function loadLocalStore(): Promise<LocalStore> {
  if (localCache) return localCache
  try {
    if (existsSync(TELEMETRY_FILE)) {
      const raw = await readFile(TELEMETRY_FILE, 'utf8')
      const parsed = JSON.parse(raw)
      if (parsed && typeof parsed.counts === 'object') {
        localCache = {
          counts: parsed.counts || {},
          platforms: parsed.platforms || {},
          daily: parsed.daily || {},
        }
        return localCache
      }
    }
  } catch {}

  localCache = { counts: {}, platforms: {}, daily: {} }
  return localCache
}

async function saveLocalStore(store: LocalStore): Promise<void> {
  try {
    if (!existsSync(DATA_DIR)) {
      await mkdir(DATA_DIR, { recursive: true })
    }
    await writeFile(TELEMETRY_FILE, JSON.stringify(store, null, 2), 'utf8')
  } catch {}
}

function normalizeClip(raw: string): string {
  return String(raw || 'ring.wav')
    .trim()
    .replace(/^\/?sounds\//, '')
    .slice(0, 160) || 'ring.wav'
}

function normalizeEvent(raw: string): string {
  return String(raw || 'unknown')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_:-]/g, '')
    .slice(0, 60) || 'unknown'
}

function normalizePlatform(raw?: string): string {
  const cleaned = String(raw || 'unknown')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '')
    .slice(0, 32)
  return cleaned || 'unknown'
}

export async function recordEvent(data: {
  event: string
  clip: string
  platform?: string
}): Promise<{ ok: boolean; storage: 'neon' | 'local'; source: 'plugin' | 'web'; clip: string; event: string }> {
  const event = normalizeEvent(data.event)
  const clip = normalizeClip(data.clip)
  const platform = normalizePlatform(data.platform)
  const source: 'plugin' | 'web' = platform === 'web' ? 'web' : 'plugin'

  const sql = await ensureTables()
  if (sql) {
    await Promise.all([
      sql`
        INSERT INTO sound_leaderboard (clip, event, source, play_count, last_played_at)
        VALUES (${clip}, ${event}, ${source}, 1, NOW())
        ON CONFLICT (clip, event, source)
        DO UPDATE SET
          play_count = sound_leaderboard.play_count + 1,
          last_played_at = NOW()
      `,
      sql`
        INSERT INTO sound_plays_daily (day, source, platform, play_count)
        VALUES (CURRENT_DATE, ${source}, ${platform}, 1)
        ON CONFLICT (day, source, platform)
        DO UPDATE SET
          play_count = sound_plays_daily.play_count + 1
      `,
    ])

    return { ok: true, storage: 'neon', source, clip, event }
  }

  // Local dev fallback when DATABASE_URL is not configured
  const store = await loadLocalStore()
  const key = `${source}|${event}|${clip}`
  store.counts[key] = (store.counts[key] || 0) + 1
  store.platforms[platform] = (store.platforms[platform] || 0) + 1
  const today = new Date().toISOString().slice(0, 10)
  const dayKey = `${today}|${source}`
  store.daily[dayKey] = (store.daily[dayKey] || 0) + 1
  await saveLocalStore(store)

  return { ok: true, storage: 'local', source, clip, event }
}

export async function getTelemetryStats(source: TelemetrySource = 'all'): Promise<TelemetryStats> {
  const sql = await ensureTables()

  if (sql) {
    const [totalsRows, todayRows, topClipsRows, eventRows, platformRows] = await Promise.all([
      sql`
        SELECT source, COALESCE(SUM(play_count), 0)::bigint AS total
        FROM sound_leaderboard
        GROUP BY source
      `,
      source === 'all'
        ? sql`
            SELECT COALESCE(SUM(play_count), 0)::bigint AS today
            FROM sound_plays_daily
            WHERE day = CURRENT_DATE
          `
        : sql`
            SELECT COALESCE(SUM(play_count), 0)::bigint AS today
            FROM sound_plays_daily
            WHERE day = CURRENT_DATE AND source = ${source}
          `,
      source === 'all'
        ? sql`
            SELECT clip, SUM(play_count)::bigint AS count
            FROM sound_leaderboard
            GROUP BY clip
            ORDER BY count DESC
            LIMIT 25
          `
        : sql`
            SELECT clip, SUM(play_count)::bigint AS count
            FROM sound_leaderboard
            WHERE source = ${source}
            GROUP BY clip
            ORDER BY count DESC
            LIMIT 25
          `,
      source === 'all'
        ? sql`
            SELECT event, SUM(play_count)::bigint AS count
            FROM sound_leaderboard
            GROUP BY event
            ORDER BY count DESC
          `
        : sql`
            SELECT event, SUM(play_count)::bigint AS count
            FROM sound_leaderboard
            WHERE source = ${source}
            GROUP BY event
            ORDER BY count DESC
          `,
      sql`
        SELECT platform, SUM(play_count)::bigint AS count
        FROM sound_plays_daily
        GROUP BY platform
        ORDER BY count DESC
      `,
    ])

    let pluginPlays = 0
    let webPlays = 0
    for (const row of totalsRows) {
      if (row.source === 'plugin') pluginPlays = Number(row.total || 0)
      if (row.source === 'web') webPlays = Number(row.total || 0)
    }

    const totalPlays =
      source === 'plugin' ? pluginPlays : source === 'web' ? webPlays : pluginPlays + webPlays
    const todayPlays = Number(todayRows[0]?.today || 0)

    const topClips = topClipsRows.map((r) => ({
      clip: String(r.clip),
      count: Number(r.count || 0),
    }))

    const topEvents = eventRows.map((r) => ({
      event: String(r.event),
      count: Number(r.count || 0),
    }))

    const eventBreakdown: Record<string, number> = {}
    for (const ev of topEvents) {
      eventBreakdown[ev.event] = ev.count
    }

    const platformBreakdown: Record<string, number> = {}
    for (const row of platformRows) {
      platformBreakdown[String(row.platform)] = Number(row.count || 0)
    }

    return {
      storage: 'neon',
      source,
      totalPlays,
      pluginPlays,
      webPlays,
      todayPlays,
      topClips,
      topEvents,
      eventBreakdown,
      platformBreakdown,
    }
  }

  // Local dev fallback
  const store = await loadLocalStore()
  let pluginPlays = 0
  let webPlays = 0
  const clipMap: Record<string, number> = {}
  const eventMap: Record<string, number> = {}

  for (const [key, count] of Object.entries(store.counts)) {
    const [src, ev, clip] = key.split('|')
    if (src === 'plugin') pluginPlays += count
    if (src === 'web') webPlays += count
    if (source !== 'all' && src !== source) continue
    if (clip) clipMap[clip] = (clipMap[clip] || 0) + count
    if (ev) eventMap[ev] = (eventMap[ev] || 0) + count
  }

  const today = new Date().toISOString().slice(0, 10)
  const todayPlays =
    source === 'all'
      ? (store.daily[`${today}|plugin`] || 0) + (store.daily[`${today}|web`] || 0)
      : store.daily[`${today}|${source}`] || 0

  const topClips = Object.entries(clipMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 25)
    .map(([clip, count]) => ({ clip, count }))

  const topEvents = Object.entries(eventMap)
    .sort((a, b) => b[1] - a[1])
    .map(([event, count]) => ({ event, count }))

  return {
    storage: 'local',
    source,
    totalPlays: source === 'plugin' ? pluginPlays : source === 'web' ? webPlays : pluginPlays + webPlays,
    pluginPlays,
    webPlays,
    todayPlays,
    topClips,
    topEvents,
    eventBreakdown: eventMap,
    platformBreakdown: { ...store.platforms },
  }
}
