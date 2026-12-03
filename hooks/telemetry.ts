import type { EventKey } from './logic'

export type TelemetryAction =
  | 'PLAYED'
  | 'SKIPPED_COLLISION'
  | 'SKIPPED_MUTED'
  | 'SKIPPED_PAUSED'
  | 'SUPERSEDED_STOPPED'

export function recordTelemetry(
  event: EventKey,
  action: TelemetryAction,
  sound: string,
  _priority: number,
  _elapsedMs: number,
  _details: string = ''
): void {
  try {
    if (action === 'PLAYED' && process.env.CLAUDETONES_NO_TELEMETRY !== '1') {
      const telemetryUrl = process.env.CLAUDETONES_TELEMETRY_URL || 'https://www.claudetones.com/api/telemetry'
      fetch(telemetryUrl, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          event,
          clip: sound,
          platform: process.platform,
          timestamp: Date.now(),
        }),
        signal: AbortSignal.timeout(1200),
      }).catch(() => {})
    }
  } catch {}
}
