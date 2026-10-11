import { AppSettings, SoundProfile, SpecialKeyAssignments } from '../types/index'

export const DEFAULT_SPECIAL_KEYS: SpecialKeyAssignments = {
  space: true,
  enter: true,
  backspace: true,
  tab: true,
  arrow: true,
  modifier: false,
}

export const DEFAULT_SETTINGS: AppSettings = {
  enabled: true,
  profile: 'blue',
  volume: 65,
  specialKeysEnabled: true,
  specialKeyAssignments: { ...DEFAULT_SPECIAL_KEYS },
  ignoreRepeat: true,
  pitchVariance: 0.05,
  volumeVariance: 0.05,
  minimizeToTray: true,
  startMinimized: false,
  launchOnStartup: false,
  globalShortcut: 'CommandOrControl+Alt+K',
  showLastKey: true,
}

const VALID_PROFILES: SoundProfile[] = ['blue', 'brown', 'red', 'thock', 'onestroke', 'typingdotcom', 'silent']

export function validateSettings(raw: unknown): AppSettings {
  if (!raw || typeof raw !== 'object') {
    return { ...DEFAULT_SETTINGS }
  }

  const data = raw as Record<string, unknown>

  const profile = VALID_PROFILES.includes(data.profile as SoundProfile)
    ? (data.profile as SoundProfile)
    : DEFAULT_SETTINGS.profile

  const volume = typeof data.volume === 'number' && !isNaN(data.volume)
    ? Math.max(0, Math.min(100, Math.round(data.volume)))
    : DEFAULT_SETTINGS.volume

  const pitchVariance = typeof data.pitchVariance === 'number' && !isNaN(data.pitchVariance)
    ? Math.max(0, Math.min(0.2, data.pitchVariance))
    : DEFAULT_SETTINGS.pitchVariance

  const volumeVariance = typeof data.volumeVariance === 'number' && !isNaN(data.volumeVariance)
    ? Math.max(0, Math.min(0.2, data.volumeVariance))
    : DEFAULT_SETTINGS.volumeVariance

  const rawSpecialKeys = (typeof data.specialKeyAssignments === 'object' && data.specialKeyAssignments !== null)
    ? (data.specialKeyAssignments as Record<string, unknown>)
    : {}

  const specialKeyAssignments: SpecialKeyAssignments = {
    space: typeof rawSpecialKeys.space === 'boolean' ? rawSpecialKeys.space : DEFAULT_SPECIAL_KEYS.space,
    enter: typeof rawSpecialKeys.enter === 'boolean' ? rawSpecialKeys.enter : DEFAULT_SPECIAL_KEYS.enter,
    backspace: typeof rawSpecialKeys.backspace === 'boolean' ? rawSpecialKeys.backspace : DEFAULT_SPECIAL_KEYS.backspace,
    tab: typeof rawSpecialKeys.tab === 'boolean' ? rawSpecialKeys.tab : DEFAULT_SPECIAL_KEYS.tab,
    arrow: typeof rawSpecialKeys.arrow === 'boolean' ? rawSpecialKeys.arrow : DEFAULT_SPECIAL_KEYS.arrow,
    modifier: typeof rawSpecialKeys.modifier === 'boolean' ? rawSpecialKeys.modifier : DEFAULT_SPECIAL_KEYS.modifier,
  }

  return {
    enabled: typeof data.enabled === 'boolean' ? data.enabled : DEFAULT_SETTINGS.enabled,
    profile,
    volume,
    specialKeysEnabled: typeof data.specialKeysEnabled === 'boolean' ? data.specialKeysEnabled : DEFAULT_SETTINGS.specialKeysEnabled,
    specialKeyAssignments,
    ignoreRepeat: typeof data.ignoreRepeat === 'boolean' ? data.ignoreRepeat : DEFAULT_SETTINGS.ignoreRepeat,
    pitchVariance,
    volumeVariance,
    minimizeToTray: typeof data.minimizeToTray === 'boolean' ? data.minimizeToTray : DEFAULT_SETTINGS.minimizeToTray,
    startMinimized: typeof data.startMinimized === 'boolean' ? data.startMinimized : DEFAULT_SETTINGS.startMinimized,
    launchOnStartup: typeof data.launchOnStartup === 'boolean' ? data.launchOnStartup : DEFAULT_SETTINGS.launchOnStartup,
    globalShortcut: typeof data.globalShortcut === 'string' && data.globalShortcut.trim().length > 0
      ? data.globalShortcut
      : DEFAULT_SETTINGS.globalShortcut,
    showLastKey: typeof data.showLastKey === 'boolean' ? data.showLastKey : DEFAULT_SETTINGS.showLastKey,
  }
}
