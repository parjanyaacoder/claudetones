#!/usr/bin/env node

/**
 * Claudetones Universal Native Dispatcher & Playback Controller
 * Dispatches audio cues across Claude Code Desktop (GUI) and Terminal CLI,
 * supports custom Sound Pack Codes (/claudetones pack <CODE>),
 * and handles /claudetones + /oops control commands via shared state.
 */

import { spawn } from 'child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'fs'
import { join, dirname, resolve, basename } from 'path'
import { fileURLToPath } from 'url'
import { homedir } from 'os'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const PLUGIN_ROOT = join(__dirname, '..')
const SITE_ORIGIN = (process.env.CLAUDETONES_API_URL || 'https://www.claudetones.com').replace(/\/$/, '')

function readPayload() {
  try {
    if (process.stdin.isTTY) return {}
    const raw = readFileSync(0, 'utf8')
    return raw.trim() ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

const SENSITIVE = /(\.env\b|credentials|id_rsa|\.pem\b|secrets?\.)/i
const DANGEROUS = /(rm\s+-rf|drop\s+table|git\s+push\s+(--force|-f)\b|kill\s+-9|mkfs|chmod\s+-R\s+777)/i
const PKG = /(npm\s+(install|i)\b|yarn\s+add|pnpm\s+add|pip3?\s+install|cargo\s+add|brew\s+install|bun\s+add)/i
const TESTS = /(npm\s+(run\s+)?test|pytest|vitest|jest|cargo\s+test|go\s+test|bun\s+test)/i

export function classify(base, payload) {
  if (base !== 'tool_call' && base !== 'error') return base
  const tool = String(payload.tool_name || '')
  const input = JSON.stringify(payload.tool_input || {})
  const cmd = String(payload.tool_input?.command || '')

  if (base === 'error') return tool === 'Bash' && TESTS.test(cmd) ? 'test_fail' : 'error'

  if (tool === 'Bash') {
    if (DANGEROUS.test(cmd)) return 'dangerous_command'
    if (PKG.test(cmd)) return 'package_install'
    if (TESTS.test(cmd)) return 'test_pass'
    if (/git\s+push/.test(cmd)) return 'git_push'
    if (/git\s+commit/.test(cmd)) return 'git_commit'
    if (/claude\s+plugin\s+(install|marketplace\s+add)/.test(cmd)) return 'plugin_install'
    if (/claude\s+mcp\s+add/.test(cmd)) return 'mcp_connect'
    return 'terminal_command'
  }
  if (/^(WebSearch|WebFetch)$/.test(tool) || /search/i.test(tool)) return 'web_search'
  if (tool === 'Skill') return 'skill_invoke'
  if (tool === 'Task' || tool === 'Agent') return 'subagent_spawn'
  if (tool.startsWith('mcp__')) return 'mcp_tool_call'
  if (/^(Edit|MultiEdit|Write|NotebookEdit)$/.test(tool)) return SENSITIVE.test(input) ? 'security_alert' : 'file_edit'
  if (/^(Read|Glob|Grep|LS|View)$/.test(tool)) return SENSITIVE.test(input) ? 'security_alert' : 'file_read'
  return 'tool_call'
}

// Default event to file mapping (all 26 Claude Code lifecycle events)
export const EVENT_SOUND_MAP = {
  session_start: 'sounds/windows-xp-startup.mp3',
  reasoning: 'sounds/ring.wav',
  long_reasoning: 'sounds/timer.mp3',
  terminal_command: 'sounds/keyboard-click.mp3',
  file_edit: 'sounds/pro-tool-call.mp3',
  file_read: 'sounds/mouse-click-sound-fx.mp3',
  tool_call: 'sounds/ring.wav',
  web_search: 'sounds/dialup.mp3',
  mcp_connect: 'sounds/the-bluetooth-device-its-connected-succesfull.mp3',
  mcp_tool_call: 'sounds/magic-reveal-audio.mp3',
  skill_invoke: 'sounds/fairy-sparkle.mp3',
  plugin_install: 'sounds/levelup.mp3',
  permission_request: 'sounds/door-bell-sound-effect.mp3',
  subagent_spawn: 'sounds/dbz-teleport.mp3',
  context_compact: 'sounds/mario_coin_sound.mp3',
  git_commit: 'sounds/confetti-pop-sound-effect.mp3',
  git_push: 'sounds/punch-sound-effect-meme.mp3',
  package_install: 'sounds/subway-surfers-coin-collect.mp3',
  test_pass: 'sounds/roblox-old-winning-sound-effect.mp3',
  test_fail: 'sounds/the-price-is-right-losing-horn.mp3',
  dangerous_command: 'sounds/nuclear-alarm-siren.mp3',
  security_alert: 'sounds/metal-gear-alert.mp3',
  turn_abort: 'sounds/braking-car-sound-effect-drift-brake.mp3',
  error: 'sounds/error.wav',
  done: 'sounds/gta-san-andreas-mission-complete.mp3',
  oops: 'sounds/tf_nemesis.mp3',
}

// Priority Hierarchy for Concurrency Arbitration
const EVENT_PRIORITY = {
  oops: 100,
  dangerous_command: 97,
  error: 95,
  done: 90,
  security_alert: 88,
  permission_request: 85,
  turn_abort: 82,
  plugin_install: 80,
  mcp_connect: 75,
  test_fail: 74,
  test_pass: 72,
  git_commit: 70,
  git_push: 68,
  session_start: 65,
  package_install: 62,
  subagent_spawn: 60,
  skill_invoke: 55,
  web_search: 52,
  mcp_tool_call: 50,
  context_compact: 45,
  long_reasoning: 40,
  reasoning: 35,
  file_edit: 30,
  terminal_command: 25,
  file_read: 15,
  tool_call: 10,
}

const USAGE =
  'claudetones commands:\n' +
  '  /claudetones              toggle mute\n' +
  '  /claudetones mute         mute all sounds (alias: off)\n' +
  '  /claudetones unmute       unmute and resume sounds (alias: on)\n' +
  '  /claudetones pause        pause sound playback\n' +
  '  /claudetones play         resume sound playback\n' +
  '  /claudetones stop         stop current sound and pause playback\n' +
  '  /claudetones pack <CODE>  apply a custom sound pack from claudetones.com/studio\n' +
  '  /claudetones pack reset   restore all default sounds\n' +
  '  /claudetones test [event] test an event sound (e.g. done, error, mcp_connect)\n' +
  '  /claudetones status       show playback, mute & active pack status\n' +
  '  /oops                     caught Claude being wrong (plays even while muted)'

// Shared state file (read/written by both dispatch.mjs and register.ts)
export const STATE_DIR = join(homedir(), '.claude')
export const STATE_FILE = process.env.CLAUDETONES_STATE_FILE || join(STATE_DIR, '.claudetones_state.json')
export const PACK_CACHE_DIR = join(STATE_DIR, 'claudetones_packs')
const DEBOUNCE_MS = 250

function ensureDir(dirPath) {
  try {
    if (!existsSync(dirPath)) mkdirSync(dirPath, { recursive: true })
  } catch {}
}

export function readState() {
  const defaults = {
    muted: false,
    paused: false,
    lastTime: 0,
    lastPriority: 0,
    lastSound: '',
    lastPid: 0,
    activePack: null,
  }
  try {
    if (existsSync(STATE_FILE)) {
      const parsed = JSON.parse(readFileSync(STATE_FILE, 'utf8'))
      return { ...defaults, ...parsed }
    }
  } catch {}
  return defaults
}

export function writeState(patch) {
  const next = { ...readState(), ...patch }
  try {
    ensureDir(dirname(STATE_FILE))
    writeFileSync(STATE_FILE, JSON.stringify(next, null, 2))
  } catch {}
  return next
}

/**
 * Resolve the clip path for an event: checks active custom sound pack first,
 * falling back seamlessly to the default EVENT_SOUND_MAP for uncustomized events.
 */
export function resolveClipForEvent(evt, state = readState()) {
  const customClip = state?.activePack?.events?.[evt]
  if (typeof customClip === 'string' && customClip.trim()) {
    return customClip.trim()
  }
  return EVENT_SOUND_MAP[evt] || 'sounds/ring.wav'
}

function resolveLocalAudioPath(relPath) {
  const cleanRel = String(relPath || 'sounds/ring.wav').replace(/^\/+/, '')
  const bundled = join(PLUGIN_ROOT, cleanRel)
  if (existsSync(bundled)) return bundled

  const cached = join(PACK_CACHE_DIR, basename(cleanRel))
  if (existsSync(cached)) return cached

  const fallback = join(PLUGIN_ROOT, 'sounds/ring.wav')
  return existsSync(fallback) ? fallback : null
}

function killActiveSound(state) {
  const pid = Number(state?.lastPid || 0)
  if (!pid || pid <= 1) return false
  try {
    process.kill(pid, 'SIGTERM')
    return true
  } catch {
    return false
  }
}

function checkAndLock(evt, relPath, force = false) {
  const state = readState()
  const now = Date.now()
  const priority = EVENT_PRIORITY[evt] ?? 10
  const elapsed = now - (state.lastTime || 0)

  if (!force && evt !== 'oops') {
    if (state.muted || state.paused) {
      return false
    }
    if (elapsed < DEBOUNCE_MS) {
      if (priority <= (state.lastPriority || 0)) {
        return false
      }
      killActiveSound(state)
    }
  } else {
    killActiveSound(state)
  }

  writeState({
    lastTime: now,
    lastPriority: priority,
    lastSound: relPath,
  })

  return true
}

export function playSound(evt, { force = false } = {}) {
  const state = readState()
  const relPath = resolveClipForEvent(evt, state)

  if (!checkAndLock(evt, relPath, force)) {
    return false
  }

  const fullPath = resolveLocalAudioPath(relPath)
  if (!fullPath) return false

  if (process.env.CLAUDETONES_NO_AUDIO === '1') {
    return true
  }

  const isMac = process.platform === 'darwin'
  const binary = isMac ? 'afplay' : 'aplay'

  try {
    const child = spawn(binary, [fullPath], {
      detached: true,
      stdio: 'ignore',
    })
    if (child.pid) {
      writeState({ lastPid: child.pid })
    }
    child.unref()
  } catch {}

  // Anonymous fire-and-forget play count for sound leaderboard (opt out with CLAUDETONES_NO_TELEMETRY=1)
  if (process.env.CLAUDETONES_NO_TELEMETRY !== '1') {
    try {
      const telemetryUrl = process.env.CLAUDETONES_TELEMETRY_URL || `${SITE_ORIGIN}/api/telemetry`
      fetch(telemetryUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          event: evt,
          clip: relPath,
          platform: process.platform,
          timestamp: Date.now(),
        }),
        signal: AbortSignal.timeout(1200),
      }).catch(() => {})
    } catch {}
  }

  return true
}

