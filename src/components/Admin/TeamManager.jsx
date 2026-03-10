import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

function TeamDetail({ team, onBack, showToast }) {
  const [members, setMembers] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [searching, setSearching] = useState(false)
  const [loading, setLoading] = useState(true)

  const loadMembers = useCallback(async () => {
    const { data } = await supabase
      .from('team_members')
      .select('*, profiles:user_id(id, username, full_name, position, email)')
      .eq('team_id', team.id)
      .order('joined_at')
    setMembers(data || [])
    setLoading(false)
  }, [team.id])

  useEffect(() => { loadMembers() }, [loadMembers])

  const memberIds = new Set(members.map((m) => m.profiles?.id))

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setSearching(true)
    const q = searchQuery.trim().toLowerCase()
    const { data } = await supabase
      .from('profiles')
      .select('id, username, email, position')
      .or(`username.ilike.%${q}%,email.ilike.%${q}%`)
      .limit(10)
    setSearchResults((data || []).filter((u) => !memberIds.has(u.id)))
    setSearching(false)
  }

  const handleAdd = async (userId, username) => {
    const { error } = await supabase
      .from('team_members')
      .insert({ team_id: team.id, user_id: userId })
    if (error) {
      showToast('Error: ' + error.message)
    } else {
      showToast(`${username} added to ${team.name}`)
      setSearchResults((prev) => prev.filter((u) => u.id !== userId))
      loadMembers()
    }
  }

  const handleRemove = async (memberId, username) => {
    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', memberId)
    if (error) {
      showToast('Error: ' + error.message)
    } else {
      showToast(`${username} removed from ${team.name}`)
      loadMembers()
    }
  }

  return (
    <div>
      <button className="btn btn-sm" onClick={onBack} style={{ marginBottom: '1rem' }}>
        &larr; Back to Teams
      </button>
      <div className="section-title">{team.name}</div>
      <div className="team-manager-meta" style={{ marginBottom: '1rem' }}>
        Created by {team.creator?.username || '?'}
      </div>

      {/* Search & add player */}
      <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.75rem' }}>
        <input
          className="form-input"
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by username or email..."
          style={{ flex: 1 }}
        />
        <button className="btn btn-primary" type="submit" disabled={searching}>
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {searchResults.length > 0 && (
        <div className="invite-results" style={{ marginBottom: '1.5rem' }}>
          {searchResults.map((u) => (
            <div key={u.id} className="invite-result-row">
              <div>
                <span className="invite-result-name">{u.username}</span>
                <span className="invite-result-meta">{u.position || 'No position'} &middot; {u.email}</span>
              </div>
              <button className="btn btn-sm btn-primary" onClick={() => handleAdd(u.id, u.username)}>
                Add
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Roster */}
      {loading ? (
        <div className="loading-text">Loading roster...</div>
      ) : (
        <div className="roster-list">
          {members.map((m) => {
            const p = m.profiles
            return (
              <div key={m.id} className="roster-card">
                <div className="roster-card-left">
                  <div className="player-card-avatar">{(p?.username || '?').charAt(0).toUpperCase()}</div>
                  <div>
                    <div className="roster-name">{p?.username}</div>
                    <div className="roster-meta">{p?.position} {p?.full_name ? `\u00B7 ${p.full_name}` : ''}</div>
                  </div>
                </div>
                <button className="btn btn-sm btn-danger" onClick={() => handleRemove(m.id, p?.username)}>
                  Remove
                </button>
              </div>
            )
          })}
          {members.length === 0 && <div className="dashboard-empty">No members yet. Search and add players above.</div>}
        </div>
      )}
    </div>
  )
}

export default function TeamManager({ showToast }) {
  const { user } = useAuth()
  const [teams, setTeams] = useState([])
  const [owners, setOwners] = useState([])
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', ownerId: '' })
  const [creating, setCreating] = useState(false)
  const [selectedTeam, setSelectedTeam] = useState(null)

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

  if (selectedTeam) {
    return (
      <TeamDetail
        team={selectedTeam}
        onBack={() => { setSelectedTeam(null); loadTeams() }}
        showToast={showToast}
      />
    )
  }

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
          <div
            key={t.id}
            className="team-manager-card"
            style={{ cursor: 'pointer' }}
            onClick={() => setSelectedTeam(t)}
          >
            <div className="team-manager-card-left">
              <div className="team-manager-name">{t.name}</div>
              <div className="team-manager-meta">
                Created by {t.creator?.username || '?'} &middot; {t.team_members?.[0]?.count || 0} members
              </div>
            </div>
            <button
              className="btn btn-sm btn-danger"
              onClick={(e) => { e.stopPropagation(); handleDelete(t.id, t.name) }}
            >
              Delete
            </button>
          </div>
        ))}
        {teams.length === 0 && <div className="dashboard-empty">No teams yet.</div>}
      </div>
    </div>
  )
}
