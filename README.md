<div align="center">

# 🎵 claudetones

### Sound Effects & Notification Sounds for Claude Code — 26 Lifecycle Hooks & 1,802 Clips.

A free, open-source **Claude Code plugin** that plays a notification sound when Claude finishes, thinks, edits files, runs bash, spawns subagents, hits an error, or asks for permission — powered by native **Claude Code hooks** with zero terminal lag.

[![Website](https://img.shields.io/badge/Website-www.claudetones.com-d97757?style=for-the-badge)](https://www.claudetones.com/)
[![Pack Studio](https://img.shields.io/badge/Pack_Studio-1%2C802_Sounds-6366f1?style=for-the-badge)](https://www.claudetones.com/studio)
[![Events](https://img.shields.io/badge/Claude_Code_Hooks-26_Events-f97316?style=for-the-badge)](#all-26-claude-code-lifecycle-events)
[![License: MIT](https://img.shields.io/badge/License-MIT-10b981?style=for-the-badge)](LICENSE)

<br/>

**[Audition the Live Interactive Soundboard →](https://www.claudetones.com/)** &nbsp;·&nbsp; **[Build a Custom Pack in Pack Studio →](https://www.claudetones.com/studio)**

</div>

---

## ⚡ Quick Install

Install in a single command using Claude Code's native plugin manager:

```bash
claude plugin marketplace add parjanyaacoder/claudetones && claude plugin install claudetones
```

Or run the one-line bootstrap script:

```bash
curl -fsSL https://www.claudetones.com/install.sh | bash
```

That's it. Next time you launch `claude`, you'll hear the **Windows XP startup chime** — and **GTA San Andreas Mission Passed** when Claude finishes a task.

---

## 🔊 Audition Famous Sounds (Play Directly)

Click any **▶ Play** button below to hear how Claudetones sounds in your browser, or test every clip interactively on the [live soundboard](https://www.claudetones.com/#soundboard-matrix).

| Event | When It Fires | Famous Sound | Audition |
|---|---|---|:-:|
| `session_start` | Claude Code launches | **Windows XP Startup Chime** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/windows-xp-startup.mp3) |
| `done` | Claude finishes a task | **GTA San Andreas Mission Passed** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/gta-san-andreas-mission-complete.mp3) |
| `reasoning` | Claude starts thinking | **Minecraft C418 Contemplation** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/c418-stranger-think.mp3) |
| `long_reasoning` | Deep thinking (>8s) | **Jeopardy Thinking Theme** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/jeopardy-themelq.mp3) |
| `terminal_command` | Bash command runs | **Counter-Strike "OK, Let's Go!"** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/counter-strike-ok-lets-go.mp3) |
| `web_search` | Live web search / fetch | **90s Dial-Up Internet Handshake** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/dialup.mp3) |
| `mcp_connect` | MCP server attaches | **"The Bluetooth Device Is Connected"** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/the-bluetooth-device-its-connected-succesfull.mp3) |
| `subagent_spawn` | Subagent / worker forks | **Dragon Ball Z Instant Transmission** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/dbz-teleport.mp3) |
| `context_compact` | `/compact` prunes memory | **Super Mario Coin Collect** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/mario_coin_sound.mp3) |
| `permission_request` | Needs your confirmation | **Doorbell / Discord Notification** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/door-bell-sound-effect.mp3) |
| `security_alert` | Touching `.env` / secrets | **Metal Gear Solid Alert (`!`)** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/metal-gear-alert.mp3) |
| `dangerous_command` | `rm -rf`, `DROP TABLE`, `--force` | **Nuclear Alarm Siren** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/nuclear-alarm-siren.mp3) |
| `test_fail` | Test suite fails | **The Price Is Right Losing Horn** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/the-price-is-right-losing-horn.mp3) |
| `oops` | Caught a hallucination (`/oops`) | **TF2 Nemesis** / **Emotional Damage** | [![▶ Play](https://img.shields.io/badge/%E2%96%B6_Play-d97757?style=flat-square)](https://www.claudetones.com/sounds/emotional-damage-meme.mp3) |

> Prefer subtle studio micro-tones instead of memes? Switch to **Minimal Atelier** or **Arcade Synthesizer** cues — or build your own mix from **1,802 sounds** in [Pack Studio](https://www.claudetones.com/studio).

---

## 🎧 All 26 Claude Code Lifecycle Events

claudetones maps automatically to **26 distinct Claude Code hooks & agent events** without blocking your tools or slowing down responses:

| # | Event | Trigger | Built-in Sound | Preview |
|:---:|---|---|---|:-:|
| **1** | `session_start` | `session.start` | **Windows XP Startup** (alt: Launch Chime) | [▶ Play](https://www.claudetones.com/sounds/windows-xp-startup.mp3) |
| **2** | `reasoning` | `turn.start` | **Soft Blip** (alt: C418 Think) | [▶ Play](https://www.claudetones.com/sounds/ring.wav) |
| **3** | `long_reasoning` | `turn.start > 8s` | **Clock Tick** (alt: Jeopardy Theme) | [▶ Play](https://www.claudetones.com/sounds/timer.mp3) |
| **4** | `terminal_command` | `Bash` execution | **Mechanical Keyboard Click** | [▶ Play](https://www.claudetones.com/sounds/keyboard-click.mp3) |
| **5** | `file_edit` | `Edit` / `Write` / `MultiEdit` | **Alert Pulse** | [▶ Play](https://www.claudetones.com/sounds/pro-tool-call.mp3) |
| **6** | `file_read` | `Read` / `Glob` / `Grep` | **Subtle Mouse Click** | [▶ Play](https://www.claudetones.com/sounds/mouse-click-sound-fx.mp3) |
| **7** | `tool_call` | Standard tool invocation | **Soft Ring** | [▶ Play](https://www.claudetones.com/sounds/ring.wav) |
| **8** | `web_search` | `WebSearch` / `WebFetch` | **90s Dial-Up Handshake** | [▶ Play](https://www.claudetones.com/sounds/dialup.mp3) |
| **9** | `mcp_connect` | MCP server attached | **Bluetooth Connected** | [▶ Play](https://www.claudetones.com/sounds/the-bluetooth-device-its-connected-succesfull.mp3) |
| **10** | `mcp_tool_call` | External `mcp__*` tool | **Magic Spell Reveal** | [▶ Play](https://www.claudetones.com/sounds/magic-reveal-audio.mp3) |
| **11** | `skill_invoke` | Agent `Skill` activated | **Fairy Sparkle** | [▶ Play](https://www.claudetones.com/sounds/fairy-sparkle.mp3) |
| **12** | `plugin_install` | `claude plugin install` | **8-Bit Level Up** | [▶ Play](https://www.claudetones.com/sounds/levelup.mp3) |
| **13** | `permission_request` | Confirmation prompt | **Doorbell Alert** (alt: Discord Ping) | [▶ Play](https://www.claudetones.com/sounds/door-bell-sound-effect.mp3) |
| **14** | `subagent_spawn` | `Task` / `Agent` worker fork | **DBZ Instant Transmission** | [▶ Play](https://www.claudetones.com/sounds/dbz-teleport.mp3) |
| **15** | `context_compact` | `/compact` memory prune | **Super Mario Coin** | [▶ Play](https://www.claudetones.com/sounds/mario_coin_sound.mp3) |
| **16** | `git_commit` | `git commit` | **Confetti Pop** | [▶ Play](https://www.claudetones.com/sounds/confetti-pop-sound-effect.mp3) |
| **17** | `git_push` | `git push` | **Power Punch** | [▶ Play](https://www.claudetones.com/sounds/punch-sound-effect-meme.mp3) |
| **18** | `package_install` | `npm` / `pip` / `cargo` / `brew` | **Subway Surfers Coin** | [▶ Play](https://www.claudetones.com/sounds/subway-surfers-coin-collect.mp3) |
| **19** | `test_pass` | Test suite passes | **Roblox Victory Pass** | [▶ Play](https://www.claudetones.com/sounds/roblox-old-winning-sound-effect.mp3) |
| **20** | `test_fail` | Test suite fails | **Price Is Right Fail Horn** | [▶ Play](https://www.claudetones.com/sounds/the-price-is-right-losing-horn.mp3) |
| **21** | `dangerous_command` | `rm -rf`, `DROP TABLE`, `--force` | **Nuclear Alarm Siren** | [▶ Play](https://www.claudetones.com/sounds/nuclear-alarm-siren.mp3) |
| **22** | `security_alert` | Touching `.env`, `.pem`, secrets | **Metal Gear Solid Alert** | [▶ Play](https://www.claudetones.com/sounds/metal-gear-alert.mp3) |
| **23** | `turn_abort` | Interrupted turn (`Esc`) | **Drift Car Brake Screech** | [▶ Play](https://www.claudetones.com/sounds/braking-car-sound-effect-drift-brake.mp3) |
| **24** | `error` | Tool / command exit error | **Error Sting** (alt: Sad Trombone) | [▶ Play](https://www.claudetones.com/sounds/pro-error.mp3) |
| **25** | `done` | `turn.complete` | **GTA Mission Passed** (alt: Success Ding) | [▶ Play](https://www.claudetones.com/sounds/gta-san-andreas-mission-complete.mp3) |
| **26** | `oops` | Manual `/oops` command | **TF2 Nemesis Sting** | [▶ Play](https://www.claudetones.com/sounds/tf_nemesis.mp3) |

---

## 🎮 Slash Commands

Control playback directly from inside any Claude Code session:

| Command | Action |
|---|---|
| `/claudetones` | Toggle mute on or off (persists across sessions) |
| `/claudetones pack <CODE>` | Apply a custom sound pack generated in [Pack Studio](https://www.claudetones.com/studio) (only customized events are overridden) |
| `/claudetones pack status` | Show the currently active custom sound pack and overridden events |
| `/claudetones pack reset` | Restore all 26 events back to default sounds |
| `/claudetones mute` | Mute all hook sounds (alias: `off`) |
| `/claudetones unmute` | Unmute and resume hook sounds (alias: `on`) |
| `/claudetones pause` | Pause sound playback |
| `/claudetones play` | Resume sound playback |
| `/claudetones stop` | Stop the currently playing sound immediately |
| `/claudetones test [event]` | Audition any of the 26 events on demand (e.g. `/claudetones test done`, `/claudetones test mcp_connect`) |
| `/claudetones status` | Show current mute and playback state |
| `/oops` | Caught Claude hallucinating? Fires the dramatic fail sting even when muted |

---

## 🎨 Pack Studio & BYOS (1,802 Built-in Sounds)

Want to craft your own soundpack with retro games, anime drops, viral memes, or crisp mechanical clicks?

1. **Visual Pack Studio**: Visit **[www.claudetones.com/studio](https://www.claudetones.com/studio)** to search and audition all **1,802 audio clips**, assign them to any of the **26 lifecycle events**, and export a ready-to-install soundpack ZIP.
2. **Bring Your Own Sounds (Local)**: Drop any personal `.mp3` or `.wav` file into `sounds/` and map its mood in [`hooks/logic.ts`](hooks/logic.ts):

```bash
# Drop your audio file into sounds/
cp ~/my-custom-sound.mp3 ~/.claude/plugins/claudetones/sounds/

# Test it in Claude Code:
/claudetones test done
```

---

## ⚡ Architecture & Design Philosophy

- **Zero Terminal Lag**: Sounds are dispatched via detached fire-and-forget native OS audio binaries (`afplay` on macOS, `aplay` on Linux) — never blocking Claude's token stream or tool execution.
- **Priority Concurrency Arbitration**: A 250ms debounce & priority hierarchy (`oops` > `dangerous_command` > `error` > `done` > `permission_request` > `tool_call`) prevents rapid parallel tool calls from turning into overlapping noise.
- **Fail-Open Everywhere**: Works cleanly in terminals, VS Code, and Cursor. Headless SSH servers silently skip playback without throwing errors.
- **Smart Volume Levels**: High-frequency tool calls play at lower gain so background feedback stays pleasant while major milestones (`done`, `error`, `permission_request`) cut through clearly.

---

## 🧪 Testing

```bash
claude plugin test .
```

Runs the built-in test suite verifying event-to-mood resolution across all 26 events, random clip selection, gain bounds, and `/claudetones` command parsing.

---

## 🤝 Contributing

Sound packs, theme ideas, and PRs are warmly welcome! Open an issue or submit a pull request to suggest new event hooks or audio packs.

---

## 📄 License

[MIT](LICENSE) © [Parjanya Shukla](https://github.com/parjanyaacoder)