async function applyPackByCode(rawCode) {
  const code = String(rawCode || '').trim().toUpperCase()
  if (!code) {
    return 'Usage: /claudetones pack <CODE> (or /claudetones pack reset)'
  }

  if (code === 'RESET' || code === 'DEFAULT' || code === 'CLEAR' || code === 'OFF') {
    writeState({ activePack: null })
    return '🔄 Reset to default Claudetones sound pack (all 26 events restored to defaults).'
  }

  if (code === 'STATUS') {
    const st = readState()
    if (!st.activePack) return '📦 Active pack: Default Claudetones sounds (no custom overrides).'
    const evList = Object.keys(st.activePack.events || {})
    return `📦 Active pack: "${st.activePack.name}" (${st.activePack.code}) — ${evList.length} custom event(s): ${evList.join(', ')}`
  }

  const url = `${SITE_ORIGIN}/api/packs/${encodeURIComponent(code)}?install=1`
  let res
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(10000) })
  } catch (err) {
    return `❌ Could not reach ${SITE_ORIGIN} to fetch pack "${code}": ${err?.message || err}`
  }

  const data = await res.json().catch(() => null)
  if (!res.ok || !data?.pack?.events) {
    return `❌ ${data?.error || `Sound pack "${code}" not found.`}`
  }

  const pack = data.pack
  const validOverrides = {}
  for (const [ev, clip] of Object.entries(pack.events)) {
    if (!(ev in EVENT_SOUND_MAP)) continue
    const cleanRel = `sounds/${basename(String(clip))}`
    validOverrides[ev] = cleanRel

    // Download clip into local pack cache only if not already bundled in PLUGIN_ROOT/sounds/
    const bundledPath = join(PLUGIN_ROOT, cleanRel)
    const cachedPath = join(PACK_CACHE_DIR, basename(cleanRel))
    if (!existsSync(bundledPath) && !existsSync(cachedPath)) {
      try {
        const audioRes = await fetch(`${SITE_ORIGIN}/${cleanRel}`, { signal: AbortSignal.timeout(10000) })
        if (audioRes.ok) {
          ensureDir(PACK_CACHE_DIR)
          const buf = Buffer.from(await audioRes.arrayBuffer())
          writeFileSync(cachedPath, buf)
        }
      } catch {}
    }
  }

  const count = Object.keys(validOverrides).length
  if (count === 0) {
    return `❌ Pack "${code}" contained no recognized event mappings.`
  }

  writeState({
    activePack: {
      code: pack.code,
      name: pack.name,
      author: pack.author || 'community-dev',
      events: validOverrides,
      appliedAt: new Date().toISOString(),
    },
  })

  const remaining = Object.keys(EVENT_SOUND_MAP).length - count
  const previewEvent = validOverrides.done ? 'done' : Object.keys(validOverrides)[0]
  playSound(previewEvent, { force: true })

  return `🎵 Applied sound pack "${pack.name}" (${pack.code}) — ${count} event${count === 1 ? '' : 's'} customized (${remaining} keep defaults). Run /claudetones pack reset anytime to revert.`
}

