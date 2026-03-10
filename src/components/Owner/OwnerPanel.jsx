import React from 'react'
import { useAuth } from '../../context/AuthContext'

export default function OwnerPanel({ setView }) {
  const { team, profile } = useAuth()

  return (
    <div>
      <div className="section-title">Owner Panel</div>
      <div className="admin-cards">
        <div className="admin-card" onClick={() => setView('matches')}>
          <div className="admin-card-title">Match Manager</div>
          <div className="admin-card-desc">Create and close matches for your team</div>
        </div>
        <div className="admin-card" onClick={() => setView('roster')}>
          <div className="admin-card-title">Team Roster</div>
          <div className="admin-card-desc">Manage members and invite players</div>
        </div>
        <div className="admin-card" onClick={() => setView('dashboard')}>
          <div className="admin-card-title">Dashboard</div>
          <div className="admin-card-desc">View team stats and player breakdowns</div>
        </div>
      </div>
    </div>
  )
}
