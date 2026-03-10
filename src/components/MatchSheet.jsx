import React, { useState, useCallback, useEffect } from 'react'
import { ACTIONS, createEmptyActionState, calculateTotalAXP, calculateRating, ratingClass } from '../data/actions'
import ActionRow from './ActionRow'

export default function MatchSheet({ player, onSave, onUpdate, editingMatch, onCancelEdit, showToast }) {
  const isEditing = !!editingMatch
  const [step, setStep] = useState(() => editingMatch ? 'tracking' : 'setup')
  const [matchDate, setMatchDate] = useState(() => editingMatch?.matchDate || new Date().toISOString().slice(0, 10))
  const [opponent, setOpponent] = useState(() => editingMatch?.opponent || '')
  const [actionState, setActionState] = useState(() => editingMatch ? { ...editingMatch.actions } : createEmptyActionState())

  // Reset form when switching between edit/new mode
  useEffect(() => {
    if (editingMatch) {
      setStep('tracking')
      setMatchDate(editingMatch.matchDate)
      setOpponent(editingMatch.opponent || '')
      setActionState({ ...editingMatch.actions })
    } else {
      setStep('setup')
      setMatchDate(new Date().toISOString().slice(0, 10))
      setOpponent('')
      setActionState(createEmptyActionState())
    }
  }, [editingMatch])

  const totalAXP = calculateTotalAXP(actionState, player?.position)
  const rating = calculateRating(totalAXP)
  const goalCount = actionState['goal'] || 0

  const handleActionChange = useCallback((id, val) => {
    setActionState((prev) => ({ ...prev, [id]: val }))
  }, [])

  const handleStartMatch = () => {
    setStep('tracking')
  }

  const handleSave = () => {
    if (isEditing) {
      const updated = {
        ...editingMatch,
        matchDate,
        opponent: opponent.trim(),
        actions: { ...actionState },
        totalAXP,
        rating,
      }
      onUpdate(updated)
      showToast(`Match updated — ${totalAXP.toFixed(1)} AXP (${rating}/10)`)
      return
    }

    const record = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      playerId: player.id,
      playerName: player.name,
      position: player.position,
      matchDate,
      opponent: opponent.trim(),
      actions: { ...actionState },
      totalAXP,
      rating,
      createdAt: new Date().toISOString(),
    }

    onSave(record)
    showToast(`Match saved — ${totalAXP.toFixed(1)} AXP (${rating}/10)`)

    // Reset for next match
    setStep('setup')
    setMatchDate(new Date().toISOString().slice(0, 10))
    setOpponent('')
    setActionState(createEmptyActionState())
  }

  const handleReset = () => {
    setActionState(createEmptyActionState())
  }

  // Step 1: Match setup (date + opponent)
  if (step === 'setup') {
    return (
      <div className="match-setup">
        <div className="match-setup-header">
          <div className="match-setup-player">
            <div className="player-card-avatar large">
              {player.name.charAt(0).toUpperCase()}
            </div>
            <div>
              <div className="match-setup-name">{player.name}</div>
              <div className="match-setup-position">{player.position}</div>
            </div>
          </div>
        </div>

        <div className="match-setup-title">New Match</div>

        <div className="match-setup-form">
          <div className="form-group">
            <label className="form-label">Date *</label>
            <input
              className="form-input"
              type="date"
              value={matchDate}
              onChange={(e) => setMatchDate(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label className="form-label">Opponent / Match</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g. Team Alpha"
              value={opponent}
              onChange={(e) => setOpponent(e.target.value)}
            />
          </div>
        </div>

        <button className="btn btn-primary match-start-btn" onClick={handleStartMatch}>
          Start Tracking
        </button>
      </div>
    )
  }

  // Step 2: Full tracking sheet
  return (
    <div>
      {/* Match context bar */}
      <div className={`match-context-bar ${isEditing ? 'editing' : ''}`}>
        <span>{player.name}</span>
        <span className="match-context-sep">/</span>
        <span>{player.position}</span>
        <span className="match-context-sep">/</span>
        <span>{matchDate}</span>
        {opponent && (
          <>
            <span className="match-context-sep">/</span>
            <span>vs {opponent}</span>
          </>
        )}
        <button className="match-context-edit" onClick={() => setStep('setup')}>
          Edit
        </button>
      </div>

      {/* Total AXP + Rating */}
      <div className="total-bar">
        <div>
          <span className="total-label">Total AXP This Match</span>
          <span className="total-value">{totalAXP.toFixed(1)}</span>
        </div>
        <div className={`rating-circle ${ratingClass(rating)}`}>
          <span className="rating-circle-value">{rating.toFixed(1)}</span>
          <span className="rating-circle-label">Rating</span>
        </div>
      </div>

      {/* Action Sheet */}
      <div className="match-sheet">
        <div className="sheet-header">
          <span>Category</span>
          <span>Action</span>
          <span>Notes</span>
          <span>AXP</span>
          <span>Count</span>
        </div>
        {ACTIONS.map((action) => (
          <ActionRow
            key={action.id}
            action={action}
            value={actionState[action.id]}
            onChange={(val) => handleActionChange(action.id, val)}
            goalCount={goalCount}
          />
        ))}
      </div>

      {/* Action Buttons */}
      <div className="btn-row">
        <button className="btn btn-primary" onClick={handleSave}>
          {isEditing ? 'Update Match' : 'Save Match'}
        </button>
        {isEditing ? (
          <button className="btn btn-secondary" onClick={onCancelEdit}>
            Cancel Edit
          </button>
        ) : (
          <button className="btn btn-secondary" onClick={handleReset}>
            Reset Sheet
          </button>
        )}
      </div>
    </div>
  )
}
