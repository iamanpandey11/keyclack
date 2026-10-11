import React, { useState } from 'react'
import { AppSettings } from '../types/index'
import { RotateCcw, Check, Sparkles, Power } from 'lucide-react'

interface SettingsViewProps {
  settings: AppSettings
  onUpdateSettings: (partial: Partial<AppSettings>) => void
  onResetSettings: () => void
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  onUpdateSettings,
  onResetSettings,
}) => {
  const [shortcutInput, setShortcutInput] = useState(settings.globalShortcut)
  const [shortcutSaved, setShortcutSaved] = useState(false)

  const handleSaveShortcut = (e: React.FormEvent) => {
    e.preventDefault()
    onUpdateSettings({ globalShortcut: shortcutInput.trim() })
    setShortcutSaved(true)
    setTimeout(() => setShortcutSaved(false), 2000)
  }

  return (
    <div className="view-container settings-view">
      <div className="view-header">
        <div>
          <h2>Application Settings</h2>
          <p className="view-subtitle">
            Configure Windows integration, keyboard listener behavior, and acoustic randomization.
          </p>
        </div>
      </div>

      <div className="settings-sections">
        {/* Windows Integration */}
        <section className="card settings-card">
          <h3 className="section-title">Windows Integration & Tray</h3>

          <div className="setting-row">
            <div>
              <span className="setting-label">Launch at Windows Startup</span>
              <p className="setting-description">
                Automatically start KeyClack when you log into Windows.
              </p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.launchOnStartup}
                onChange={(e) => onUpdateSettings({ launchOnStartup: e.target.checked })}
              />
              <span className="slider round" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <span className="setting-label">Start Minimized</span>
              <p className="setting-description">
                Launch directly to the system tray without popping up the main window.
              </p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.startMinimized}
                onChange={(e) => onUpdateSettings({ startMinimized: e.target.checked })}
              />
              <span className="slider round" />
            </label>
          </div>

          <div className="setting-row">
            <div>
              <span className="setting-label">Minimize to System Tray</span>
              <p className="setting-description">
                Keep playing keystroke audio in the background when the window is closed or minimized.
              </p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.minimizeToTray}
                onChange={(e) => onUpdateSettings({ minimizeToTray: e.target.checked })}
              />
              <span className="slider round" />
            </label>
          </div>
        </section>

        {/* Keyboard Hook Behavior */}
        <section className="card settings-card">
          <h3 className="section-title">Keyboard Hook Behavior</h3>

          <div className="setting-row">
            <div>
              <span className="setting-label">Ignore Key Repeats</span>
              <p className="setting-description">
                Only play clicks on initial key depression; ignore rapid repeating triggers while holding a key down.
              </p>
            </div>
            <label className="switch">
              <input
                type="checkbox"
                checked={settings.ignoreRepeat}
                onChange={(e) => onUpdateSettings({ ignoreRepeat: e.target.checked })}
              />
              <span className="slider round" />
            </label>
          </div>

          <div className="setting-row flex-col">
            <span className="setting-label">Global Mute / Toggle Shortcut</span>
            <p className="setting-description">
              Press this global hotkey from any Windows application to immediately enable or mute sounds.
            </p>
            <form onSubmit={handleSaveShortcut} className="shortcut-input-group">
              <input
                type="text"
                className="text-input"
                value={shortcutInput}
                onChange={(e) => setShortcutInput(e.target.value)}
                placeholder="e.g. CommandOrControl+Alt+K"
              />
              <button type="submit" className="btn btn-primary">
                {shortcutSaved ? <Check size={14} /> : null}
                <span>{shortcutSaved ? 'Saved' : 'Apply Hotkey'}</span>
              </button>
            </form>
            <span className="input-hint">
              Format: <code>CommandOrControl+Alt+K</code>, <code>Alt+Shift+K</code>, or <code>Ctrl+Alt+M</code>
            </span>
          </div>
        </section>

        {/* Acoustic Randomization */}
        <section className="card settings-card">
          <div className="flex-between">
            <h3 className="section-title">Natural Typing Variation</h3>
            <span className="badge-purple">
              <Sparkles size={12} />
              Human Feel
            </span>
          </div>
          <p className="setting-description mb-4">
            Subtly varies pitch and volume between keystrokes to prevent artificial &quot;machine-gun&quot; repetition.
          </p>

          <div className="setting-row slider-setting">
            <div className="slider-label-row">
              <span className="setting-label">Pitch Variance</span>
              <strong>{Math.round(settings.pitchVariance * 100)}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="0.15"
              step="0.01"
              value={settings.pitchVariance}
              onChange={(e) => onUpdateSettings({ pitchVariance: Number(e.target.value) })}
              className="purple-range-slider"
            />
          </div>

          <div className="setting-row slider-setting">
            <div className="slider-label-row">
              <span className="setting-label">Volume Jitter</span>
              <strong>{Math.round(settings.volumeVariance * 100)}%</strong>
            </div>
            <input
              type="range"
              min="0"
              max="0.15"
              step="0.01"
              value={settings.volumeVariance}
              onChange={(e) => onUpdateSettings({ volumeVariance: Number(e.target.value) })}
              className="purple-range-slider"
            />
          </div>
        </section>

        {/* Factory Reset */}
        <section className="card settings-card danger-card">
          <div className="flex-between">
            <div>
              <h3 className="section-title text-red">Reset Configuration</h3>
              <p className="setting-description">
                Restore all settings, switch profiles, and key preferences to initial factory defaults.
              </p>
            </div>
            <button className="btn btn-danger" onClick={onResetSettings}>
              <RotateCcw size={14} />
              <span>Reset All Settings</span>
            </button>
          </div>
        </section>

        {/* Exit Application */}
        <section className="card settings-card">
          <div className="flex-between">
            <div>
              <h3 className="section-title">Exit Application</h3>
              <p className="setting-description">
                Completely terminate KeyClack and stop all background audio and keyboard listeners.
              </p>
            </div>
            <button
              className="btn btn-danger"
              onClick={() => {
                if (window.keyclack?.quit) {
                  window.keyclack.quit()
                } else {
                  window.keyclack?.close()
                }
              }}
            >
              <Power size={14} />
              <span>Quit KeyClack</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  )
}
