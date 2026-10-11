import { app, BrowserWindow, ipcMain, globalShortcut, Menu } from 'electron'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import fs from 'node:fs'
import { SettingsStore } from './store'
import { KeyboardHookManager } from './keyboardHook'
import { SystemTrayManager } from './tray'
import { SoundProfile, SpecialKeyType } from '../src/types/index'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// The built directory structure
process.env.APP_ROOT = path.join(__dirname, '..')

export const VITE_DEV_SERVER_URL = process.env['VITE_DEV_SERVER_URL']
export const MAIN_DIST = path.join(process.env.APP_ROOT, 'dist-electron')
export const RENDERER_DIST = path.join(process.env.APP_ROOT, 'dist')

process.env.VITE_PUBLIC = VITE_DEV_SERVER_URL
  ? path.join(process.env.APP_ROOT, 'public')
  : RENDERER_DIST

// Enforce single application instance for production builds
if (app.isPackaged) {
  const gotSingleInstanceLock = app.requestSingleInstanceLock()
  if (!gotSingleInstanceLock) {
    app.quit()
    process.exit(0)
  }
}

app.on('second-instance', () => {
  if (win) {
    if (win.isMinimized()) win.restore()
    win.show()
    win.focus()
  }
})

let win: BrowserWindow | null = null
let settingsStore: SettingsStore | null = null
let keyboardHookManager: KeyboardHookManager | null = null
let systemTrayManager: SystemTrayManager | null = null
let isQuitting = false

function registerGlobalShortcut(): void {
  if (!settingsStore) return
  globalShortcut.unregisterAll()

  const shortcut = settingsStore.getSettings().globalShortcut
  if (!shortcut || shortcut.trim().length === 0) return

  try {
    const registered = globalShortcut.register(shortcut, () => {
      if (!settingsStore) return
      const current = settingsStore.getSettings()
      const updated = settingsStore.updateSettings({ enabled: !current.enabled })
      systemTrayManager?.updateMenu()
      win?.webContents.send('app:settings-changed', updated)
      console.log(`[KeyClack] Sound toggled via shortcut ${shortcut}: ${updated.enabled}`)
    })

    if (!registered) {
      console.warn(`[KeyClack] Failed to register global shortcut: ${shortcut}`)
    }
  } catch (err) {
    console.warn(`[KeyClack] Error registering shortcut ${shortcut}:`, err)
  }
}

function createWindow(): void {
  settingsStore = new SettingsStore()
  const initialSettings = settingsStore.getSettings()

  const icoPath = path.join(process.env.VITE_PUBLIC, 'icon.ico')
  const pngPath = path.join(process.env.VITE_PUBLIC, 'keyclack-icon.png')
  const selectedIcon = fs.existsSync(icoPath) ? icoPath : pngPath

  win = new BrowserWindow({
    width: 980,
    height: 740,
    minWidth: 840,
    minHeight: 620,
    title: 'KeyClack — Mechanical Keyboard Sounds',
    icon: selectedIcon,
    backgroundColor: '#0c0a13',
    autoHideMenuBar: true,
    show: !initialSettings.startMinimized && !process.argv.includes('--hidden'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.mjs'),
      // Crucial: Keep Web Audio responsive when window is minimized or hidden
      backgroundThrottling: false,
      contextIsolation: true,
      nodeIntegration: false,
    },
  })

  // Completely eliminate the default Electron menu bar ("File Edit View Window Help")
  Menu.setApplicationMenu(null)

  // Enforce the title even if page document.title changes
  win.webContents.on('did-finish-load', () => {
    win?.setTitle('KeyClack — Mechanical Keyboard Sounds')
  })

  // Prevent closing when minimizeToTray is enabled
  win.on('close', (event) => {
    if (!isQuitting && settingsStore?.getSettings().minimizeToTray) {
      event.preventDefault()
      win?.hide()
    }
  })


  // Initialize keyboard hook
  keyboardHookManager = new KeyboardHookManager(
    () => settingsStore!.getSettings(),
    {
      onTriggerSound: (event) => {
        // Send sound trigger to renderer audio engine
        if (win && !win.isDestroyed()) {
          win.webContents.send('audio:play-sound', event)
        }
      },
      onKeyDetected: (event) => {
        // Send UI feedback only when window is active and visible
        if (win && !win.isDestroyed() && win.isVisible()) {
          win.webContents.send('key:detected', event)
        }
      },
    }
  )

  keyboardHookManager.start()

  // Initialize system tray
  systemTrayManager = new SystemTrayManager(
    () => settingsStore!.getSettings(),
    (partial) => {
      if (!settingsStore) return
      const updated = settingsStore.updateSettings(partial)
      systemTrayManager?.updateMenu()
      win?.webContents.send('app:settings-changed', updated)
    },
    () => win
  )

  // Register global hotkey
  registerGlobalShortcut()

  // IPC handlers
  ipcMain.handle('app:get-settings', () => {
    return settingsStore!.getSettings()
  })

  ipcMain.handle('app:update-settings', (_event, partial) => {
    const updated = settingsStore!.updateSettings(partial)
    systemTrayManager?.updateMenu()
    if (partial.globalShortcut) {
      registerGlobalShortcut()
    }
    return updated
  })

  ipcMain.handle('app:reset-settings', () => {
    const updated = settingsStore!.resetSettings()
    systemTrayManager?.updateMenu()
    registerGlobalShortcut()
    return updated
  })

  ipcMain.handle('app:get-hook-status', () => {
    return keyboardHookManager?.getStatus() || { active: false, error: 'Not initialized' }
  })

  ipcMain.handle('app:test-sound', (_event, profile?: SoundProfile, category?: SpecialKeyType) => {
    const settings = settingsStore!.getSettings()
    const targetProfile = profile || settings.profile
    const targetCategory = category || 'default'
    if (win && !win.isDestroyed()) {
      win.webContents.send('audio:play-sound', {
        profile: targetProfile,
        category: targetCategory,
        pitch: 1.0,
        gain: 1.0,
      })
    }
  })

  ipcMain.on('window:minimize', () => {
    win?.minimize()
  })

  ipcMain.on('window:close', () => {
    if (settingsStore?.getSettings().minimizeToTray) {
      win?.hide()
    } else {
      win?.close()
    }
  })

  if (VITE_DEV_SERVER_URL) {
    win.loadURL(VITE_DEV_SERVER_URL)
  } else {
    win.loadFile(path.join(RENDERER_DIST, 'index.html'))
  }
}

app.on('before-quit', () => {
  isQuitting = true
})

app.on('will-quit', () => {
  keyboardHookManager?.stop()
  globalShortcut.unregisterAll()
  systemTrayManager?.destroy()
})

app.on('window-all-closed', () => {
  if (!settingsStore?.getSettings().minimizeToTray) {
    app.quit()
  }
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  } else if (win) {
    win.show()
  }
})

app.whenReady().then(createWindow)
