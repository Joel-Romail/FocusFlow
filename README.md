# FocusFlow — Neurodiversity-Friendly Focus Mode for VS Code


FocusFlow helps neurodiverse programmers reduce cognitive overload while coding. It provides a suite of tools — distraction-free focus mode, a reading ruler, accessibility-tuned color themes, and gentle break reminders — all configurable to individual needs.

## Features

### 🔒 Focus Mode

Toggle Focus Mode to hide distracting UI elements and concentrate on your code.

| Element           | Hidden by default | Setting key                          |
|-------------------|-------------------|--------------------------------------|
| File explorer     | ✅                | `focusflow.focusMode.hideExplorer`   |
| Terminal panel    | ✅                | `focusflow.focusMode.hideTerminal`   |
| Status bar        | ✅                | `focusflow.focusMode.hideStatusBar`  |
| Activity bar      | ✅                | `focusflow.focusMode.hideActivityBar`|
| Minimap           | ✅                | `focusflow.focusMode.hideMinimap`    |
| Breadcrumbs       | ❌                | `focusflow.focusMode.hideBreadcrumbs`|

**Toggle:** `Ctrl+Shift+F12` (macOS: `Cmd+Shift+F12`) or via the Command Palette → *FocusFlow: Toggle Focus Mode*

Focus Mode saves and restores your original UI layout, so nothing is lost when you toggle it off.

### 📏 Reading Ruler

Highlights the current line and dims surrounding code to create a strong visual anchor — like a physical ruler placed on a page of text.

| Setting                              | Default                       | Description                                |
|--------------------------------------|-------------------------------|--------------------------------------------|
| `focusflow.readingRuler.enabled`     | `false`                       | Enable/disable the reading ruler           |
| `focusflow.readingRuler.dimOpacity`  | `0.4`                         | Opacity of dimmed lines (0.1 = very dim)   |
| `focusflow.readingRuler.highlightColor` | `rgba(255, 220, 100, 0.12)` | Background color of the focused line      |
| `focusflow.readingRuler.contextLines`| `0`                           | Extra lines above/below to keep bright     |

**Toggle:** `Ctrl+Shift+F11` (macOS: `Cmd+Shift+F11`)

### 🎨 Accessibility Themes

Three themes designed with specific neurocognitive needs in mind:

**FocusFlow — Calm (Low Stimulation)**
A dark theme with a muted, limited palette. Reduces visual noise for users sensitive to color overload. Token categories are still distinguishable, but no single color "shouts."

**FocusFlow — High Contrast Warm**
High contrast against a warm (brown-tinted) dark background. Warm backgrounds reduce the harshness of dark modes compared to pure black/gray. Keywords and types are bolded for scannability.

**FocusFlow — Soft Light**
A cream-tinted light theme that avoids the glare of pure white backgrounds. Useful for users who prefer light themes but experience eye strain or headaches from high-contrast white screens.

To activate: `Ctrl+K Ctrl+T` → select a FocusFlow theme.

### 🔤 Typography Options

| Setting                                 | Default | Description                                   |
|-----------------------------------------|---------|-----------------------------------------------|
| `focusflow.font.useOpenDyslexic`        | `false` | Use OpenDyslexic font (must be installed)     |
| `focusflow.font.increasedLineHeight`    | `false` | Set line height to 1.8 for easier tracking    |
| `focusflow.font.increasedLetterSpacing` | `false` | Increase letter spacing for character clarity  |

