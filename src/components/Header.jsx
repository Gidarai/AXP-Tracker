import React from 'react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../lib/useTheme'

const NAV_ITEMS = {
  player: [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'matches', label: 'Matches' },
    { key: 'history', label: 'History' },
  ],
  owner: [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'matches', label: 'Match Manager' },
    { key: 'roster', label: 'Roster' },
    { key: 'history', label: 'History' },
  ],
  admin: [
    { key: 'admin', label: 'Admin' },
    { key: 'teams', label: 'Teams' },
    { key: 'users', label: 'Users' },
    { key: 'matches', label: 'Matches' },
    { key: 'dashboard', label: 'Dashboard' },
  ],
}

export default function Header({ view, setView, role, hasTeam }) {
  const { profile, user, signOut } = useAuth()
  const { theme, toggleTheme } = useTheme(user?.id)
  const items = hasTeam || role === 'admin' ? (NAV_ITEMS[role] || NAV_ITEMS.player) : []

  return (
    <header className="app-header">
      <div className="header-inner">
        <button className="header-brand" onClick={() => setView('dashboard')}>
          <div className="header-logo">AXP</div>
          <div>
            <h1 className="header-title">AXP Tracker</h1>
            <div className="header-subtitle">Futsal Performance Tracker</div>
          </div>
        </button>
        <nav className="header-nav">
          {items.map((item) => (
            <button
              key={item.key}
              className={`nav-btn ${view === item.key ? 'active' : ''}`}
              onClick={() => setView(item.key)}
            >
              {item.label}
            </button>
          ))}
          <button className="nav-btn player-switch-btn" onClick={signOut}>
            <span className="player-switch-avatar">
              {(profile?.username || '?').charAt(0).toUpperCase()}
            </span>
            Sign Out
          </button>
          <button className="theme-toggle" onClick={toggleTheme} title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
            {theme === 'dark' ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="5"/>
                <line x1="12" y1="1" x2="12" y2="3"/>
                <line x1="12" y1="21" x2="12" y2="23"/>
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                <line x1="1" y1="12" x2="3" y2="12"/>
                <line x1="21" y1="12" x2="23" y2="12"/>
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
              </svg>
            )}
          </button>
        </nav>
      </div>
    </header>
  )
}
