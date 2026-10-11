import { describe, it, expect } from 'vitest'
import { DEFAULT_SETTINGS, validateSettings } from '../src/utils/settingsValidator'
import { SoundProfile } from '../src/types/index'

describe('KeyClack Settings Validation & Defaults', () => {
  it('should return valid default settings when passed empty or null input', () => {
    const fromNull = validateSettings(null)
    const fromUndefined = validateSettings(undefined)
    const fromEmpty = validateSettings({})

    expect(fromNull).toEqual(DEFAULT_SETTINGS)
    expect(fromUndefined).toEqual(DEFAULT_SETTINGS)
    expect(fromEmpty).toEqual(DEFAULT_SETTINGS)
  })

  it('should have correct default values', () => {
    expect(DEFAULT_SETTINGS.enabled).toBe(true)
    expect(DEFAULT_SETTINGS.profile).toBe('blue')
    expect(DEFAULT_SETTINGS.volume).toBe(65)
    expect(DEFAULT_SETTINGS.ignoreRepeat).toBe(true)
    expect(DEFAULT_SETTINGS.specialKeysEnabled).toBe(true)
    expect(DEFAULT_SETTINGS.minimizeToTray).toBe(true)
    expect(DEFAULT_SETTINGS.launchOnStartup).toBe(false)
  })

  it('should clamp volume within [0, 100]', () => {
    expect(validateSettings({ volume: -20 }).volume).toBe(0)
    expect(validateSettings({ volume: 150 }).volume).toBe(100)
    expect(validateSettings({ volume: 42.4 }).volume).toBe(42)
    expect(validateSettings({ volume: 'not-a-number' }).volume).toBe(DEFAULT_SETTINGS.volume)
  })

  it('should validate sound profiles and fallback on invalid profile', () => {
    const validProfiles: SoundProfile[] = ['blue', 'brown', 'red', 'thock', 'onestroke', 'typingdotcom', 'silent']
    for (const p of validProfiles) {
      expect(validateSettings({ profile: p }).profile).toBe(p)
    }

    expect(validateSettings({ profile: 'unknown_switch' }).profile).toBe('blue')
  })

  it('should clamp pitch variance and volume variance within [0.0, 0.2]', () => {
    expect(validateSettings({ pitchVariance: -0.5 }).pitchVariance).toBe(0)
    expect(validateSettings({ pitchVariance: 0.85 }).pitchVariance).toBe(0.2)
    expect(validateSettings({ volumeVariance: 0.12 }).volumeVariance).toBe(0.12)
  })

  it('should validate special key assignments correctly', () => {
    const custom = validateSettings({
      specialKeyAssignments: {
        space: true,
        enter: false,
        backspace: true,
        tab: false,
        arrow: false,
        modifier: true,
      },
    })

    expect(custom.specialKeyAssignments.space).toBe(true)
    expect(custom.specialKeyAssignments.enter).toBe(false)
    expect(custom.specialKeyAssignments.modifier).toBe(true)
    expect(custom.specialKeyAssignments.tab).toBe(false)
  })
})
