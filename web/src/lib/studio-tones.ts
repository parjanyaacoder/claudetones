// Comprehensive catalog of tones, frequencies, and sound synthesis for the Claudetones Studio Composer.
// Inspired by Google Stitch Studio Preview.

import ALL_SOUNDS from './all-sounds.json'

export type ToneCategory =
  | 'all'
  | 'gaming'
  | 'memes'
  | 'synths'
  | 'keys'
  | 'chimes'
  | 'telemetry'
  | 'lofi'
  | 'organic'

export type StudioTone = {
  id: string
  name: string
  subtitle: string
  category: ToneCategory
  tag: string
  frequency: number // in Hz
  waveType: 'sine' | 'triangle' | 'square' | 'sawtooth' | 'fm' | 'noise'
  audioSrc?: string
  duration: number // in ms
  filename?: string
}

export const STUDIO_TONES: StudioTone[] = (ALL_SOUNDS as any[]).map((s) => ({
  id: s.id,
  name: s.name,
  subtitle: s.subtitle,
  category: s.category as ToneCategory,
  tag: s.tag,
  frequency: 440,
  waveType: 'sine' as const,
  audioSrc: s.audioSrc,
  duration: s.duration || 500,
  filename: s.filename,
}))

// The 26 Claude Code Agent Lifecycle Events that a soundpack maps to
export type AgentEvent = {
  id: string
  key: string
  pluginEvent: string
  name: string
  trigger: string
  category: 'core' | 'tools' | 'git' | 'agent' | 'guardrails'
  defaultToneId: string
}

export const AGENT_EVENTS: AgentEvent[] = [
  { id: 'ev-1', key: 'session.start', pluginEvent: 'session_start', name: 'Session Boot', trigger: 'Claude Code CLI launches and connects', category: 'core', defaultToneId: 'tone-1' },
  { id: 'ev-2', key: 'turn.start', pluginEvent: 'reasoning', name: 'Reasoning & Planning', trigger: 'User prompt received, turn reasoning begins', category: 'core', defaultToneId: 'tone-2' },
  { id: 'ev-3', key: 'turn.ponder', pluginEvent: 'long_reasoning', name: 'Deep Architecture Ponder', trigger: 'Turn reasoning duration exceeds 8 seconds', category: 'core', defaultToneId: 'tone-3' },
  { id: 'ev-4', key: 'tool.bash', pluginEvent: 'terminal_command', name: 'Bash Execution', trigger: 'Shell commands executed via Bash tool', category: 'tools', defaultToneId: 'tone-7' },
  { id: 'ev-5', key: 'tool.edit', pluginEvent: 'file_edit', name: 'File Mutation (Edit)', trigger: 'File edits, writes, and unified patch application', category: 'tools', defaultToneId: 'tone-9' },
  { id: 'ev-6', key: 'tool.read', pluginEvent: 'file_read', name: 'File Inspection (Read)', trigger: 'File views, glob directory walks, grep scans', category: 'tools', defaultToneId: 'tone-10' },
  { id: 'ev-7', key: 'tool.search', pluginEvent: 'web_search', name: 'Live Web Search', trigger: 'WebSearch or web fetch query initiated', category: 'tools', defaultToneId: 'tone-19' },
  { id: 'ev-8', key: 'turn.complete', pluginEvent: 'done', name: 'Turn Complete (Success)', trigger: 'Agent finishes turn and presents verified response', category: 'core', defaultToneId: 'tone-13' },
  { id: 'ev-9', key: 'turn.error', pluginEvent: 'error', name: 'Tool Execution Error', trigger: 'Tool execution fails or returns error exit code', category: 'core', defaultToneId: 'tone-27' },
  { id: 'ev-10', key: 'turn.abort', pluginEvent: 'turn_abort', name: 'Turn Aborted', trigger: 'User cancels or interrupts turn (Esc key)', category: 'core', defaultToneId: 'tone-24' },
  { id: 'ev-11', key: 'git.commit', pluginEvent: 'git_commit', name: 'Git Commit Landed', trigger: 'git commit command executed successfully', category: 'git', defaultToneId: 'tone-12' },
  { id: 'ev-12', key: 'git.push', pluginEvent: 'git_push', name: 'Git Push Remote', trigger: 'git push commits transmitted to remote repository', category: 'git', defaultToneId: 'tone-18' },
  { id: 'ev-13', key: 'package.install', pluginEvent: 'package_install', name: 'Package Installation', trigger: 'npm install, pip install, or cargo add completed', category: 'tools', defaultToneId: 'tone-23' },
  { id: 'ev-14', key: 'test.pass', pluginEvent: 'test_pass', name: 'Test Suite Passed', trigger: 'Test runner exits code 0 with all assertions green', category: 'tools', defaultToneId: 'tone-28' },
  { id: 'ev-15', key: 'test.fail', pluginEvent: 'test_fail', name: 'Test Suite Failed', trigger: 'Unit or integration tests fail', category: 'tools', defaultToneId: 'tone-27' },
  { id: 'ev-16', key: 'dangerous_command', pluginEvent: 'dangerous_command', name: 'Destructive Command Guard', trigger: 'rm -rf, DROP TABLE, or force push detected', category: 'guardrails', defaultToneId: 'tone-21' },
  { id: 'ev-17', key: 'security_alert', pluginEvent: 'security_alert', name: 'Secret / Credential Alert', trigger: 'Touching .env files, API keys, or private certs', category: 'guardrails', defaultToneId: 'tone-21' },
  { id: 'ev-18', key: 'subagent.spawn', pluginEvent: 'subagent_spawn', name: 'Subagent Spawned', trigger: 'Task delegation or swarm subagent fork', category: 'agent', defaultToneId: 'tone-18' },
  { id: 'ev-19', key: 'skill.invoke', pluginEvent: 'skill_invoke', name: 'Agent Skill Activated', trigger: 'Specialized SKILL.md capability executed', category: 'agent', defaultToneId: 'tone-14' },
  { id: 'ev-20', key: 'plugin.install', pluginEvent: 'plugin_install', name: 'Plugin Installed', trigger: 'Marketplace plugin added or enabled', category: 'agent', defaultToneId: 'tone-20' },
  { id: 'ev-21', key: 'permission.request', pluginEvent: 'permission_request', name: 'Permission Prompt', trigger: 'Terminal asks user confirmation for command execution', category: 'guardrails', defaultToneId: 'tone-32' },
  { id: 'ev-22', key: 'context.compact', pluginEvent: 'context_compact', name: 'Context Memory Compacted', trigger: 'PreCompact hook or /compact command cleans memory', category: 'agent', defaultToneId: 'tone-23' },
  { id: 'ev-23', key: 'oops', pluginEvent: 'oops', name: 'Hallucination Catch', trigger: '/oops correction command executed', category: 'agent', defaultToneId: 'tone-24' },
  { id: 'ev-24', key: 'mcp.connect', pluginEvent: 'mcp_connect', name: 'MCP Server Connected', trigger: 'Model Context Protocol client initializes', category: 'tools', defaultToneId: 'tone-16' },
  { id: 'ev-25', key: 'mcp.tool_call', pluginEvent: 'mcp_tool_call', name: 'MCP Tool Run', trigger: 'External tool executed via MCP connection', category: 'tools', defaultToneId: 'tone-15' },
  { id: 'ev-26', key: 'tool.call', pluginEvent: 'tool_call', name: 'General Tool Call', trigger: 'Any other Claude Code tool invocation', category: 'tools', defaultToneId: 'tone-30' },
]

