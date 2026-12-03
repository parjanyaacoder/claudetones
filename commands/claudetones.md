---
description: Control Claudetones audio playback (mute, unmute, pause, play, stop, status, test)
argument-hint: "[mute|unmute|pause|play|stop|status|test <event>|log|clear-log|help]"
allowed-tools: Bash
---

Execute the Claudetones playback controller for the user's arguments (`$ARGUMENTS`) by running this single Bash command immediately (do not inspect other files first):

```bash
DISPATCH="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/hooks/dispatch.mjs}"
if [ ! -f "$DISPATCH" ]; then
  DISPATCH="$(ls -t "$HOME"/.claude/plugins/cache/claudetones/claudetones/*/hooks/dispatch.mjs "$HOME"/.claude/plugins/marketplaces/claudetones/hooks/dispatch.mjs 2>/dev/null | head -n 1)"
fi
node "$DISPATCH" --cmd $ARGUMENTS
```

Reply with the exact status line returned by the command.

### Supported Arguments
- *(empty)* — Toggle mute on/off
- `mute` / `off` — Mute all hook sounds
- `unmute` / `on` — Unmute and resume hook sounds
- `pause` — Pause sound playback
- `play` / `resume` — Resume sound playback
- `stop` — Stop currently playing audio and pause
- `status` — Show current mute/pause state
- `test [event]` — Audition any of the 26 events (e.g. `done`, `error`, `mcp_connect`, `subagent_spawn`)
- `log` — Inspect recent playback & concurrency arbitration logs
- `clear-log` — Clear the local telemetry log
- `help` — Show command usage
