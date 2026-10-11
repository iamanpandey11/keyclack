import React from 'react'
import { AppSettings, KeyDetectedEvent } from '../types/index'
import { PROFILES_DATA } from '../utils/profilesData'
import { Volume2, VolumeX, Play, ShieldCheck, Sparkles, Sliders, Power } from 'lucide-react'

interface DashboardViewProps {
  settings: AppSettings
  lastKey: KeyDetectedEvent | null
  onUpdateSettings: (partial: Partial<AppSettings>) => void
  onTestSound: () => void
  onNavigateToProfiles: () => void
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  settings,
  lastKey,
  onUpdateSettings,
  onTestSound,
  onNavigateToProfiles,
}) => {
  const currentProfile = PROFILES_DATA.find((p) => p.id === settings.profile) || PROFILES_DATA[0]

  return (
    <div className="view-container dashboard-view">
      {/* Master Start / Stop & Status Controller Card */}
      <section className={`card master-control-card ${settings.enabled ? 'is-active' : 'is-paused'}`}>
        <div className="master-control-content">
          <div className="master-status-indicator">
            <span className={`master-pulse-dot ${settings.enabled ? 'active' : 'paused'}`} />
            <div>
              <div className="master-status-title">
                {settings.enabled ? 'Sound Engine: Active & Playing' : 'Sound Engine: Paused & Muted'}
              </div>
              <div className="master-status-subtitle">
                {settings.enabled
                  ? 'KeyClack is listening to keystrokes. Press F9 anytime to pause.'
                  : 'Keystrokes are silent. Click the button or press F9 anytime to resume.'}
              </div>
            </div>
          </div>

          <div className="master-control-buttons">
            <button
              className={`btn ${settings.enabled ? 'btn-pause' : 'btn-resume'}`}
              onClick={() => onUpdateSettings({ enabled: !settings.enabled })}
            >
              {settings.enabled ? (
                <>
                  <VolumeX size={18} />
                  <span>Pause Sounds (Mute)</span>
                </>
              ) : (
                <>
                  <Volume2 size={18} />
                  <span>Start Sounds (Enable)</span>
                </>
              )}
            </button>

            <button
              className="btn btn-quit-outline"
              onClick={() => {
                if (window.keyclack?.quit) {
                  window.keyclack.quit()
                } else {
                  window.keyclack?.close()
                }
              }}
              title="Close and completely exit KeyClack"
            >
              <Power size={16} />
              <span>Quit App</span>
            </button>
          </div>
        </div>
      </section>

      <div className="dashboard-grid">
        {/* Main Status & Active Switch Card */}
        <section className="card hero-status-card">
          <div className="card-header">
            <div>
              <span className="card-subtitle">ACTIVE ACOUSTIC PROFILE</span>
              <h2 className="card-title">{currentProfile.name}</h2>
            </div>
            <span
              className="profile-type-badge"
              style={{ borderColor: currentProfile.badgeColor, color: currentProfile.badgeColor }}
            >
              {currentProfile.switchType}
            </span>
          </div>

          <p className="profile-description">{currentProfile.description}</p>

          <div className="specs-row">
            <div className="spec-item">
              <span className="spec-label">Actuation</span>
              <span className="spec-value">{currentProfile.actuationForce}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">Acoustics</span>
              <span className="spec-value">{currentProfile.acousticTone}</span>
            </div>
            <div className="spec-item">
              <span className="spec-label">State</span>
              <span className="spec-value highlight">
                {settings.enabled ? (settings.profile === 'silent' ? 'Muted (Silent)' : 'Active') : 'Disabled'}
              </span>
            </div>
          </div>

          <div className="card-actions">
            <button className="btn btn-primary" onClick={onTestSound}>
              <Play size={16} />
              <span>Test Keystroke</span>
            </button>
            <button className="btn btn-secondary" onClick={onNavigateToProfiles}>
              <Sliders size={16} />
              <span>Switch Profile</span>
            </button>
          </div>
        </section>

        {/* Master Volume Controller */}
        <section className="card volume-card">
          <div className="card-header">
            <div>
              <span className="card-subtitle">PLAYBACK INTENSITY</span>
              <h3 className="card-title">Master Volume</h3>
            </div>
            <div className="volume-readout">
              <Volume2 size={18} />
              <span className="volume-number">{settings.volume}%</span>
            </div>
          </div>

          <div className="slider-wrapper">
            <input
              type="range"
              min="0"
              max="100"
              value={settings.volume}
              onChange={(e) => onUpdateSettings({ volume: Number(e.target.value) })}
              className="purple-range-slider"
            />
            <div className="slider-ticks">
              <span>0%</span>
              <span>25%</span>
              <span>50%</span>
              <span>75%</span>
              <span>100%</span>
            </div>
          </div>

          <div className="volume-presets">
            {[25, 50, 65, 80, 100].map((v) => (
              <button
                key={v}
                className={`preset-btn ${settings.volume === v ? 'active' : ''}`}
                onClick={() => onUpdateSettings({ volume: v })}
              >
                {v}%
              </button>
            ))}
          </div>
        </section>

        {/* Live Keystroke Monitor */}
        <section className="card key-monitor-card">
          <div className="card-header">
            <div>
              <span className="card-subtitle">REALTIME SENSING</span>
              <h3 className="card-title">Keystroke Monitor</h3>
            </div>
            <span className="live-indicator">
              <span className="live-dot" />
              LIVE
            </span>
          </div>

          <div className="key-display-stage">
            <div className={`keycap-visual ${lastKey ? 'pressed' : ''}`}>
              <span className="keycap-text">{lastKey ? lastKey.label : 'Waiting...'}</span>
            </div>
            <span className="keycap-subtext">
              {lastKey ? `Trigger category: ${lastKey.category.toUpperCase()}` : 'Type in any application to trigger'}
            </span>
          </div>

          <div className="privacy-badge">
            <ShieldCheck size={16} className="shield-icon" />
            <p>
              <strong>Privacy Guaranteed:</strong> KeyClack intercepts low-level hardware scan codes solely to calculate audio physics. Keystrokes are never logged, buffered, or transmitted.
            </p>
          </div>
        </section>

        {/* Global Typing Readiness Banner */}
        <section className="card readiness-card">
          <div className="readiness-icon-wrap">
            <Sparkles size={24} className="sparkle-icon" />
          </div>
          <div className="readiness-content">
            <h4>Global Hook Active Across Windows</h4>
            <p>
              Type seamlessly in <strong>Visual Studio Code</strong>, <strong>Chrome</strong>, <strong>Notepad</strong>, or terminal. KeyClack works globally in the background even when minimized to the system tray.
            </p>
            <div className="hotkey-hint">
              <span>Quick Toggle Hotkey:</span>
              <kbd>{settings.globalShortcut || 'Ctrl+Alt+K'}</kbd>
            </div>
          </div>
        </section>
      </div>
    </div>
  )
}
