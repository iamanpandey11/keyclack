import React from 'react'
import { ShieldCheck, Heart, Terminal, Music } from 'lucide-react'

export const AboutView: React.FC = () => {
  return (
    <div className="view-container about-view">
      <div className="view-header">
        <div>
          <h2>About KeyClack</h2>
          <p className="view-subtitle">
            A high-performance Windows desktop mechanical keyboard sound engine.
          </p>
        </div>
      </div>

      <div className="about-grid">
        {/* Privacy First Architecture */}
        <section className="card about-card highlight-border">
          <div className="card-header-icon">
            <ShieldCheck size={28} className="icon-purple" />
            <div>
              <h3 className="section-title">Strict Privacy Architecture</h3>
              <span className="card-subtitle">Zero text collection by design</span>
            </div>
          </div>

          <p className="about-text">
            KeyClack is built strictly for audio feedback and respects your complete privacy:
          </p>
          <ul className="about-list">
            <li>
              <strong>No Keylogging:</strong> Keystroke characters, typed text, passwords, and clipboard data are never recorded, buffered, or saved.
            </li>
            <li>
              <strong>Scan Code Routing:</strong> Only raw low-level virtual scan codes are mapped directly to physical acoustic voice triggers.
            </li>
            <li>
              <strong>100% Offline:</strong> KeyClack contains no telemetry, no tracking analytics, and makes zero network requests.
            </li>
            <li>
              <strong>Security Boundaries:</strong> Elevated Windows UAC secure desktops remain protected by Windows operating system boundaries.
            </li>
          </ul>
        </section>

        {/* Acoustic Engine & Assets */}
        <section className="card about-card">
          <div className="card-header-icon">
            <Music size={28} className="icon-purple" />
            <div>
              <h3 className="section-title">Audio Modeling & Licenses</h3>
              <span className="card-subtitle">Synthetically Modeled Acoustic Profiles</span>
            </div>
          </div>

          <p className="about-text">
            All bundled sound assets are synthetically modeled 44.1 kHz 16-bit PCM WAV recordings capturing the physical impact dynamics of mechanical key switches:
          </p>
          <ul className="about-list">
            <li>
              <strong>Blue Profile:</strong> Click-leaf metal resonance snap (~3.3 kHz) + housing impact.
            </li>
            <li>
              <strong>Brown Profile:</strong> POM stem tactile friction bump + nylon bottom-out clack.
            </li>
            <li>
              <strong>Red Profile:</strong> Linear stem glide + direct polycarbonate housing strike.
            </li>
            <li>
              <strong>Creamy Thock:</strong> Low-pass filtered PBT keycap mass and lubricated nylon housing.
            </li>
            <li>
              <strong>License:</strong> CC0 1.0 Universal (Public Domain) &amp; MIT License.
            </li>
          </ul>
        </section>

        {/* App Info & Diagnostics */}
        <section className="card about-card">
          <div className="card-header-icon">
            <Terminal size={28} className="icon-purple" />
            <div>
              <h3 className="section-title">Engine Specifications</h3>
              <span className="card-subtitle">System &amp; Runtime Information</span>
            </div>
          </div>

          <div className="info-table">
            <div className="info-row">
              <span>Application Name:</span>
              <strong>KeyClack for Windows</strong>
            </div>
            <div className="info-row">
              <span>Version:</span>
              <strong>1.0.0 (Production)</strong>
            </div>
            <div className="info-row">
              <span>Platform:</span>
              <strong>Windows x64 (Win32)</strong>
            </div>
            <div className="info-row">
              <span>Audio Subsystem:</span>
              <strong>Low-latency WASAPI / Web Audio API</strong>
            </div>
            <div className="info-row">
              <span>Global Hook Engine:</span>
              <strong>uiohook-napi (libuiohook)</strong>
            </div>
            <div className="info-row">
              <span>Target Runtime:</span>
              <strong>Electron 30 / Node 20+ / React 18</strong>
            </div>
          </div>
        </section>

        {/* Credits */}
        <section className="card about-card credits-card">
          <Heart size={20} className="heart-icon" />
          <p>
            Crafted with passion for mechanical keyboard enthusiasts, tactile typing lovers, and minimalists.
          </p>
          <span className="copy">© {new Date().getFullYear()} KeyClack. Open source MIT.</span>
        </section>
      </div>
    </div>
  )
}
