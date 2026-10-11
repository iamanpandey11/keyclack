import { describe, it, expect, vi } from 'vitest'
import { AppSettings, KeySoundEvent, SpecialKeyType } from '../src/types/index'
import { DEFAULT_SETTINGS } from '../src/utils/settingsValidator'

// Testable Key Logic class mirroring KeyboardHookManager logic for deterministic unit testing
class TestKeyClassifier {
  private pressedKeys = new Set<number>()
  private lastTriggerTime = 0

  constructor(
    private getSettings: () => AppSettings,
    private onTrigger: (event: KeySoundEvent) => void
  ) {}

  public processKeyDown(keycode: number, now = performance.now()): boolean {
    const settings = this.getSettings()

    const isRepeat = this.pressedKeys.has(keycode)
    if (!isRepeat) {
      this.pressedKeys.add(keycode)
    } else if (settings.ignoreRepeat) {
      return false // Filtered out repeat
    }

    if (!settings.enabled || settings.profile === 'silent') {
      return false
    }

    if (now - this.lastTriggerTime < 12) {
      return false // Throttled
    }
    this.lastTriggerTime = now

    const category = this.resolveCategory(keycode, settings)

    this.onTrigger({
      profile: settings.profile,
      category,
      pitch: 1.0,
      gain: 1.0,
    })

    return true
  }

  public processKeyUp(keycode: number): void {
    this.pressedKeys.delete(keycode)
  }

  public resolveCategory(keycode: number, settings: AppSettings): SpecialKeyType {
    if (!settings.specialKeysEnabled) return 'default'
    const a = settings.specialKeyAssignments

    if (keycode === 57 && a.space) return 'space'
    if ((keycode === 28 || keycode === 3612) && a.enter) return 'enter'
    if (keycode === 14 && a.backspace) return 'backspace'
    if (keycode === 15 && a.tab) return 'tab'
    if ((keycode === 57419 || keycode === 57416 || keycode === 57421 || keycode === 57424) && a.arrow) return 'arrow'
    if ((keycode === 29 || keycode === 56 || keycode === 42 || keycode === 3675) && a.modifier) return 'modifier'

    return 'default'
  }
}

describe('Keyboard Event Processing & Categorization', () => {
  it('should categorize special keys correctly', () => {
    const triggerMock = vi.fn()
    const classifier = new TestKeyClassifier(() => DEFAULT_SETTINGS, triggerMock)

    expect(classifier.resolveCategory(57, DEFAULT_SETTINGS)).toBe('space')
    expect(classifier.resolveCategory(28, DEFAULT_SETTINGS)).toBe('enter')
    expect(classifier.resolveCategory(14, DEFAULT_SETTINGS)).toBe('backspace')
    expect(classifier.resolveCategory(15, DEFAULT_SETTINGS)).toBe('tab')
    expect(classifier.resolveCategory(57419, DEFAULT_SETTINGS)).toBe('arrow')
    expect(classifier.resolveCategory(30, DEFAULT_SETTINGS)).toBe('default') // 'A' key
  })

  it('should fallback to default sound when specialKeysEnabled is false', () => {
    const settings: AppSettings = {
      ...DEFAULT_SETTINGS,
      specialKeysEnabled: false,
    }
    const classifier = new TestKeyClassifier(() => settings, vi.fn())

    expect(classifier.resolveCategory(57, settings)).toBe('default')
    expect(classifier.resolveCategory(28, settings)).toBe('default')
  })

  it('should filter out key repeats when ignoreRepeat is true', () => {
    const triggerMock = vi.fn()
    const classifier = new TestKeyClassifier(() => DEFAULT_SETTINGS, triggerMock)

    // First key press
    const first = classifier.processKeyDown(30, 100)
    expect(first).toBe(true)
    expect(triggerMock).toHaveBeenCalledTimes(1)

    // Repeated key press (key held down without keyup)
    const second = classifier.processKeyDown(30, 200)
    expect(second).toBe(false)
    expect(triggerMock).toHaveBeenCalledTimes(1)

    // Release key
    classifier.processKeyUp(30)

    // Next press succeeds
    const third = classifier.processKeyDown(30, 300)
    expect(third).toBe(true)
    expect(triggerMock).toHaveBeenCalledTimes(2)
  })

  it('should not play sound when disabled or silent profile', () => {
    const triggerMock = vi.fn()
    const disabledSettings: AppSettings = { ...DEFAULT_SETTINGS, enabled: false }
    const classifierDisabled = new TestKeyClassifier(() => disabledSettings, triggerMock)

    const res = classifierDisabled.processKeyDown(57, 100)
    expect(res).toBe(false)
    expect(triggerMock).not.toHaveBeenCalled()

    const silentSettings: AppSettings = { ...DEFAULT_SETTINGS, profile: 'silent' }
    const classifierSilent = new TestKeyClassifier(() => silentSettings, triggerMock)
    const resSilent = classifierSilent.processKeyDown(57, 100)
    expect(resSilent).toBe(false)
    expect(triggerMock).not.toHaveBeenCalled()
  })

  it('should throttle ultra-rapid bursts', () => {
    const triggerMock = vi.fn()
    const classifier = new TestKeyClassifier(() => DEFAULT_SETTINGS, triggerMock)

    const r1 = classifier.processKeyDown(30, 100)
    classifier.processKeyUp(30)
    const r2 = classifier.processKeyDown(31, 105) // only 5ms later (<12ms)
    classifier.processKeyUp(31)
    const r3 = classifier.processKeyDown(32, 120) // 20ms later (>=12ms)

    expect(r1).toBe(true)
    expect(r2).toBe(false) // throttled
    expect(r3).toBe(true)
    expect(triggerMock).toHaveBeenCalledTimes(2)
  })
})
