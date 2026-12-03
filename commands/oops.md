---
description: Caught Claude being wrong or hallucinating — play the dramatic fail sting immediately
allowed-tools: Bash
---

Trigger the Claudetones `/oops` fail sound immediately (bypasses mute and pause) by running this single Bash command:

```bash
DISPATCH="${CLAUDE_PLUGIN_ROOT:+${CLAUDE_PLUGIN_ROOT}/hooks/dispatch.mjs}"
if [ ! -f "$DISPATCH" ]; then
  DISPATCH="$(ls -t "$HOME"/.claude/plugins/cache/claudetones/claudetones/*/hooks/dispatch.mjs "$HOME"/.claude/plugins/marketplaces/claudetones/hooks/dispatch.mjs 2>/dev/null | head -n 1)"
fi
node "$DISPATCH" --cmd oops
```

Reply concisely with the command's output.
