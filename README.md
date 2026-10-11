# KeyClack — Realistic Mechanical Keyboard Sound App for Windows

**KeyClack** is a lightweight, responsive Windows desktop utility that plays realistic mechanical keyboard switch sounds whenever you type — across Visual Studio Code, Chrome, Notepad, terminals, games, and any active Windows application.

---

## 🌟 Key Features

- **Global Background Hook**: Plays switch sounds with sub-5ms latency while unfocused or minimized to the system tray.
- **6 Authentic Sound Profiles**:
  - **Blue Switch**: Sharp, crisp click-leaf metallic snap with tactile bottom-out clack.
  - **Brown Switch**: Gentle tactile bump friction with rounded POM stem impact.
  - **Red Switch**: Smooth linear travel with clean polycarbonate housing clack.
  - **Creamy Thock**: Deep, warm, low-pass filtered PBT keycap and lubricated nylon resonance.
  - **OneStroke**: Authentic recorded mechanical keystroke strike (`oneStroke.mp3`) with genuine physical acoustics.
  - **Silent**: Completely mutes sound while keeping listener ready.
- **Dedicated Special Key Sounds**: Distinct acoustic modeling for Spacebar (6.25u stabilized), Enter (2.25u return), Backspace (2u snap), Tab (1.5u), Arrow keys, and Modifiers.
- **Natural Typing Variation**: Subtle random pitch and volume jitter to eliminate repetitive "machine-gun" audio artifacts.
- **Low-Latency Audio Engine**: Preloads and decodes 44.1 kHz 16-bit PCM WAV buffers via the Web Audio API with a polyphonic voice pool and procedural synthetic fallbacks.
- **System Tray Integration**: Background operation with tray quick actions, profile switcher, and single-instance enforcement.
- **Windows Integration**: Configurable Windows launch on startup and global toggle hotkey (`CommandOrControl+Alt+K`).
- **Strict Privacy Architecture**: Never records, buffers, stores, or transmits typed characters or passwords. Only minimal virtual scan codes are evaluated to trigger acoustic samples.

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      Windows OS                             │
│       (Typing in VS Code, Notepad, Chrome, Terminals)       │
└──────────────────────────────┬──────────────────────────────┘
                               │ Low-level keyboard events
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Electron Main Process                       │
│  • KeyboardHookManager (uiohook-napi / libuiohook)          │
│    - Scan code mapping to category (space/enter/default)    │
│    - Key-repeat filtering (ignoreRepeat)                    │
│    - Audio burst rate-limiting (12ms debounce)              │
│  • SettingsStore (JSON persistence in %APPDATA%)            │
│  • SystemTrayManager (Tray menu & background lifecycle)     │
│  • Global Shortcut (globalShortcut.register)                │
└──────────────────────────────┬──────────────────────────────┘
                               │ Typed IPC ('audio:play-sound')
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Preload Script (ContextIsolation)           │
│  • window.keyclack API contract                             │
└──────────────────────────────┬──────────────────────────────┘
                               │
                               ▼
┌─────────────────────────────────────────────────────────────┐
│                 Renderer Process                            │
│  • AudioEngine (Web Audio API / WASAPI)                     │
│    - Preloaded decoded AudioBuffer cache                    │
│    - Dynamic voice pooling (max 16 polyphony)               │
│    - Procedural synthetic fallback generator                │
│  • React UI (Obsidian & Purple Theme)                       │
│    - Dashboard / Profiles / Customization / Settings / About│
└─────────────────────────────────────────────────────────────┘
```

---

## 🚀 Getting Started

### Prerequisites

- **Windows 10 / 11** (x64)
- **Node.js**: v18+ (tested on Node v20 / v24)
- **npm**: v9+

### Installation & Development

```bash
# Clone the repository and install dependencies
npm install

# Start development mode (Electron + React Vite HMR)
npm run dev
```

### Running Tests

```bash
# Run unit test suite (Vitest)
npm test

# Run ESLint check
npm run lint

# Run TypeScript type check
npx tsc --noEmit
```

---

## 📦 Building the Windows Package

KeyClack uses `electron-builder` to produce production-ready Windows executables and installers:

```bash
# 1. Compile TypeScript and build production web assets
npm run build

# 2. Or build an unpacked Windows executable directly:
npx electron-builder --win --dir
```

Output directory:
- Executable directory: `release/0.0.0/win-unpacked/KeyClack.exe`
- Installer: `release/0.0.0/KeyClack-Windows-0.0.0-nsis.exe`

---

## 🎵 Audio Asset Management

Audio samples are located in:
```
public/sounds/
├── blue/
│   ├── default.wav
│   ├── space.wav
│   ├── enter.wav
│   ├── backspace.wav
│   └── tab.wav
├── brown/
├── red/
├── thock/
└── special/
```

### Adding or Replacing Sounds

1. Prepare 16-bit or 24-bit PCM `.wav` files at 44.1 kHz (under 100ms duration recommended).
2. Place them into `public/sounds/<profile>/` with matching names (`default.wav`, `space.wav`, `enter.wav`, `backspace.wav`, `tab.wav`).
3. Re-run `npm run build`.

To regenerate the built-in acoustic models programmatically:
```bash
node scripts/generate-sounds.js
```

### Licensing & Attribution

All bundled sound samples were synthetically modeled for KeyClack and are released under the **CC0 1.0 Universal (Public Domain)** and **MIT License**.

---

## 🔒 Privacy & Security

- **Zero Keylogging**: KeyClack does not store, buffer, transmit, or analyze typed content.
- **Offline Operation**: KeyClack operates 100% offline without telemetry or network requests.
- **Windows Security Boundaries**: Windows UAC secure desktops isolate low-level hooks by OS design to prevent eavesdropping on administrative credentials.

---

## 📄 License

MIT License.
