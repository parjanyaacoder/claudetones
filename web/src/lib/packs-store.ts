import { randomInt } from 'node:crypto'
import { readFile, writeFile, mkdir } from 'fs/promises'
import { existsSync } from 'fs'
import { join } from 'path'
import { ensureTables } from '@/lib/db'

export const VALID_PLUGIN_EVENTS = new Set([
  'session_start',
  'reasoning',
  'long_reasoning',
  'terminal_command',
  'file_edit',
  'file_read',
  'tool_call',
  'web_search',
  'mcp_connect',
  'mcp_tool_call',
  'skill_invoke',
  'plugin_install',
  'permission_request',
  'subagent_spawn',
  'context_compact',
  'git_commit',
  'git_push',
  'package_install',
  'test_pass',
  'test_fail',
  'dangerous_command',
  'security_alert',
  'turn_abort',
  'error',
  'done',
  'oops',
])

export type SoundPackRecord = {
  code: string
  name: string
  author: string
  events: Record<string, string>
  installCount: number
  createdAt: string
}

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const DATA_DIR = join(process.cwd(), '.data')
const PACKS_FILE = join(DATA_DIR, 'packs.json')

function generatePackCode(packName: string): string {
  const prefix =
    packName
      .toUpperCase()
      .replace(/[^A-Z0-9]+/g, '')
      .slice(0, 6) || 'PACK'
  const suffix = Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join('')
  return `${prefix}-${suffix}`
}

export function validateAndSanitizeEventsMap(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Invalid events payload: expected an object mapping event keys to sound clips.')
  }
  const clean: Record<string, string> = {}
  for (const [ev, clipVal] of Object.entries(raw as Record<string, unknown>)) {
    const key = String(ev).trim().toLowerCase()
    if (!VALID_PLUGIN_EVENTS.has(key)) {
      throw new Error(`Invalid event key: "${key}".`)
    }
    const rawStr = String(clipVal ?? '').trim()
    const rawClip = rawStr.replace(/^\/?sounds\//, '')
    if (
      !rawClip ||
      rawClip.includes('..') ||
      rawClip.includes('/') ||
      rawClip.includes('\\') ||
      rawClip.includes('\0')
    ) {
      throw new Error(`Invalid sound clip filename for event "${key}".`)
    }
    if (!/\.(mp3|wav|ogg|m4a)$/i.test(rawClip)) {
      throw new Error(`Unsupported audio format for event "${key}". Expected .mp3, .wav, .ogg, or .m4a.`)
    }
    clean[key] = `sounds/${rawClip}`
  }
  if (Object.keys(clean).length === 0) {
    throw new Error('Select at least 1 event sound before generating a pack code.')
  }
  return clean
}

export function sanitizeEventsMap(raw: unknown): Record<string, string> {
  try {
    return validateAndSanitizeEventsMap(raw)
  } catch {
    return {}
  }
}

async function loadLocalPacks(): Promise<Record<string, SoundPackRecord>> {
  try {
    if (existsSync(PACKS_FILE)) {
      const parsed = JSON.parse(await readFile(PACKS_FILE, 'utf8'))
      if (parsed && typeof parsed === 'object') return parsed
    }
  } catch {}
  return {}
}

async function saveLocalPacks(packs: Record<string, SoundPackRecord>): Promise<void> {
  try {
    if (!existsSync(DATA_DIR)) await mkdir(DATA_DIR, { recursive: true })
    await writeFile(PACKS_FILE, JSON.stringify(packs, null, 2), 'utf8')
  } catch {}
}

export async function createSoundPack(input: {
  name: string
  author?: string
  events: Record<string, string>
}): Promise<SoundPackRecord> {
  const name =
    String(input.name || 'custom-pack')
      .trim()
      .slice(0, 48) || 'custom-pack'
  const author =
    String(input.author || 'community-dev')
      .trim()
      .slice(0, 40) || 'community-dev'
  const events = validateAndSanitizeEventsMap(input.events)

  const sql = await ensureTables()
  if (sql) {
    for (let attempt = 0; attempt < 5; attempt++) {
      const code = generatePackCode(name)
      const rows = await sql`
        INSERT INTO sound_packs (code, name, author, events)
        VALUES (${code}, ${name}, ${author}, ${JSON.stringify(events)}::jsonb)
        ON CONFLICT (code) DO NOTHING
        RETURNING code, name, author, events, install_count, created_at
      `
      if (rows.length > 0) {
        const r = rows[0]
        return {
          code: String(r.code),
          name: String(r.name),
          author: String(r.author),
          events: typeof r.events === 'string' ? JSON.parse(r.events) : (r.events as Record<string, string>),
          installCount: Number(r.install_count || 0),
          createdAt: new Date(r.created_at).toISOString(),
        }
      }
    }
    throw new Error('Could not generate a unique pack code. Please try again.')
  }

  // Local dev fallback
  const packs = await loadLocalPacks()
  const code = generatePackCode(name)
  const record: SoundPackRecord = {
    code,
    name,
    author,
    events,
    installCount: 0,
    createdAt: new Date().toISOString(),
  }
  packs[code] = record
  await saveLocalPacks(packs)
  return record
}

export async function getSoundPack(
  rawCode: string,
  options: { incrementInstall?: boolean } = {}
): Promise<SoundPackRecord | null> {
  const code = String(rawCode || '').trim().toUpperCase()
  if (!/^[A-Z0-9-]{4,20}$/.test(code)) return null

  const sql = await ensureTables()
  if (sql) {
    const rows = options.incrementInstall
      ? await sql`
          UPDATE sound_packs
          SET install_count = install_count + 1,
              last_installed_at = NOW()
          WHERE code = ${code}
          RETURNING code, name, author, events, install_count, created_at
        `
      : await sql`
          SELECT code, name, author, events, install_count, created_at
          FROM sound_packs
          WHERE code = ${code}
        `

    if (rows.length === 0) return null
    const r = rows[0]
    return {
      code: String(r.code),
      name: String(r.name),
      author: String(r.author),
      events: typeof r.events === 'string' ? JSON.parse(r.events) : (r.events as Record<string, string>),
      installCount: Number(r.install_count || 0),
      createdAt: new Date(r.created_at).toISOString(),
    }
  }

  // Local dev fallback
  const packs = await loadLocalPacks()
  const found = packs[code]
  if (!found) return null
  if (options.incrementInstall) {
    found.installCount = (found.installCount || 0) + 1
    await saveLocalPacks(packs)
  }
  return found
}
