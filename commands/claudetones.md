---
description: Control Claudetones audio playback and custom sound packs (pack, mute, unmute, pause, play, stop, status, test)
argument-hint: "[pack <CODE>|pack reset|mute|unmute|pause|play|stop|status|test <event>|help]"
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
- `pack <CODE>` — Apply a custom sound pack created on `claudetones.com/studio` (only customized events are overridden; untouched events keep defaults)
- `pack reset` — Restore all 26 events to default sounds
- `pack status` — Show currently active custom sound pack
- *(empty)* — Toggle mute on/off
- `mute` / `off` — Mute all hook sounds
- `unmute` / `on` — Unmute and resume hook sounds
- `pause` — Pause sound playback
- `play` / `resume` — Resume sound playback
- `stop` — Stop currently playing audio and pause
- `status` — Show current mute/pause & active pack status
- `test [event]` — Audition any of the 26 events (e.g. `done`, `error`, `mcp_connect`, `subagent_spawn`)
- `help` — Show command usage
