import { createRequire } from 'node:module'
import { AppSettings, KeySoundEvent, KeyDetectedEvent, SpecialKeyType } from '../src/types/index'

const require = createRequire(import.meta.url)

interface UiohookInstance {
  on(event: 'keydown' | 'keyup', listener: (e: { keycode: number }) => void): void
  off(event: 'keydown' | 'keyup', listener: (e: { keycode: number }) => void): void
  start(): void
  stop(): void
}

interface KeyboardHookCallbacks {
  onTriggerSound: (event: KeySoundEvent) => void
  onKeyDetected?: (event: KeyDetectedEvent) => void
}

export class KeyboardHookManager {
  private uIOhook: UiohookInstance | null = null
  private isRunning = false
  private pressedKeys = new Set<number>()
  private lastTriggerTime = 0
  private lastUiNotifyTime = 0
  private callbacks: KeyboardHookCallbacks
  private getSettings: () => AppSettings
  private hookError: string | null = null

  constructor(getSettings: () => AppSettings, callbacks: KeyboardHookCallbacks) {
    this.getSettings = getSettings
    this.callbacks = callbacks
    this.initializeHook()
  }

  private initializeHook(): void {
    try {
      const uiohookModule = require('uiohook-napi')
      this.uIOhook = uiohookModule.uIOhook as UiohookInstance
    } catch (err: unknown) {
      this.hookError = err instanceof Error ? err.message : 'Failed to load uiohook-napi native library'
      console.error('[KeyClack KeyboardHook] Failed to load uiohook-napi:', err)
    }
  }

  public getStatus(): { active: boolean; error?: string } {
    return {
      active: this.isRunning,
      error: this.hookError ?? undefined,
    }
  }

  public start(): boolean {
    if (this.isRunning) return true
    if (!this.uIOhook) {
      console.warn('[KeyClack KeyboardHook] Cannot start: uIOhook is not available')
      return false
    }

    try {
      this.uIOhook.on('keydown', this.handleKeyDown)
      this.uIOhook.on('keyup', this.handleKeyUp)
      this.uIOhook.start()
      this.isRunning = true
      this.hookError = null
      console.log('[KeyClack KeyboardHook] Global keyboard listener started successfully')
      return true
    } catch (err: unknown) {
      this.hookError = err instanceof Error ? err.message : 'Failed to start keyboard hook'
      console.error('[KeyClack KeyboardHook] Error starting uIOhook:', err)
      return false
    }
  }

  public stop(): void {
    if (!this.isRunning || !this.uIOhook) return

    try {
      this.uIOhook.off('keydown', this.handleKeyDown)
      this.uIOhook.off('keyup', this.handleKeyUp)
      this.uIOhook.stop()
      this.isRunning = false
      this.pressedKeys.clear()
      console.log('[KeyClack KeyboardHook] Global keyboard listener stopped')
    } catch (err) {
      console.error('[KeyClack KeyboardHook] Error stopping uIOhook:', err)
    }
  }

  private handleKeyDown = (e: { keycode: number }): void => {
    const settings = this.getSettings()

    // 1. Check for key repeats
    const isRepeat = this.pressedKeys.has(e.keycode)
    if (!isRepeat) {
      this.pressedKeys.add(e.keycode)
    } else if (settings.ignoreRepeat) {
      return
    }

    // 2. Early return if sound is disabled or profile is silent
    if (!settings.enabled || settings.profile === 'silent') {
      return
    }

    // 3. Audio throttling: prevent audio queue flooding during ultra-fast bursts
    const now = performance.now()
    if (now - this.lastTriggerTime < 4) {
      return
    }
    this.lastTriggerTime = now

    // 4. Map keycode to category
    const category = this.resolveKeyCategory(e.keycode, settings)

    // 5. Compute subtle pitch & volume variations
    let pitch = 1.0
    if (settings.pitchVariance > 0) {
      pitch += (Math.random() * 2 - 1) * settings.pitchVariance
    }

    let gain = 1.0
    if (settings.volumeVariance > 0) {
      gain += (Math.random() * 2 - 1) * settings.volumeVariance
    }

    // 6. Trigger audio immediately
    this.callbacks.onTriggerSound({
      profile: settings.profile,
      category,
      pitch: Math.max(0.8, Math.min(1.2, pitch)),
      gain: Math.max(0.7, Math.min(1.3, gain)),
    })

    // 7. Sanitized UI key detection (throttled to max 20Hz, only minimal labels, NEVER sensitive text)
    if (settings.showLastKey && this.callbacks.onKeyDetected && (now - this.lastUiNotifyTime >= 50)) {
      this.lastUiNotifyTime = now
      const label = this.resolveSanitizedLabel(e.keycode, category)
      this.callbacks.onKeyDetected({ label, category })
    }
  }

  private handleKeyUp = (e: { keycode: number }): void => {
    this.pressedKeys.delete(e.keycode)
  }

  private resolveKeyCategory(keycode: number, settings: AppSettings): SpecialKeyType {
    if (!settings.specialKeysEnabled) {
      return 'default'
    }

    const assignments = settings.specialKeyAssignments

    if (keycode === 57 /* Space */) {
      return assignments.space ? 'space' : 'default'
    }
    if (keycode === 28 /* Enter */ || keycode === 3612 /* NumpadEnter */) {
      return assignments.enter ? 'enter' : 'default'
    }
    if (keycode === 14 /* Backspace */) {
      return assignments.backspace ? 'backspace' : 'default'
    }
    if (keycode === 15 /* Tab */) {
      return assignments.tab ? 'tab' : 'default'
    }
    // Arrow keys: Left, Up, Right, Down
    if (keycode === 57419 || keycode === 57416 || keycode === 57421 || keycode === 57424) {
      return assignments.arrow ? 'arrow' : 'default'
    }
    // Modifiers: Ctrl, Alt, Shift, Meta
    if (
      keycode === 29 || keycode === 3613 || // Ctrl
      keycode === 56 || keycode === 3640 || // Alt
      keycode === 42 || keycode === 54 ||   // Shift
      keycode === 3675 || keycode === 3676  // Meta
    ) {
      return assignments.modifier ? 'modifier' : 'default'
    }

    return 'default'
  }

  private resolveSanitizedLabel(_keycode: number, category: SpecialKeyType): string {
    switch (category) {
      case 'space':
        return 'Space'
      case 'enter':
        return 'Enter'
      case 'backspace':
        return 'Backspace'
      case 'tab':
        return 'Tab'
      case 'arrow':
        return 'Arrow'
      case 'modifier':
        return 'Modifier'
      default:
        // Generic safe label
        return 'Key'
    }
  }
}
