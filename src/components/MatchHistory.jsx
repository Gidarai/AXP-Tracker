import React, { useState, useMemo } from 'react'
import { ACTIONS, CATEGORIES } from '../data/actions'

function MatchDetail({ match, onBack }) {
  const grouped = useMemo(() => {
    const groups = {}
    ACTIONS.forEach((a) => {
      if (!groups[a.category]) groups[a.category] = []
      let val = match.actions[a.id]
      if (a.type === 'auto' && a.id === 'hat_trick_bonus') {
        val = (match.actions['goal'] || 0) >= 3 ? '✓' : '—'
      } else if (a.type === 'toggle') {
        val = val ? '✓' : '—'
      } else {
        val = val || 0
      }
      groups[a.category].push({ ...a, displayValue: val })
    })
    return groups
  }, [match])

  return (
    <div>
      <button className="detail-back" onClick={onBack}>
        ← Back to History
      </button>

      <div className="detail-header">
        <div>
          <div className="detail-player">{match.playerName}</div>
          <div className="detail-info">
            <span className="detail-info-item">
              <strong>Date:</strong> {match.matchDate}
            </span>
            {match.opponent && (
              <span className="detail-info-item">
                <strong>vs</strong> {match.opponent}
              </span>
            )}
            {match.position && (
              <span className="detail-info-item">
                <strong>Position:</strong> {match.position}
              </span>
            )}
            {match.playerRating != null && (
              <span className="detail-info-item">
                <strong>Player:</strong> {match.playerRating}/10
              </span>
            )}
            {match.roleRating != null && (
              <span className="detail-info-item">
                <strong>Role:</strong> {match.roleRating}/10
              </span>
            )}
          </div>
        </div>
        <div className="detail-axp">{match.totalAXP.toFixed(1)} AXP</div>
      </div>

      <div className="detail-grid">
        {Object.entries(grouped).map(([catName, actions]) => {
          const cat = CATEGORIES[catName]
          return (
            <div key={catName} className="detail-category-card" style={{ borderTop: `3px solid ${cat.color}` }}>
              <div className="detail-category-title" style={{ color: cat.color }}>
                <span className="category-dot" style={{ background: cat.color }} />
                {catName}
              </div>
              <div className="detail-action-list">
                {actions.map((a) => (
                  <div key={a.id} className="detail-action-row">
                    <span className="label">{a.action}</span>
                    <span className="value" style={{ color: a.displayValue > 0 || a.displayValue === '✓' ? cat.color : undefined }}>
                      {a.displayValue}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default function MatchHistory({ matches, onDelete, onExport }) {
  const [selectedId, setSelectedId] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [filterPlayer, setFilterPlayer] = useState('')

  const selectedMatch = matches.find((m) => m.id === selectedId)

  const players = useMemo(() => {
    const set = new Set(matches.map((m) => m.playerName))
    return Array.from(set).sort()
  }, [matches])

  const filtered = useMemo(() => {
    if (!filterPlayer) return matches
    return matches.filter((m) => m.playerName === filterPlayer)
  }, [matches, filterPlayer])

  if (selectedMatch) {
    return <MatchDetail match={selectedMatch} onBack={() => setSelectedId(null)} />
  }

  return (
    <div>
      {/* Filter + Export */}
      <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.25rem', flexWrap: 'wrap', alignItems: 'center' }}>
        {players.length > 0 && (
          <select
            className="form-select"
            value={filterPlayer}
            onChange={(e) => setFilterPlayer(e.target.value)}
            style={{ minWidth: 160 }}
          >
            <option value="">All Players</option>
            {players.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
          </select>
        )}
        <button className="btn btn-export" onClick={onExport}>
          Export JSON
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="history-empty">
          <div className="history-empty-icon">⚽</div>
          <div>No matches recorded yet.</div>
          <div style={{ color: 'var(--text-muted)', fontSize: '0.82rem', marginTop: '0.4rem' }}>
            Go to Match Sheet to track your first game!
          </div>
        </div>
      ) : (
        <div className="history-list">
          {filtered.map((match) => {
            const isExpanded = expandedId === match.id
            return (
              <div key={match.id} className="history-card">
                <div onClick={() => setExpandedId(isExpanded ? null : match.id)}>
                  <div className="history-card-top">
                    <span className="history-player">{match.playerName}</span>
                    <span className="history-axp">{match.totalAXP.toFixed(1)} AXP</span>
                  </div>
                  <div className="history-meta">
                    <span>📅 {match.matchDate}</span>
                    {match.opponent && <span>⚔️ vs {match.opponent}</span>}
                    {match.position && <span>🎯 {match.position}</span>}
                    {match.playerRating != null && <span>⭐ {match.playerRating}/10</span>}
                  </div>
                </div>

                {isExpanded && (
                  <>
                    <div className="history-details">
                      {ACTIONS.filter((a) => {
                        if (a.type === 'counter') return (match.actions[a.id] || 0) > 0
                        if (a.type === 'toggle') return match.actions[a.id]
                        if (a.type === 'auto' && a.id === 'hat_trick_bonus') return (match.actions['goal'] || 0) >= 3
                        return false
                      }).map((a) => {
                        const cat = CATEGORIES[a.category]
                        let val = a.type === 'toggle' || a.type === 'auto' ? '✓' : match.actions[a.id]
                        return (
                          <div key={a.id} className="history-action-item" style={{ background: cat.bg }}>
                            <span className="history-action-name">{a.action}</span>
                            <span className="history-action-value" style={{ color: cat.color }}>
                              {val} × {a.axp}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                    <div className="history-actions-bar">
                      <button className="history-btn" onClick={() => setSelectedId(match.id)}>
                        Full Details
                      </button>
                      <button
                        className="history-btn delete"
                        onClick={(e) => {
                          e.stopPropagation()
                          onDelete(match.id)
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
