export type SoundProfile = 'blue' | 'brown' | 'red' | 'thock' | 'onestroke' | 'typingdotcom' | 'silent'

export type SpecialKeyType =
  | 'space'
  | 'enter'
  | 'backspace'
  | 'tab'
  | 'arrow'
  | 'modifier'
  | 'default'

export interface SpecialKeyAssignments {
  space: boolean
  enter: boolean
  backspace: boolean
  tab: boolean
  arrow: boolean
  modifier: boolean
}

export interface AppSettings {
  enabled: boolean
  profile: SoundProfile
  volume: number // 0 - 100
  specialKeysEnabled: boolean
  specialKeyAssignments: SpecialKeyAssignments
  ignoreRepeat: boolean
  pitchVariance: number // 0.0 - 0.2 (random detune)
  volumeVariance: number // 0.0 - 0.2 (random volume jitter)
  minimizeToTray: boolean
  startMinimized: boolean
  launchOnStartup: boolean
  globalShortcut: string
  showLastKey: boolean
}

export interface ProfileMetadata {
  id: SoundProfile
  name: string
  switchType: 'Clicky' | 'Tactile' | 'Linear' | 'Deep' | 'Custom' | 'Silent'
  description: string
  actuationForce: string
  acousticTone: string
  badgeColor: string
}

export interface KeySoundEvent {
  profile: SoundProfile
  category: SpecialKeyType
  pitch: number
  gain: number
}

export interface KeyDetectedEvent {
  label: string
  category: SpecialKeyType
}

export interface HookStatus {
  active: boolean
  error?: string
}

export interface KeyclackAPI {
  getSettings: () => Promise<AppSettings>
  updateSettings: (settings: Partial<AppSettings>) => Promise<AppSettings>
  resetSettings: () => Promise<AppSettings>
  getHookStatus: () => Promise<HookStatus>
  testSound: (profile?: SoundProfile, category?: SpecialKeyType) => Promise<void>
  onPlaySound: (callback: (event: KeySoundEvent) => void) => () => void
  onKeyDetected: (callback: (event: KeyDetectedEvent) => void) => () => void
  onSettingsChanged: (callback: (settings: AppSettings) => void) => () => void
  minimize: () => void
  close: () => void
  quit: () => void
}

declare global {
  interface Window {
    keyclack?: KeyclackAPI
  }
}
