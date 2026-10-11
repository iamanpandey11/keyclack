import React from 'react'
import { AppSettings, SpecialKeyType, SpecialKeyAssignments } from '../types/index'
import { DEFAULT_SPECIAL_KEYS } from '../utils/settingsValidator'
import { Play, RotateCcw } from 'lucide-react'

interface KeyCustomizationViewProps {
  settings: AppSettings
  onUpdateSettings: (partial: Partial<AppSettings>) => void
  onPreviewKey: (category: SpecialKeyType) => void
}

interface KeyConfigItem {
  id: keyof SpecialKeyAssignments
  category: SpecialKeyType
  name: string
  keycapSize: string
  description: string
}

export const KeyCustomizationView: React.FC<KeyCustomizationViewProps> = ({
  settings,
  onUpdateSettings,
  onPreviewKey,
}) => {
  const specialKeyList: KeyConfigItem[] = [
    {
      id: 'space',
      category: 'space',
      name: 'Spacebar',
      keycapSize: '6.25u Stabilized',
      description: 'Hollow, deep resonance modeling plate stabilizers and large keycap mass.',
    },
    {
      id: 'enter',
      category: 'enter',
      name: 'Enter Key',
      keycapSize: '2.25u Stabilized',
      description: 'Solid return clack with medium acoustic body and stabilizer balance.',
    },
    {
      id: 'backspace',
      category: 'backspace',
      name: 'Backspace',
      keycapSize: '2.0u Keycap',
      description: 'Sharp, responsive retraction snap with quick decay envelope.',
    },
    {
      id: 'tab',
      category: 'tab',
      name: 'Tab Key',
      keycapSize: '1.5u Keycap',
      description: 'Crisp tactile switch clack tuned for frequent indents and transitions.',
    },
    {
      id: 'arrow',
      category: 'arrow',
      name: 'Arrow Keys',
      keycapSize: '1.0u Cluster',
      description: 'Lightweight cluster tap for directional navigation and gaming.',
    },
    {
      id: 'modifier',
      category: 'modifier',
      name: 'Modifier Keys',
      keycapSize: 'Shift, Ctrl, Alt, Win',
      description: 'Optional subtle acoustic feedback when engaging modifier keys.',
    },
  ]

  const handleToggleKey = (keyId: keyof SpecialKeyAssignments, value: boolean) => {
    onUpdateSettings({
      specialKeyAssignments: {
        ...settings.specialKeyAssignments,
        [keyId]: value,
      },
    })
  }

  const handleRestoreDefaults = () => {
    onUpdateSettings({
      specialKeysEnabled: true,
      specialKeyAssignments: { ...DEFAULT_SPECIAL_KEYS },
    })
  }

  return (
    <div className="view-container customization-view">
      <div className="view-header flex-between">
        <div>
          <h2>Special Key Sound Customization</h2>
          <p className="view-subtitle">
            Configure dedicated sound samples for larger stabilized keys versus standard alphanumeric keys.
          </p>
        </div>

        <button className="btn btn-secondary" onClick={handleRestoreDefaults}>
          <RotateCcw size={14} />
          <span>Reset Defaults</span>
        </button>
      </div>

      {/* Master Toggle Card */}
      <div className="card toggle-banner">
        <div className="banner-left">
          <label className="switch-label-title">Enable Distinct Special Key Sounds</label>
          <p className="banner-desc">
            When disabled, all keys play the active profile&apos;s default key clack sample.
          </p>
        </div>
        <label className="switch">
          <input
            type="checkbox"
            checked={settings.specialKeysEnabled}
            onChange={(e) => onUpdateSettings({ specialKeysEnabled: e.target.checked })}
          />
          <span className="slider round" />
        </label>
      </div>

      {/* Grid of Special Keys */}
      <div className="special-keys-grid">
        {specialKeyList.map((item) => {
          const isAssigned = settings.specialKeysEnabled && settings.specialKeyAssignments[item.id]

          return (
            <div
              key={item.id}
              className={`special-key-card ${isAssigned ? 'active' : 'disabled'}`}
            >
              <div className="key-header">
                <div>
                  <span className="keycap-badge">{item.keycapSize}</span>
                  <h3 className="key-name">{item.name}</h3>
                </div>

                <label className="switch">
                  <input
                    type="checkbox"
                    disabled={!settings.specialKeysEnabled}
                    checked={settings.specialKeyAssignments[item.id]}
                    onChange={(e) => handleToggleKey(item.id, e.target.checked)}
                  />
                  <span className="slider round" />
                </label>
              </div>

              <p className="key-desc">{item.description}</p>

              <div className="key-footer">
                <button
                  className="btn btn-preview"
                  onClick={() => onPreviewKey(item.category)}
                  title={`Preview ${item.name}`}
                >
                  <Play size={14} />
                  <span>Preview Sound</span>
                </button>

                <span className="sample-status">
                  {isAssigned ? 'Distinct Sample' : 'Standard Fallback'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