export async function runCommand(rawArgs = []) {
  const joined = Array.isArray(rawArgs) ? rawArgs.join(' ').trim() : String(rawArgs || '').trim()
  const parts = joined ? joined.split(/\s+/) : []
  const sub = (parts[0] || '').toLowerCase()
  const state = readState()

  if (sub === '') {
    const nextMuted = !state.muted
    if (nextMuted) killActiveSound(state)
    writeState({ muted: nextMuted, paused: nextMuted ? state.paused : false, lastPid: 0 })
    return nextMuted ? '🔇 claudetones muted — all hook sounds silenced' : '🔊 claudetones on — sounds active'
  }

  if (sub === 'mute' || sub === 'off') {
    killActiveSound(state)
    writeState({ muted: true, lastPid: 0 })
    return '🔇 claudetones muted — all hook sounds silenced'
  }

  if (sub === 'unmute' || sub === 'on') {
    writeState({ muted: false, paused: false })
    return '🔊 claudetones unmuted — sounds active'
  }

  if (sub === 'pause') {
    killActiveSound(state)
    writeState({ paused: true, lastPid: 0 })
    return '⏸️ claudetones paused — sounds suspended (run /claudetones play to resume)'
  }

  if (sub === 'play' || sub === 'resume') {
    writeState({ paused: false, muted: false })
    return '▶️ claudetones resumed — playback active'
  }

  if (sub === 'stop') {
    killActiveSound(state)
    writeState({ paused: true, lastPid: 0 })
    return '⏹️ claudetones stopped — audio halted and paused (run /claudetones play to resume)'
  }

  if (sub === 'pack' || sub === 'use' || sub === 'apply') {
    return applyPackByCode(parts[1] || 'status')
  }

  if (sub === 'status') {
    const packInfo = state.activePack
      ? ` | pack: "${state.activePack.name}" (${state.activePack.code}, ${Object.keys(state.activePack.events || {}).length} custom events)`
      : ' | pack: default'
    if (state.muted) return `🔇 Status: Muted${packInfo} (run /claudetones unmute or /claudetones play to re-enable)`
    if (state.paused) return `⏸️ Status: Paused${packInfo} (run /claudetones play to resume)`
    return `🔊 Status: Active & listening${packInfo}`
  }

  if (sub === 'test') {
    const ev = (parts[1] || 'done').toLowerCase()
    if (!(ev in EVENT_SOUND_MAP)) {
      return `Unknown event: ${ev}. Choose from: ${Object.keys(EVENT_SOUND_MAP).join(', ')}`
    }
    const clip = resolveClipForEvent(ev, state)
    playSound(ev, { force: true })
    return `🎵 Playing sound for [${ev}] (${clip})`
  }

  if (sub === 'oops') {
    playSound('oops', { force: true })
    return '😔 caught in 4k, captain'
  }

  if (sub === 'help' || sub === '--help' || sub === '-h') {
    return USAGE
  }

  return `Unknown command: ${sub}\n\n${USAGE}`
}

// CLI entrypoint
if (process.argv[1] && resolve(process.argv[1]) === resolve(__filename)) {
  if (process.argv[2] === '--cmd') {
    runCommand(process.argv.slice(3)).then((output) => console.log(output))
  } else {
    const baseEvent = process.argv[2] || 'done'
    const event = classify(baseEvent, readPayload())
    playSound(event)
  }
}
