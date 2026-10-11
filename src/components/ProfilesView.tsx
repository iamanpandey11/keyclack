import React from 'react'
import { AppSettings, SoundProfile } from '../types/index'
import { PROFILES_DATA } from '../utils/profilesData'
import { Play, Check } from 'lucide-react'

interface ProfilesViewProps {
  settings: AppSettings
  onSelectProfile: (profile: SoundProfile) => void
  onPreviewProfile: (profile: SoundProfile) => void
}

export const ProfilesView: React.FC<ProfilesViewProps> = ({
  settings,
  onSelectProfile,
  onPreviewProfile,
}) => {
  return (
    <div className="view-container profiles-view">
      <div className="view-header">
        <div>
          <h2>Mechanical Sound Profiles</h2>
          <p className="view-subtitle">
            Curated acoustic models reproducing switch physics, keycap mass, and stabilizer resonances.
          </p>
        </div>
      </div>

      <div className="profiles-grid">
        {PROFILES_DATA.map((profile) => {
          const isActive = settings.profile === profile.id

          return (
            <div
              key={profile.id}
              className={`profile-card ${isActive ? 'is-active' : ''}`}
              style={{
                borderColor: isActive ? profile.badgeColor : undefined,
              }}
            >
              <div className="profile-card-header">
                <div className="profile-title-group">
                  <span
                    className="profile-type-pill"
                    style={{ backgroundColor: `${profile.badgeColor}22`, color: profile.badgeColor }}
                  >
                    {profile.switchType}
                  </span>
                  <h3 className="profile-name">{profile.name}</h3>
                </div>

                {isActive && (
                  <span className="active-badge" style={{ backgroundColor: profile.badgeColor }}>
                    <Check size={14} />
                    Active
                  </span>
                )}
              </div>

              <p className="profile-desc">{profile.description}</p>

              <div className="profile-specs-table">
                <div className="spec-row">
                  <span>Actuation:</span>
                  <strong>{profile.actuationForce}</strong>
                </div>
                <div className="spec-row">
                  <span>Acoustic Tone:</span>
                  <strong>{profile.acousticTone}</strong>
                </div>
              </div>

              <div className="profile-card-footer">
                {profile.id !== 'silent' && (
                  <button
                    className="btn btn-preview"
                    onClick={(e) => {
                      e.stopPropagation()
                      onPreviewProfile(profile.id)
                    }}
                    title={`Preview ${profile.name}`}
                  >
                    <Play size={14} />
                    <span>Preview</span>
                  </button>
                )}

                <button
                  className={`btn ${isActive ? 'btn-selected' : 'btn-primary'}`}
                  onClick={() => onSelectProfile(profile.id)}
                  disabled={isActive}
                >
                  {isActive ? 'Current Profile' : 'Select'}
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
