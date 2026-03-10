import React from 'react'
import { useAuth } from '../context/AuthContext'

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
  const { profile, signOut } = useAuth()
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
        </nav>
      </div>
    </header>
  )
}
