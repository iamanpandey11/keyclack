# ⌨️ KeyClack — Realistic Mechanical Keyboard Sound App for Windows

<p align="center">
  <img src="./public/keyclack-icon.svg" width="96" height="96" alt="KeyClack Logo" />
  <br />
  <strong>Turn every keystroke into an ultra-satisfying mechanical clack across all your Windows apps.</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Windows%2010%20%7C%2011-0078d4?style=flat-square&logo=windows" alt="Platform: Windows" />
  <img src="https://img.shields.io/badge/Latency-Sub--5ms-brightgreen?style=flat-square" alt="Latency: Sub-5ms" />
  <img src="https://img.shields.io/badge/Privacy-100%25%20Offline%20%26%20Zero%20Logging-blueviolet?style=flat-square" alt="Privacy: 100% Offline" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" alt="License: MIT" />
</p>

---

## 📥 Download & Quick Start

Anyone can download and run KeyClack for free — no setup or technical knowledge needed!

### 1. Download the Latest Release
👉 **[Download KeyClack for Windows (KeyClack-Windows-Setup.exe)](./releases/latest/KeyClack-Windows-Setup.exe)** *(Latest Build)*

*(Or download from the [`releases/latest/`](./releases/latest/) folder directly).*

### 2. Run the App
1. Double-click **`KeyClack-Windows-Setup.exe`**.
2. KeyClack will launch and sit in your **Windows System Tray** (bottom right near your clock).
3. Start typing in **VS Code, Chrome, Discord, Word, Notepad, or any game** — and enjoy the authentic mechanical switch sounds!

---

## 🌟 What Makes KeyClack Special?

- ⚡ **Zero Audio Lag (<5ms)**: Keystroke sounds trigger instantly on `keydown` with audio buffers pre-loaded directly in memory.
- 🌐 **Works Everywhere**: Whether you are gaming, coding, writing essays, or browsing the web, KeyClack plays switch sounds system-wide in the background.
- 🎯 **Acoustic Key Modeling**: Dedicated acoustic samples for special keys:
  - Spacebar (stabilized heavy thud)
  - Enter / Return (satisfying resonance)
  - Backspace (fast snappy return)
  - Modifiers, Tab, and alphanumeric keys
- 🎲 **Natural Humanization**: Subtle random pitch and volume variations so typing sounds organic instead of like a repetitive machine.
- 🎛️ **Customizable**: Adjust master volume, tweak pitch jitter, switch sound profiles, or mute in one click.
- 🗔 **System Tray & Startup**: Minimizes cleanly to your Windows System Tray and can start automatically when your computer turns on.
- ⌨️ **Quick Hotkey**: Press <kbd>Ctrl</kbd> + <kbd>Alt</kbd> + <kbd>K</kbd> anywhere to quickly mute or unmute sounds.

---

## 🎧 Built-in Switch Sound Profiles

| Profile | Character & Acoustics | Best Suited For |
| :--- | :--- | :--- |
| **Typing.com** | Official mechanical key clacks from typing.com | Fast touch typing, testing, high rhythm |
| **OneStroke** | Authentic mechanical switch recording with crisp transient snap | Heavy physical keyboard lovers |
| **Creamy Thock** | Deep, muffled, warm POM/PBT switch thud with nylon housing | Minimal distraction, relaxing long sessions |
| **Blue Switch** | High-pitched, crisp click-leaf tactile snap | Maximum audible feedback |
| **Brown Switch** | Subtle, rounded tactile bump with mild clack | Balanced everyday productivity |
| **Red Switch** | Smooth linear travel with clean bottom-out | Quiet, smooth linear feel |
| **Silent** | Keystroke listener active, but output muted | Meetings, calls, or quiet environments |

---

## 🛡️ Privacy & Security Guarantee

Your keystrokes and privacy are 100% safe:

- 🔒 **Zero Keylogging**: KeyClack **NEVER** records, buffers, analyzes, or stores what you type.
- 📴 **100% Offline**: KeyClack makes **zero internet connections**. It runs completely locally on your computer.
- 🛡️ **Hardware Scancodes Only**: The background listener only detects *that a key was pressed* to trigger the audio sample. It doesn't care what letter, number, or password was typed.

---

## 🚀 For Developers & Building from Source

If you want to modify KeyClack, add your own custom sound profiles, or build a new release:

### 1. Prerequisites
- **Node.js** v18+ (tested on Node v20 / v24)
- **Windows 10 / 11** (x64)

### 2. Development Setup
```bash
# Clone repository
git clone https://github.com/your-username/keyclack.git
cd keyclack

# Install dependencies
npm install

# Run the app in development mode with hot reload
npm run dev
```

### 3. Running Verification Tests
```bash
npm test          # Run Vitest test suite
npm run lint      # Run ESLint
npx tsc --noEmit  # TypeScript typecheck
```

---

## 📦 Building the Windows Package

To package the standalone Windows executable from source:

```bash
# Verify tests, compile, and produce the installer .exe
npm run release
```

The resulting installer is generated at:
```
release/1.0.0/KeyClack-Windows-1.0.0-Setup.exe
```

For full release details and build targets:
👉 **[Read the Release Documentation (RELEASE.md)](./RELEASE.md)**

---

## 📄 License

This project is licensed under the [MIT License](./LICENSE). Sound profiles are licensed under CC0 1.0 Universal / MIT.