**Note:** To use OpenDyslexic, download and install [OpenDyslexic Mono](https://opendyslexic.org/) on your system first. The extension prepends it to your font stack rather than replacing it, so your fallback fonts remain intact.

### ☕ Break Reminders

A gentle timer that prompts you to take breaks during long coding sessions.

| Setting                                       | Default | Description                                |
|-----------------------------------------------|---------|--------------------------------------------|
| `focusflow.breakReminder.enabled`             | `true`  | Enable break reminders on startup          |
| `focusflow.breakReminder.intervalMinutes`     | `25`    | Minutes between reminders                  |
| `focusflow.breakReminder.breakDurationMinutes`| `5`     | Suggested break length shown in prompt     |
| `focusflow.breakReminder.message`             | `""`    | Custom message (empty = default)           |
| `focusflow.breakReminder.sound`               | `false` | Play notification sound with reminder      |

When the reminder appears, you can:
- **Take a Break** — starts a visible countdown timer in the status bar
- **Snooze 5min** — delays the reminder briefly
- **Dismiss** — continues the normal timer cycle

### ⚡ Status Bar & Quick Pick

Click the **⚡ FocusFlow** item in the status bar to quickly toggle features or open settings without navigating menus.

## Commands

| Command                              | Keybinding              | Description                      |
|--------------------------------------|-------------------------|----------------------------------|
| `FocusFlow: Toggle Focus Mode`       | `Ctrl+Shift+F12`       | Show/hide distraction UI         |
| `FocusFlow: Toggle Reading Ruler`    | `Ctrl+Shift+F11`       | Enable/disable reading ruler     |
| `FocusFlow: Start Break Reminder`    | —                       | Start the break timer            |
| `FocusFlow: Stop Break Reminder`     | —                       | Stop the break timer             |
| `FocusFlow: Reset All Settings`      | —                       | Reset everything to defaults     |

## Getting Started

1. Install the extension from the VS Code marketplace (or from `.vsix`).
2. Open the Command Palette (`Ctrl+Shift+P`) and type "FocusFlow" to see all commands.
3. Try toggling Focus Mode with `Ctrl+Shift+F12`.
4. Open Settings (`Ctrl+,`) and search "focusflow" to explore all options.
5. Switch to a FocusFlow theme via `Ctrl+K Ctrl+T`.

## Building from Source

```bash
git clone <repo-url> && cd focusflow
npm install
npm run compile
```

To test: press `F5` in VS Code to launch the Extension Development Host.

To package: `npx @vscode/vsce package`

---

## Accessibility Design Decisions

This section documents the reasoning behind specific design choices, both as transparency for users and as reference for contributors.

### Why not just use VS Code's built-in Zen Mode?

Zen Mode is opinionated — it hides everything and enters fullscreen. For many neurodiverse users, the all-or-nothing approach is counterproductive. Someone with ADHD might need the terminal visible (for running tests they'll forget about otherwise) but find the file explorer overwhelming. FocusFlow gives individual control over each UI element, and the state persists across sessions so users don't have to reconfigure every time they open VS Code.

### Why these specific color themes?

Standard "accessibility" themes often focus on WCAG contrast ratios alone, which is important but insufficient for neurocognitive accessibility:

- **Color count matters.** Some users experience cognitive overload from too many simultaneous colors. The Calm theme deliberately uses fewer distinct hues than typical syntax themes, relying instead on luminance differences and a single accent color to distinguish token categories.
- **Pure white and pure black cause issues.** Many neurodiverse users report eye strain, visual "swimming," or headaches from stark white backgrounds. The Soft Light theme uses a cream (#faf6ef) background. Similarly, the High Contrast Warm theme uses a warm dark base (#1a1410) instead of pure black, which reduces the harshness perceived at screen edges.
- **Bold for structure, not for everything.** In the High Contrast Warm theme, only structural keywords and types are bolded. This creates a visual "skeleton" of the code that can be scanned quickly — useful for users who process information in spatial/structural patterns rather than linearly.

### Why OpenDyslexic instead of a built-in font?

OpenDyslexic is purpose-built with weighted bottoms on letter forms to reduce the visual "rotation" and "mirroring" effects reported by many dyslexic readers. However, font preference is deeply personal — some dyslexic users find OpenDyslexic helpful while others prefer standard monospace fonts. For this reason, it's opt-in and additive (prepended to the font stack, not replacing it). We use the mono variant because code requires fixed-width characters for alignment.

Note: the evidence base for OpenDyslexic is mixed — some studies show improved readability while others find no significant effect. We include it as an option, not a recommendation, and users should try it to see if it helps them personally.

### Why non-modal break reminders?

Modal dialog boxes (the kind that block interaction until dismissed) are particularly disruptive for ADHD users in hyperfocus. Being forcibly interrupted can cause a "context crash" that takes significant time to recover from. FocusFlow uses VS Code's information message API, which appears as a non-blocking notification. The user can acknowledge it when they reach a natural break point. The "Snooze" option exists because sometimes hyperfocus is genuinely productive and shouldn't be interrupted arbitrarily.

The 25-minute default aligns with the Pomodoro Technique, which has some supporting evidence for attention management, though the optimal interval varies between individuals (hence configurability from 5 to 120 minutes).

### Why dim opacity rather than hiding non-current lines?

Completely hiding surrounding code would eliminate spatial context, making it harder to understand the current line's role in the broader logic. Dimming preserves spatial awareness while reducing visual competition for attention. The configurable "context lines" setting lets users define how much surrounding context stays at full brightness — some users prefer just the current line, while others need a few lines of context to maintain comprehension.

### Persistence and state management

All FocusFlow preferences are stored via VS Code's standard settings system (`configuration` contributions), which means they sync across devices if the user has Settings Sync enabled, are visible and editable in the Settings UI, and follow VS Code's scope hierarchy (user → workspace). Feature activation state (e.g., "is Focus Mode currently on?") is stored in `globalState` so it survives editor restarts. The extension saves the user's original UI settings before modifying them, ensuring a clean restore.


## License

MIT © Joial Danyal
