import { useEffect, useState, useRef } from 'react'
import './App.css'
import { AppSettings, HookStatus, KeyDetectedEvent, SoundProfile, SpecialKeyType } from './types/index'
import { DEFAULT_SETTINGS, validateSettings } from './utils/settingsValidator'
import { globalAudioEngine } from './audio/audioEngine'
import { Header } from './components/Header'
import { Navigation, TabType } from './components/Navigation'
import { DashboardView } from './components/DashboardView'
import { ProfilesView } from './components/ProfilesView'
import { KeyCustomizationView } from './components/KeyCustomizationView'
import { SettingsView } from './components/SettingsView'
import { AboutView } from './components/AboutView'

export function App() {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard')
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS)
  const [hookStatus, setHookStatus] = useState<HookStatus>({ active: false })
  const [lastKey, setLastKey] = useState<KeyDetectedEvent | null>(null)
  const [isLoaded, setIsLoaded] = useState(false)

  // Initialize and load settings from Electron main process
  useEffect(() => {
    async function init() {
      if (window.keyclack) {
        try {
          const loadedSettings = await window.keyclack.getSettings()
          setSettings(loadedSettings)
          globalAudioEngine.setVolume(loadedSettings.volume)
          globalAudioEngine.setMuted(!loadedSettings.enabled)

          const status = await window.keyclack.getHookStatus()
          setHookStatus(status)
        } catch (err) {
          console.error('[KeyClack UI] Failed to load initial settings:', err)
        }
      } else {
        // Fallback for browser development mode
        const local = localStorage.getItem('keyclack-settings')
        if (local) {
          try {
            const parsed = JSON.parse(local)
            const validated = validateSettings(parsed)
            setSettings(validated)
            globalAudioEngine.setVolume(validated.volume)
            globalAudioEngine.setMuted(!validated.enabled)
          } catch {
            // ignore
          }
        }
        setHookStatus({ active: true })
      }
      setIsLoaded(true)
    }

    init()
  }, [])

  const lastWindowKeyDownTimeRef = useRef<number>(0)
  const pressedKeysRef = useRef<Set<string>>(new Set())

  // Synchronous keydown handler and global IPC subscription
  useEffect(() => {
    // 1. Direct synchronous native keydown listener for 0ms in-window typing
    const handleSyncKeyDown = (e: KeyboardEvent) => {
      if (e.repeat && settings.ignoreRepeat) return
      if (pressedKeysRef.current.has(e.code) && settings.ignoreRepeat) return

      pressedKeysRef.current.add(e.code)
      lastWindowKeyDownTimeRef.current = performance.now()

      let category: SpecialKeyType = 'default'
      let label = 'Key'
      if (e.code === 'Space') {
        category = 'space'
        label = 'Space'
      } else if (e.code === 'Enter') {
        category = 'enter'
        label = 'Enter'
      } else if (e.code === 'Backspace') {
        category = 'backspace'
        label = 'Backspace'
      } else if (e.code === 'Tab') {
        category = 'tab'
        label = 'Tab'
      } else if (e.code.startsWith('Arrow')) {
        category = 'arrow'
        label = 'Arrow'
      } else if (e.code.includes('Control') || e.code.includes('Shift') || e.code.includes('Alt') || e.code.includes('Meta')) {
        category = 'modifier'
        label = 'Modifier'
      }

      if (settings.enabled && settings.profile !== 'silent') {
        // Direct synchronous trigger - ZERO latency
        globalAudioEngine.play({
          profile: settings.profile,
          category: settings.specialKeysEnabled ? category : 'default',
          pitch: 1.0 + (Math.random() * 2 - 1) * settings.pitchVariance,
          gain: 1.0 + (Math.random() * 2 - 1) * settings.volumeVariance,
        })
      }

      if (settings.showLastKey) {
        setLastKey({ label, category })
      }
    }

    const handleSyncKeyUp = (e: KeyboardEvent) => {
      pressedKeysRef.current.delete(e.code)
    }

    window.addEventListener('keydown', handleSyncKeyDown, { capture: true })
    window.addEventListener('keyup', handleSyncKeyUp, { capture: true })

    // 2. Global background hook subscriber (when typing in Notepad, VS Code, Chrome, etc.)
    let unsubSound: () => void = () => {}
    let unsubKey: () => void = () => {}
    let unsubSettings: () => void = () => {}

    if (window.keyclack) {
      unsubSound = window.keyclack.onPlaySound((event) => {
        // If window keydown already played synchronously within 50ms, deduplicate
        const elapsed = performance.now() - lastWindowKeyDownTimeRef.current
        if (elapsed < 50) return

        globalAudioEngine.play(event)
      })

      unsubKey = window.keyclack.onKeyDetected((event) => {
        const elapsed = performance.now() - lastWindowKeyDownTimeRef.current
        if (elapsed < 50) return
        setLastKey(event)
      })

      unsubSettings = window.keyclack.onSettingsChanged((updated) => {
        setSettings(updated)
        globalAudioEngine.setVolume(updated.volume)
        globalAudioEngine.setMuted(!updated.enabled)
      })
    }

    return () => {
      window.removeEventListener('keydown', handleSyncKeyDown, { capture: true })
      window.removeEventListener('keyup', handleSyncKeyUp, { capture: true })
      unsubSound()
      unsubKey()
      unsubSettings()
    }
  }, [settings])

  const handleUpdateSettings = async (partial: Partial<AppSettings>) => {
    const next = { ...settings, ...partial }
    setSettings(next)

    if (partial.volume !== undefined) {
      globalAudioEngine.setVolume(partial.volume)
    }
    if (partial.enabled !== undefined) {
      globalAudioEngine.setMuted(!partial.enabled)
    }

    if (window.keyclack) {
      try {
        const saved = await window.keyclack.updateSettings(partial)
        setSettings(saved)
      } catch (err) {
        console.error('[KeyClack UI] Failed to update settings:', err)
      }
    } else {
      localStorage.setItem('keyclack-settings', JSON.stringify(next))
    }
  }

  const handleResetSettings = async () => {
    if (window.keyclack) {
      try {
        const reset = await window.keyclack.resetSettings()
        setSettings(reset)
        globalAudioEngine.setVolume(reset.volume)
        globalAudioEngine.setMuted(!reset.enabled)
      } catch (err) {
        console.error('[KeyClack UI] Reset failed:', err)
      }
    } else {
      setSettings(DEFAULT_SETTINGS)
      localStorage.removeItem('keyclack-settings')
      globalAudioEngine.setVolume(DEFAULT_SETTINGS.volume)
      globalAudioEngine.setMuted(!DEFAULT_SETTINGS.enabled)
    }
  }

  const handleToggleEnabled = () => {
    handleUpdateSettings({ enabled: !settings.enabled })
  }

  const handleSelectProfile = (profile: SoundProfile) => {
    handleUpdateSettings({ profile })
    globalAudioEngine.testSound(profile, 'default')
  }

  const handlePreviewProfile = (profile: SoundProfile) => {
    globalAudioEngine.testSound(profile, 'default')
  }

  const handlePreviewKey = (category: SpecialKeyType) => {
    globalAudioEngine.testSound(settings.profile, category)
  }

  const handleTestSound = () => {
    if (window.keyclack) {
      window.keyclack.testSound(settings.profile, 'default')
    } else {
      globalAudioEngine.testSound(settings.profile, 'default')
    }
  }

  if (!isLoaded) {
    return (
      <div className="loading-screen">
        <div className="loader-spinner" />
        <span>Initializing KeyClack Audio Engine...</span>
      </div>
    )
  }

  return (
    <div className="keyclack-app">
      <Header
        settings={settings}
        hookStatus={hookStatus}
        onToggleEnabled={handleToggleEnabled}
      />

      <Navigation activeTab={activeTab} onSelectTab={setActiveTab} />

      <main className="app-main-content">
        {activeTab === 'dashboard' && (
          <DashboardView
            settings={settings}
            lastKey={lastKey}
            onUpdateSettings={handleUpdateSettings}
            onTestSound={handleTestSound}
            onNavigateToProfiles={() => setActiveTab('profiles')}
          />
        )}

        {activeTab === 'profiles' && (
          <ProfilesView
            settings={settings}
            onSelectProfile={handleSelectProfile}
            onPreviewProfile={handlePreviewProfile}
          />
        )}

        {activeTab === 'customization' && (
          <KeyCustomizationView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onPreviewKey={handlePreviewKey}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetSettings={handleResetSettings}
          />
        )}

        {activeTab === 'about' && <AboutView />}
      </main>

      <footer className="app-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-title">KeyClack</span>
            <span className="footer-heart">Made with ❤️ for mechanical keyboard enthusiasts</span>
          </div>
          <div className="footer-status">
            <span className="footer-badge">v1.0.0</span>
            <span className="footer-dot">•</span>
            <span className="footer-privacy">100% Offline &amp; Safe</span>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
