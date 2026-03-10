import React from 'react'

export default function Header({ view, setView, player, onSwitchPlayer }) {
  return (
    <header className="app-header">
      <div className="header-inner">
        <button className="header-brand" onClick={onSwitchPlayer}>
          <div className="header-logo">AXP</div>
          <div>
            <h1 className="header-title">AXP Tracker</h1>
            <div className="header-subtitle">Futsal Performance Tracker</div>
          </div>
        </button>
        <nav className="header-nav">
          <button
            className={`nav-btn ${view === 'dashboard' ? 'active' : ''}`}
            onClick={() => setView('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={`nav-btn ${view === 'match' ? 'active' : ''}`}
            onClick={() => setView('match')}
          >
            Match Sheet
          </button>
          <button
            className={`nav-btn ${view === 'history' ? 'active' : ''}`}
            onClick={() => setView('history')}
          >
            History
          </button>
          <button className="nav-btn player-switch-btn" onClick={onSwitchPlayer}>
            <span className="player-switch-avatar">{player.name.charAt(0).toUpperCase()}</span>
            {player.name}
          </button>
        </nav>
      </div>
    </header>
  )
}
