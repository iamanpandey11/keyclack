import { app } from 'electron'
import fs from 'node:fs'
import path from 'node:path'
import { AppSettings } from '../src/types/index'
import { DEFAULT_SETTINGS, validateSettings } from '../src/utils/settingsValidator'

export class SettingsStore {
  private filePath: string
  private settings: AppSettings

  constructor() {
    const userData = app.getPath('userData')
    this.filePath = path.join(userData, 'keyclack-settings.json')
    this.settings = this.load()
  }

  private load(): AppSettings {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, 'utf-8')
        const parsed = JSON.parse(raw)
        return validateSettings(parsed)
      }
    } catch (err) {
      console.warn('[KeyClack SettingsStore] Failed to load settings, using defaults:', err)
    }
    return { ...DEFAULT_SETTINGS }
  }

  public getSettings(): AppSettings {
    return { ...this.settings }
  }

  public updateSettings(partial: Partial<AppSettings>): AppSettings {
    const merged = { ...this.settings, ...partial }
    this.settings = validateSettings(merged)
    this.save()
    this.applySystemPreferences()
    return { ...this.settings }
  }

  public resetSettings(): AppSettings {
    this.settings = { ...DEFAULT_SETTINGS }
    this.save()
    this.applySystemPreferences()
    return { ...this.settings }
  }

  private save(): void {
    try {
      const dir = path.dirname(this.filePath)
      if (!fs.existsSync(dir)) {
        fs.mkdirSync(dir, { recursive: true })
      }
      fs.writeFileSync(this.filePath, JSON.stringify(this.settings, null, 2), 'utf-8')
    } catch (err) {
      console.error('[KeyClack SettingsStore] Failed to save settings to disk:', err)
    }
  }

  private applySystemPreferences(): void {
    try {
      // Configure Windows startup if enabled
      app.setLoginItemSettings({
        openAtLogin: this.settings.launchOnStartup,
        path: process.execPath,
        args: this.settings.startMinimized ? ['--hidden'] : [],
      })
    } catch (err) {
      console.warn('[KeyClack SettingsStore] Failed to update login item settings:', err)
    }
  }
}
