import React from 'react'
import { LayoutDashboard, Sliders, Keyboard, Settings as SettingsIcon, Info } from 'lucide-react'

export type TabType = 'dashboard' | 'profiles' | 'customization' | 'settings' | 'about'

interface NavigationProps {
  activeTab: TabType
  onSelectTab: (tab: TabType) => void
}

export const Navigation: React.FC<NavigationProps> = ({ activeTab, onSelectTab }) => {
  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} /> },
    { id: 'profiles', label: 'Sound Profiles', icon: <Sliders size={18} /> },
    { id: 'customization', label: 'Key Customization', icon: <Keyboard size={18} /> },
    { id: 'settings', label: 'Settings', icon: <SettingsIcon size={18} /> },
    { id: 'about', label: 'About & Privacy', icon: <Info size={18} /> },
  ]

  return (
    <nav className="app-nav">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onSelectTab(tab.id)}
        >
          {tab.icon}
          <span>{tab.label}</span>
        </button>
      ))}
    </nav>
  )
}
