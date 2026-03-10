import React, { useState, useEffect, useMemo } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { ACTIONS, CATEGORIES, calculateRating, ratingClass } from '../../data/actions'

function SheetDetail({ sheet, match, onBack }) {
  const rating = sheet.rating ?? calculateRating(sheet.total_axp)

  const grouped = useMemo(() => {
    const groups = {}
    ACTIONS.forEach((a) => {
      if (!groups[a.category]) groups[a.category] = []
      let val = sheet.actions[a.id]
      if (a.type === 'auto' && a.id === 'hat_trick_bonus') {
        val = (sheet.actions['goal'] || 0) >= 3 ? '\u2713' : '\u2014'
      } else if (a.type === 'toggle') {
        val = val ? '\u2713' : '\u2014'
      } else {
        val = val || 0
      }
      groups[a.category].push({ ...a, displayValue: val })
    })
    return groups
  }, [sheet])

  return (
    <div>
      <button className="detail-back" onClick={onBack}>&#8592; Back to History</button>
      <div className="detail-header">
        <div>
          <div className="detail-player">{match.opponent || 'Match'}</div>
          <div className="detail-info">
            <span className="detail-info-item"><strong>Date:</strong> {match.match_date}</span>
            {match.opponent && <span className="detail-info-item"><strong>vs</strong> {match.opponent}</span>}
          </div>
        </div>
        <div className="detail-right">
          <div className={`rating-circle large ${ratingClass(rating)}`}>
            <span className="rating-circle-value">{rating.toFixed(1)}</span>
            <span className="rating-circle-label">Rating</span>
          </div>
          <div className="detail-axp">{sheet.total_axp.toFixed(1)} AXP</div>
        </div>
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
                    <span className="value" style={{ color: a.displayValue > 0 || a.displayValue === '\u2713' ? cat.color : undefined }}>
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

export default function PlayerHistory() {
  const { user, team } = useAuth()
  const [sheets, setSheets] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState(null)

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase
        .from('match_sheets')
        .select('*, matches(id, match_date, opponent, status)')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
      setSheets(data || [])
      setLoading(false)
    }
    load()
  }, [user.id])

  if (loading) return <div className="loading-text">Loading history...</div>

  const selected = sheets.find((s) => s.id === selectedId)
  if (selected) {
    return <SheetDetail sheet={selected} match={selected.matches} onBack={() => setSelectedId(null)} />
  }

  if (sheets.length === 0) {
    return (
      <div className="history-empty">
        <div className="history-empty-icon">&#9917;</div>
        <div>No match sheets yet.</div>
      </div>
    )
  }

  return (
    <div>
      <div className="section-title">Match History</div>
      <div className="history-list">
        {sheets.map((sheet) => {
          const match = sheet.matches
          const rating = sheet.rating ?? calculateRating(sheet.total_axp)
          return (
            <div key={sheet.id} className="history-card" onClick={() => setSelectedId(sheet.id)}>
              <div className="history-card-main">
                <div className="history-card-left">
                  <div className="history-card-top">
                    <span className="history-player">{match?.opponent || 'Match'}</span>
                    <span className="history-axp">{sheet.total_axp.toFixed(1)} AXP</span>
                  </div>
                  <div className="history-meta">
                    <span>{match?.match_date}</span>
                    <span className={`match-status-badge ${match?.status}`}>{match?.status}</span>
                  </div>
                </div>
                <div className={`rating-circle ${ratingClass(rating)}`}>
                  <span className="rating-circle-value">{rating.toFixed(1)}</span>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
