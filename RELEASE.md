# 🚀 KeyClack Releases & Building from Source

Welcome to the **KeyClack** release documentation! This guide explains how releases are built, what is included in the current version, and how you can package your own standalone executable.

---

## 📦 Latest Release: v1.0.0

| Detail | Specification |
| :--- | :--- |
| **Version** | `1.0.0` (Production Stable) |
| **Platform** | Windows 10 & Windows 11 (x64) |
| **Installer** | `KeyClack-Windows-1.0.0-Setup.exe` (~71 MB) |
| **Audio Latency** | Sub-5ms (Instant WASAPI / Web Audio) |
| **Network & Privacy** | 100% Offline — Zero internet requests, zero telemetry |

### ✨ Included Sound Profiles
- 🎯 **Typing.com**: Official mechanical key clacks extracted from typing.com
- 🔨 **OneStroke**: Punchy recorded mechanical keystroke snap
- ☕ **Creamy Thock**: Deep, warm, low-pitched lubricated switch acoustics
- 🔵 **Blue Switch**: High-frequency click-leaf metallic tactile snap
- 🟤 **Brown Switch**: Subtle, gentle tactile bump
- 🔴 **Red Switch**: Smooth linear travel with clean bottom-out clack
- 🔇 **Silent**: Active keystroke listener with muted audio

---

## 🛠️ How to Build Your Own Release `.exe`

If you cloned this repository and want to compile your own standalone Windows `.exe`:

### 1. Requirements
- **Node.js**: v18+ (tested with Node v20 / v24)
- **Windows 10 / 11** (x64)

### 2. Setup
```bash
# Clone the repository
git clone https://github.com/your-username/keyclack.git
cd keyclack

# Install dependencies
npm install
```

### 3. Verify Tests
```bash
npm test
npm run lint
npx tsc --noEmit
```

### 4. Build the Release
```bash
npm run release
```

This single command will:
1. Compile the React TypeScript frontend with Vite.
2. Build the Electron main and preload processes.
3. Package the native `uiohook-napi` Windows keyboard hook.
4. Output the production installer to:
   ```
   release/1.0.0/KeyClack-Windows-1.0.0-Setup.exe
   ```

---

## 🔍 Build Output Reference

| Build Command | Output Format | Description |
| :--- | :--- | :--- |
| `npm run release` | **Setup `.exe`** | Complete installer package (Recommended) |
| `npm run pack:portable` | **Portable `.exe`** | Standalone single executable (no install required) |
| `npm run pack:dir` | **Folder** | Unpacked application directory ready for testing |

---

## 🛡️ Trust & Security

All KeyClack binaries are built directly from this open-source repository:
- **No Keystroke Logging**: Only virtual scan codes trigger audio playback. No characters, passwords, or strings are ever recorded or stored.
- **No Internet Access**: The application contains no network fetch calls, analytics, or background telemetry.
- **Open Source**: Full source code is licensed under the [MIT License](./LICENSE).
