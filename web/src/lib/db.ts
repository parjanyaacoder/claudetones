import { neon, type NeonQueryFunction } from '@neondatabase/serverless'

let _sql: NeonQueryFunction<false, false> | null = null
let _tablesReady: Promise<void> | null = null

/**
 * Lazy, build-time safe Neon Postgres client.
 * Returns null when DATABASE_URL / POSTGRES_URL is not configured (e.g., local dev without DB).
 */
export function getSql(): NeonQueryFunction<false, false> | null {
  const connectionString = process.env.DATABASE_URL || process.env.POSTGRES_URL
  if (!connectionString) return null
  if (!_sql) {
    _sql = neon(connectionString)
  }
  return _sql
}

/**
 * Idempotently creates `waitlist`, `contacts`, `sound_leaderboard`, and `sound_plays_daily`
 * tables on first request. Safe to call on every serverless cold start.
 */
export async function ensureTables(): Promise<NeonQueryFunction<false, false> | null> {
  const sql = getSql()
  if (!sql) return null

  if (!_tablesReady) {
    _tablesReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS waitlist (
          id BIGSERIAL PRIMARY KEY,
          email TEXT NOT NULL UNIQUE,
          source TEXT NOT NULL DEFAULT 'waitlist-page',
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS contacts (
          id TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          email TEXT NOT NULL,
          topic TEXT NOT NULL,
          message TEXT NOT NULL,
          join_waitlist BOOLEAN NOT NULL DEFAULT FALSE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS sound_leaderboard (
          clip TEXT NOT NULL,
          event TEXT NOT NULL,
          source TEXT NOT NULL DEFAULT 'plugin',
          play_count BIGINT NOT NULL DEFAULT 0,
          last_played_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          PRIMARY KEY (clip, event, source)
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS sound_plays_daily (
          day DATE NOT NULL,
          source TEXT NOT NULL DEFAULT 'plugin',
          platform TEXT NOT NULL DEFAULT 'unknown',
          play_count BIGINT NOT NULL DEFAULT 0,
          PRIMARY KEY (day, source, platform)
        )
      `
      await sql`
        CREATE TABLE IF NOT EXISTS sound_packs (
          code TEXT PRIMARY KEY,
          name TEXT NOT NULL,
          author TEXT NOT NULL DEFAULT 'community-dev',
          events JSONB NOT NULL,
          install_count BIGINT NOT NULL DEFAULT 0,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_installed_at TIMESTAMPTZ
        )
      `
    })().catch((err) => {
      _tablesReady = null
      throw err
    })
  }

  await _tablesReady
  return sql
}
