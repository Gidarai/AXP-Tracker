import React, { useState, useEffect, useCallback } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import InviteSearch from './InviteSearch'

export default function TeamRoster({ showToast }) {
  const { team } = useAuth()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)

  const loadMembers = useCallback(async () => {
    if (!team) return
    const { data } = await supabase
      .from('team_members')
      .select('*, profiles:user_id(id, username, full_name, position, email)')
      .eq('team_id', team.id)
      .order('joined_at')
    setMembers(data || [])
    setLoading(false)
  }, [team])

  useEffect(() => { loadMembers() }, [loadMembers])

  const handleRemove = async (memberId, username) => {
    const { error } = await supabase
      .from('team_members')
      .delete()
      .eq('id', memberId)
    if (error) {
      showToast('Error: ' + error.message)
    } else {
      showToast(`${username} removed from team`)
      loadMembers()
    }
  }

  if (loading) return <div className="loading-text">Loading roster...</div>

  return (
    <div>
      <div className="section-title">Team Roster — {team?.name}</div>

      <div className="roster-list">
        {members.map((m) => {
          const p = m.profiles
          return (
            <div key={m.id} className="roster-card">
              <div className="roster-card-left">
                <div className="player-card-avatar">{(p.username || '?').charAt(0).toUpperCase()}</div>
                <div>
                  <div className="roster-name">{p.username}</div>
                  <div className="roster-meta">{p.position} {p.full_name ? `\u00B7 ${p.full_name}` : ''}</div>
                </div>
              </div>
              <button className="btn btn-sm btn-danger" onClick={() => handleRemove(m.id, p.username)}>
                Remove
              </button>
            </div>
          )
        })}
        {members.length === 0 && <div className="dashboard-empty">No members yet. Invite players below.</div>}
      </div>

      <div style={{ marginTop: '1.5rem' }}>
        <div className="section-title">Invite Player</div>
        <InviteSearch teamId={team?.id} showToast={showToast} onInvited={loadMembers} />
      </div>
    </div>
  )
}
