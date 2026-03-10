import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function MatchManager({ showToast }) {
  const { team, user, profile } = useAuth()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({ date: new Date().toISOString().slice(0, 10), opponent: '' })

  // Admin can pick a team
  const [teams, setTeams] = useState([])
  const [selectedTeamId, setSelectedTeamId] = useState(team?.id || '')
  const isAdmin = profile?.role === 'admin'

  useEffect(() => {
    if (isAdmin) {
      supabase.from('teams').select('id, name').then(({ data }) => {
        setTeams(data || [])
        if (!selectedTeamId && data?.length) setSelectedTeamId(data[0].id)
      })
    }
  }, [isAdmin])

  const teamId = isAdmin ? selectedTeamId : team?.id

  const loadMatches = useCallback(async () => {
    if (!teamId) {
      setLoading(false)
      return
    }
    const { data } = await supabase
      .from('matches')
      .select('*, match_sheets(id, user_id, total_axp, rating, profiles:user_id(username))')
      .eq('team_id', teamId)
      .order('match_date', { ascending: false })
    setMatches(data || [])
    setLoading(false)
  }, [teamId])

  useEffect(() => { loadMatches() }, [loadMatches])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!teamId) return showToast('Select a team first')
    setCreating(true)
    const { error } = await supabase.from('matches').insert({
      team_id: teamId,
      match_date: form.date,
      opponent: form.opponent.trim(),
      created_by: user.id,
    })
    setCreating(false)
    if (error) {
      showToast('Error: ' + error.message)
    } else {
      showToast('Match created!')
      setForm({ date: new Date().toISOString().slice(0, 10), opponent: '' })
      loadMatches()
    }
  }

  const handleToggleStatus = async (match) => {
    const newStatus = match.status === 'open' ? 'closed' : 'open'
    const { error } = await supabase
      .from('matches')
      .update({ status: newStatus })
      .eq('id', match.id)
    if (error) {
      showToast('Error: ' + error.message)
    } else {
      showToast(`Match ${newStatus}`)
      loadMatches()
    }
  }

  return (
    <div>
      <div className="section-title">Match Manager</div>

      {isAdmin && teams.length > 0 && (
        <div className="form-group" style={{ marginBottom: '1rem' }}>
          <label className="form-label">Team</label>
          <select className="form-input" value={selectedTeamId} onChange={(e) => setSelectedTeamId(e.target.value)}>
            {teams.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select>
        </div>
      )}

      {/* Create match form */}
      <form className="create-match-form" onSubmit={handleCreate}>
        <div className="form-group">
          <label className="form-label">Date</label>
          <input
            className="form-input"
            type="date"
            value={form.date}
            onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Opponent</label>
          <input
            className="form-input"
            type="text"
            value={form.opponent}
            onChange={(e) => setForm((f) => ({ ...f, opponent: e.target.value }))}
            placeholder="e.g. Team Alpha"
          />
        </div>
        <button className="btn btn-primary" type="submit" disabled={creating}>
          {creating ? 'Creating...' : 'Create Match'}
        </button>
      </form>

      {/* Match list */}
      {loading ? (
        <div className="loading-text">Loading matches...</div>
      ) : matches.length === 0 ? (
        <div className="dashboard-empty" style={{ marginTop: '1rem' }}>No matches yet.</div>
      ) : (
        <div className="match-manager-list">
          {matches.map((match) => (
            <div key={match.id} className="match-manager-card">
              <div className="match-manager-card-top">
                <div>
                  <div className="match-list-date">{match.match_date}</div>
                  {match.opponent && <div className="match-list-opponent">vs {match.opponent}</div>}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span className={`match-status-badge ${match.status}`}>{match.status}</span>
                  <button
                    className={`btn btn-sm ${match.status === 'open' ? 'btn-danger' : 'btn-secondary'}`}
                    onClick={() => handleToggleStatus(match)}
                  >
                    {match.status === 'open' ? 'Close' : 'Reopen'}
                  </button>
                </div>
              </div>
              {match.match_sheets?.length > 0 && (
                <div className="match-manager-sheets">
                  <div className="match-manager-sheets-title">{match.match_sheets.length} sheet(s) submitted</div>
                  {match.match_sheets.map((s) => (
                    <div key={s.id} className="match-manager-sheet-row">
                      <span>{s.profiles?.username || 'Player'}</span>
                      <span>{s.total_axp.toFixed(1)} AXP</span>
                      <span>{s.rating.toFixed(1)}/10</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