// Web Audio API Sound Synthesizer & Player
class StudioSynthEngine {
  private ctx: AudioContext | null = null
  private activeOscillator: OscillatorNode | null = null
  private activeGain: GainNode | null = null
  private activeAudio: HTMLAudioElement | null = null

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
      if (AudioCtx) {
        this.ctx = new AudioCtx()
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {})
    }
    return this.ctx
  }

  playTone(tone: StudioTone, onEnd?: () => void) {
    this.stop()

    // 1. Try real audio clip first if available
    if (tone.audioSrc) {
      try {
        const audio = new Audio(tone.audioSrc)
        this.activeAudio = audio
        audio.volume = 0.85
        audio.onended = () => {
          this.activeAudio = null
          onEnd?.()
        }
        audio.play().catch(() => {
          // Fall back to Web Audio synthesis if audio file cannot play
          this.synthesizeTone(tone, onEnd)
        })
        return
      } catch {
        // Fall back to synth
      }
    }

    this.synthesizeTone(tone, onEnd)
  }

  synthesizeTone(tone: StudioTone, onEnd?: () => void) {
    const ctx = this.getContext()
    if (!ctx) {
      setTimeout(() => onEnd?.(), 300)
      return
    }

    try {
      const now = ctx.currentTime
      const durationSec = Math.max(0.1, tone.duration / 1000)

      const osc = ctx.createOscillator()
      const gain = ctx.createGain()

      // Waveform configuration
      if (tone.waveType === 'fm' || tone.waveType === 'noise') {
        osc.type = 'triangle'
      } else {
        osc.type = tone.waveType
      }

      osc.frequency.setValueAtTime(tone.frequency, now)

      // Slight natural pitch decay for punchy clicks
      if (tone.category === 'keys' || tone.category === 'lofi') {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, tone.frequency * 0.4), now + durationSec)
      } else if (tone.category === 'chimes') {
        // Shimmer vibrato
        osc.frequency.setValueAtTime(tone.frequency, now)
        osc.frequency.linearRampToValueAtTime(tone.frequency * 1.01, now + durationSec * 0.5)
      }

      // Smooth attack-decay envelope
      gain.gain.setValueAtTime(0.001, now)
      gain.gain.exponentialRampToValueAtTime(0.35, now + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec)

      osc.connect(gain)
      gain.connect(ctx.destination)

      osc.start(now)
      osc.stop(now + durationSec)

      this.activeOscillator = osc
      this.activeGain = gain

      osc.onended = () => {
        this.activeOscillator = null
        this.activeGain = null
        onEnd?.()
      }
    } catch (e) {
      console.warn('Web Audio synthesis error:', e)
      setTimeout(() => onEnd?.(), 300)
    }
  }

  stop() {
    if (this.activeAudio) {
      try {
        this.activeAudio.pause()
        this.activeAudio.currentTime = 0
      } catch {}
      this.activeAudio = null
    }

    if (this.activeOscillator) {
      try {
        this.activeOscillator.stop()
      } catch {}
      this.activeOscillator = null
    }
  }
}

export const studioSynth = new StudioSynthEngine()
