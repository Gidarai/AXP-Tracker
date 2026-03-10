import React, { useState, useCallback } from 'react'
import { useAuth } from './context/AuthContext'
import { useTheme } from './lib/useTheme'
import Header from './components/Header'
import LoginPage from './components/Auth/LoginPage'
import SignUpPage from './components/Auth/SignUpPage'
import PlayerMatchList from './components/Player/PlayerMatchList'
import PlayerMatchSheet from './components/Player/PlayerMatchSheet'
import PlayerHistory from './components/Player/PlayerHistory'
import PlayerDashboard from './components/Player/PlayerDashboard'
import OwnerPanel from './components/Owner/OwnerPanel'
import MatchManager from './components/Owner/MatchManager'
import TeamRoster from './components/Owner/TeamRoster'
import AdminPanel from './components/Admin/AdminPanel'
import TeamManager from './components/Admin/TeamManager'
import UserManager from './components/Admin/UserManager'
import InvitesBanner from './components/Shared/InvitesBanner'

export default function App() {
  const { user, profile, team, loading } = useAuth()
  useTheme(user?.id) // Apply saved theme on mount
  const [authPage, setAuthPage] = useState('login')
  const [view, setView] = useState('dashboard')
  const [selectedMatchId, setSelectedMatchId] = useState(null)
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }, [])

  const openMatchSheet = useCallback((matchId) => {
    setSelectedMatchId(matchId)
    setView('sheet')
  }, [])

  const handleSetView = useCallback((v) => {
    if (v !== 'sheet') setSelectedMatchId(null)
    setView(v)
  }, [])

  // Loading
  if (loading) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">AXP</div>
          <p className="auth-subtitle">Loading...</p>
        </div>
      </div>
    )
  }

  // Not logged in
  if (!user) {
    if (authPage === 'signup') {
      return <SignUpPage onSwitchToLogin={() => setAuthPage('login')} />
    }
    return <LoginPage onSwitchToSignUp={() => setAuthPage('signup')} />
  }

  const role = profile?.role || 'player'

  // Player with no team
  if (role === 'player' && !team) {
    return (
      <div>
        <Header view={view} setView={handleSetView} role={role} hasTeam={false} />
        <main className="app-container">
          <InvitesBanner showToast={showToast} />
          <div className="no-team-message">
            <h2>Welcome, {profile?.username || 'Player'}!</h2>
            <p>You're not on a team yet. Wait for a team owner to invite you.</p>
          </div>
        </main>
        {toast && <div className="toast">{toast}</div>}
      </div>
    )
  }

  // Render view based on role
  const renderView = () => {
    // Admin views
    if (role === 'admin') {
      switch (view) {
        case 'admin': return <AdminPanel />
        case 'teams': return <TeamManager showToast={showToast} />
        case 'users': return <UserManager showToast={showToast} />
        case 'matches': return <MatchManager showToast={showToast} />
        case 'dashboard': return <PlayerDashboard />
        default: return <AdminPanel />
      }
    }

    // Owner views
    if (role === 'owner') {
      switch (view) {
        case 'dashboard': return <PlayerDashboard />
        case 'matches': return <MatchManager showToast={showToast} />
        case 'roster': return <TeamRoster showToast={showToast} />
        case 'sheet':
          return selectedMatchId
            ? <PlayerMatchSheet matchId={selectedMatchId} onBack={() => handleSetView('matches')} showToast={showToast} />
            : <MatchManager showToast={showToast} />
        case 'history': return <PlayerHistory />
        default: return <PlayerDashboard />
      }
    }

    // Player views
    switch (view) {
      case 'dashboard': return <PlayerDashboard />
      case 'matches': return <PlayerMatchList onSelectMatch={openMatchSheet} />
      case 'sheet':
        return selectedMatchId
          ? <PlayerMatchSheet matchId={selectedMatchId} onBack={() => handleSetView('matches')} showToast={showToast} />
          : <PlayerMatchList onSelectMatch={openMatchSheet} />
      case 'history': return <PlayerHistory />
      default: return <PlayerDashboard />
    }
  }

  return (
    <div>
      <Header view={view} setView={handleSetView} role={role} hasTeam={!!team} />
      <main className="app-container">
        <InvitesBanner showToast={showToast} />
        {renderView()}
      </main>
      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
