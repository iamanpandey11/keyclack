import { app, BrowserWindow, Menu, Tray, nativeImage } from 'electron'
import path from 'node:path'
import { AppSettings, SoundProfile } from '../src/types/index'

export class SystemTrayManager {
  private tray: Tray | null = null
  private getSettings: () => AppSettings
  private onUpdateSettings: (partial: Partial<AppSettings>) => void
  private getMainWindow: () => BrowserWindow | null

  constructor(
    getSettings: () => AppSettings,
    onUpdateSettings: (partial: Partial<AppSettings>) => void,
    getMainWindow: () => BrowserWindow | null
  ) {
    this.getSettings = getSettings
    this.onUpdateSettings = onUpdateSettings
    this.getMainWindow = getMainWindow
    this.initializeTray()
  }

  private initializeTray(): void {
    try {
      const icoPath = path.join(process.env.VITE_PUBLIC, 'icon.ico')
      const pngPath = path.join(process.env.VITE_PUBLIC, 'keyclack-icon.png')
      let trayIcon = nativeImage.createFromPath(icoPath)
      if (trayIcon.isEmpty()) {
        trayIcon = nativeImage.createFromPath(pngPath)
      }
      if (trayIcon.isEmpty()) {
        trayIcon = nativeImage.createEmpty()
      }

      this.tray = new Tray(trayIcon)
      this.tray.setToolTip('KeyClack — Mechanical Keyboard Sounds')

      this.tray.on('click', () => {
        this.toggleWindowVisibility()
      })

      this.tray.on('double-click', () => {
        this.showWindow()
      })

      this.updateMenu()
    } catch (err) {
      console.error('[KeyClack SystemTray] Failed to create tray:', err)
    }
  }

  public updateMenu(): void {
    if (!this.tray) return

    const settings = this.getSettings()
    const profiles: { id: SoundProfile; label: string }[] = [
      { id: 'blue', label: 'Blue Switch (Clicky)' },
      { id: 'brown', label: 'Brown Switch (Tactile)' },
      { id: 'red', label: 'Red Switch (Linear)' },
      { id: 'thock', label: 'Creamy Thock (Deep)' },
      { id: 'onestroke', label: 'OneStroke (Recorded MP3)' },
      { id: 'typingdotcom', label: 'Typing.com (Official Click)' },
      { id: 'silent', label: 'Silent (Muted)' },
    ]

    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Open KeyClack',
        click: () => this.showWindow(),
      },
      { type: 'separator' },
      {
        label: 'Enable Sound',
        type: 'checkbox',
        checked: settings.enabled,
        click: (item) => {
          this.onUpdateSettings({ enabled: item.checked })
        },
      },
      {
        label: 'Sound Profiles',
        submenu: profiles.map((p) => ({
          label: p.label,
          type: 'radio',
          checked: settings.profile === p.id,
          click: () => {
            this.onUpdateSettings({ profile: p.id })
          },
        })),
      },
      {
        label: `Volume: ${settings.volume}%`,
        enabled: false,
      },
      { type: 'separator' },
      {
        label: 'Quit KeyClack',
        click: () => {
          const win = this.getMainWindow()
          if (win) {
            win.destroy()
          }
          app.quit()
        },
      },
    ])

    this.tray.setContextMenu(contextMenu)
    this.tray.setToolTip(
      `KeyClack — ${settings.enabled ? `Active (${settings.profile.toUpperCase()})` : 'Muted'}`
    )
  }

  private showWindow(): void {
    const win = this.getMainWindow()
    if (!win) return

    if (win.isMinimized()) win.restore()
    win.show()
    win.focus()
  }

  private toggleWindowVisibility(): void {
    const win = this.getMainWindow()
    if (!win) return

    if (win.isVisible() && !win.isMinimized()) {
      win.hide()
    } else {
      this.showWindow()
    }
  }

  public destroy(): void {
    if (this.tray) {
      this.tray.destroy()
      this.tray = null
    }
  }
}
