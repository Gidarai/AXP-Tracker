import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function TeamManager({ showToast }) {
  const { user } = useAuth()
  const [teams, setTeams] = useState([])
  const [owners, setOwners] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', ownerId: '' })
  const [creating, setCreating] = useState(false)

  const loadTeams = useCallback(async () => {
    const { data } = await supabase
      .from('teams')
      .select('*, creator:created_by(username), team_members(count)')
      .order('created_at', { ascending: false })
    setTeams(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    loadTeams()
    // Load potential owners (all users)
    supabase
      .from('profiles')
      .select('id, username, role')
      .order('username')
      .then(({ data }) => setOwners(data || []))
  }, [loadTeams])

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return showToast('Team name is required')
    setCreating(true)

    // Create team
    const { data: newTeam, error: teamErr } = await supabase
      .from('teams')
      .insert({ name: form.name.trim(), created_by: user.id })
      .select()
      .single()

    if (teamErr) {
      showToast('Error: ' + teamErr.message)
      setCreating(false)
      return
    }

    // If an owner is selected, add them to the team and set role (unless they're admin)
    if (form.ownerId) {
      await supabase.from('team_members').insert({ team_id: newTeam.id, user_id: form.ownerId })
      // Don't downgrade admins to owner
      const selectedOwner = owners.find((o) => o.id === form.ownerId)
      if (selectedOwner?.role !== 'admin') {
        await supabase.from('profiles').update({ role: 'owner' }).eq('id', form.ownerId)
      }
    }

    showToast(`Team "${form.name.trim()}" created!`)
    setForm({ name: '', ownerId: '' })
    setCreating(false)
    loadTeams()
  }

  const handleDelete = async (teamId, teamName) => {
    const { error } = await supabase.from('teams').delete().eq('id', teamId)
    if (error) {
      showToast('Error: ' + error.message)
    } else {
      showToast(`Team "${teamName}" deleted`)
      loadTeams()
    }
  }

  if (loading) return <div className="loading-text">Loading teams...</div>

  return (
    <div>
      <div className="section-title">Team Manager</div>

      <form className="create-match-form" onSubmit={handleCreate}>
        <div className="form-group">
          <label className="form-label">Team Name</label>
          <input
            className="form-input"
            type="text"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g. FC Thunder"
            required
          />
        </div>
        <div className="form-group">
          <label className="form-label">Assign Owner (optional)</label>
          <select
            className="form-input"
            value={form.ownerId}
            onChange={(e) => setForm((f) => ({ ...f, ownerId: e.target.value }))}
          >
            <option value="">No owner yet</option>
            {owners.map((o) => (
              <option key={o.id} value={o.id}>
                {o.username} ({o.role})
              </option>
            ))}
          </select>
        </div>
        <button className="btn btn-primary" type="submit" disabled={creating}>
          {creating ? 'Creating...' : 'Create Team'}
        </button>
      </form>

      <div className="team-manager-list">
        {teams.map((t) => (
          <div key={t.id} className="team-manager-card">
            <div className="team-manager-card-left">
              <div className="team-manager-name">{t.name}</div>
              <div className="team-manager-meta">
                Created by {t.creator?.username || '?'} &middot; {t.team_members?.[0]?.count || 0} members
              </div>
            </div>
            <button className="btn btn-sm btn-danger" onClick={() => handleDelete(t.id, t.name)}>
              Delete
            </button>
          </div>
        ))}
        {teams.length === 0 && <div className="dashboard-empty">No teams yet.</div>}
      </div>
    </div>
  )
}
