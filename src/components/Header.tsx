import React from 'react'
import { AppSettings, HookStatus } from '../types/index'
import { Volume2, VolumeX, Power, Minus, X } from 'lucide-react'

interface HeaderProps {
  settings: AppSettings
  hookStatus: HookStatus
  onToggleEnabled: () => void
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  hookStatus,
  onToggleEnabled,
}) => {
  const handleMinimize = () => {
    window.keyclack?.minimize()
  }

  const handleClose = () => {
    if (window.keyclack?.quit) {
      window.keyclack.quit()
    } else {
      window.keyclack?.close()
    }
  }

  return (
    <header className="app-header">
      <div className="header-brand">
        <img src="/keyclack-icon.png" alt="KeyClack" className="header-logo-img" width="30" height="30" />
        <div className="brand-text">
          <span className="brand-title">KEYCLACK</span>
          <span className="brand-version">v1.0.0</span>
        </div>
      </div>

      <div className="header-status-group">
        <div className={`status-pill ${hookStatus.active ? 'active' : 'inactive'}`}>
          <span className="status-dot" />
          <span>{hookStatus.active ? 'Listener Active' : (hookStatus.error ? 'Hook Error' : 'Standby')}</span>
        </div>

        <button
          className={`quick-power-btn ${settings.enabled ? 'is-enabled' : 'is-muted'}`}
          onClick={onToggleEnabled}
          title={settings.enabled ? 'Pause / Mute KeyClack (F9)' : 'Start / Enable KeyClack (F9)'}
        >
          {settings.enabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          <span>{settings.enabled ? 'Sounds ON' : 'Paused'}</span>
          <Power size={14} className="power-icon" />
        </button>

        <div className="window-controls">
          <button className="win-btn" onClick={handleMinimize} title="Minimize to Taskbar">
            <Minus size={14} />
          </button>
          <button className="win-btn win-btn-close" onClick={handleClose} title="Quit KeyClack Completely">
            <X size={14} />
          </button>
        </div>
      </div>
    </header>
  )
}
