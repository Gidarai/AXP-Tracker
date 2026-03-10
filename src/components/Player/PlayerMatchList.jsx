import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function PlayerMatchList({ onSelectMatch }) {
  const { team, user } = useAuth()
  const [matches, setMatches] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!team) return
    const load = async () => {
      // Get open matches for my team
      const { data } = await supabase
        .from('matches')
        .select('*, match_sheets(id, user_id)')
        .eq('team_id', team.id)
        .eq('status', 'open')
        .order('match_date', { ascending: false })
      setMatches(data || [])
      setLoading(false)
    }
    load()
  }, [team])

  if (loading) return <div className="loading-text">Loading matches...</div>

  if (matches.length === 0) {
    return (
      <div className="history-empty">
        <div className="history-empty-icon">&#9917;</div>
        <div>No open matches right now.</div>
        <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem' }}>
          Your team owner will create matches for you to fill in.
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="section-title">Open Matches</div>
      <div className="match-list">
        {matches.map((match) => {
          const hasSheet = match.match_sheets?.some((s) => s.user_id === user.id)
          return (
            <div key={match.id} className="match-list-card" onClick={() => onSelectMatch(match.id)}>
              <div className="match-list-card-left">
                <div className="match-list-date">{match.match_date}</div>
                {match.opponent && <div className="match-list-opponent">vs {match.opponent}</div>}
              </div>
              <div className="match-list-card-right">
                <span className={`match-status-badge ${hasSheet ? 'submitted' : 'pending'}`}>
                  {hasSheet ? 'Submitted' : 'Fill Sheet'}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
