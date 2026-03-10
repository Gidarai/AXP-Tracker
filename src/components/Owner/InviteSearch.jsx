import React, { useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function InviteSearch({ teamId, showToast, onInvited }) {
  const { user } = useAuth()
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [searching, setSearching] = useState(false)

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!query.trim()) return
    setSearching(true)

    const q = query.trim().toLowerCase()
    const { data } = await supabase
      .from('profiles')
      .select('id, username, email, position')
      .or(`username.ilike.%${q}%,email.ilike.%${q}%`)
      .limit(10)

    // Filter out users already on this team
    const { data: existing } = await supabase
      .from('team_members')
      .select('user_id')
      .eq('team_id', teamId)

    const existingIds = new Set((existing || []).map((e) => e.user_id))
    setResults((data || []).filter((p) => !existingIds.has(p.id)))
    setSearching(false)
  }

  const handleInvite = async (profileId, username) => {
    const { error } = await supabase.from('team_invites').insert({
      team_id: teamId,
      invited_by: user.id,
      invited_user_id: profileId,
    })
    if (error) {
      if (error.code === '23505') {
        showToast(`${username} already has a pending invite`)
      } else {
        showToast('Error: ' + error.message)
      }
    } else {
      showToast(`Invite sent to ${username}`)
      setResults((prev) => prev.filter((p) => p.id !== profileId))
    }
  }

  return (
    <div>
      <form className="invite-search-form" onSubmit={handleSearch}>
        <input
          className="form-input"
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by username or email..."
        />
        <button className="btn btn-primary" type="submit" disabled={searching}>
          {searching ? 'Searching...' : 'Search'}
        </button>
      </form>

      {results.length > 0 && (
        <div className="invite-results">
          {results.map((p) => (
            <div key={p.id} className="invite-result-row">
              <div>
                <span className="invite-result-name">{p.username}</span>
                <span className="invite-result-meta">{p.position} &middot; {p.email}</span>
              </div>
              <button className="btn btn-sm btn-primary" onClick={() => handleInvite(p.id, p.username)}>
                Invite
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
