import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'

export default function AdminPanel() {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      const [{ count: userCount }, { count: teamCount }, { count: matchCount }, { count: sheetCount }] = await Promise.all([
        supabase.from('profiles').select('*', { count: 'exact', head: true }),
        supabase.from('teams').select('*', { count: 'exact', head: true }),
        supabase.from('matches').select('*', { count: 'exact', head: true }),
        supabase.from('match_sheets').select('*', { count: 'exact', head: true }),
      ])
      setStats({ users: userCount || 0, teams: teamCount || 0, matches: matchCount || 0, sheets: sheetCount || 0 })
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <div className="loading-text">Loading admin panel...</div>

  return (
    <div>
      <div className="section-title">Admin Panel</div>
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-value">{stats.users}</div>
          <div className="admin-stat-label">Users</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{stats.teams}</div>
          <div className="admin-stat-label">Teams</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{stats.matches}</div>
          <div className="admin-stat-label">Matches</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-value">{stats.sheets}</div>
          <div className="admin-stat-label">Match Sheets</div>
        </div>
      </div>
    </div>
  )
}
