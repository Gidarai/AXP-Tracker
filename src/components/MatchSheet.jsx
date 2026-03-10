import React, { useState, useCallback } from 'react'
import { ACTIONS, createEmptyActionState, calculateTotalAXP } from '../data/actions'
import ActionRow from './ActionRow'

export default function MatchSheet({ player, onSave, showToast }) {
  const [step, setStep] = useState('setup') // 'setup' | 'tracking'
  const [matchDate, setMatchDate] = useState(() => new Date().toISOString().slice(0, 10))
  const [opponent, setOpponent] = useState('')
  const [playerRating, setPlayerRating] = useState('')
  const [roleRating, setRoleRating] = useState('')
  const [actionState, setActionState] = useState(createEmptyActionState)

  const totalAXP = calculateTotalAXP(actionState)
  const goalCount = actionState['goal'] || 0

  const handleActionChange = useCallback((id, val) => {
    setActionState((prev) => ({ ...prev, [id]: val }))
  }, [])

  const handleStartMatch = () => {
    setStep('tracking')
  }

  const handleSave = () => {
    const record = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      playerId: player.id,
      playerName: player.name,
      position: player.position,
      matchDate,
      opponent: opponent.trim(),
      playerRating: playerRating ? parseFloat(playerRating) : null,
      roleRating: roleRating ? parseFloat(roleRating) : null,
      actions: { ...actionState },
      totalAXP,
      createdAt: new Date().toISOString(),
    }

    onSave(record)
    showToast(`Match saved — ${totalAXP.toFixed(1)} AXP`)

    // Reset for next match
    setStep('setup')
    setMatchDate(new Date().toISOString().slice(0, 10))
    setOpponent('')
    setPlayerRating('')
    setRoleRating('')
    setActionState(createEmptyActionState())
  }

  const handleReset = () => {
    setActionState(createEmptyActionState())
    setPlayerRating('')
    setRoleRating('')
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
      <div className="match-context-bar">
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

      {/* Total AXP */}
      <div className="total-bar">
        <span className="total-label">Total AXP This Match</span>
        <span className="total-value">{totalAXP.toFixed(1)}</span>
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

      {/* Ratings */}
      <div className="ratings-row">
        <div className="rating-card">
          <label className="form-label">Player Rating (1-10)</label>
          <input
            className="rating-input"
            type="number"
            min="1"
            max="10"
            step="0.1"
            placeholder="—"
            value={playerRating}
            onChange={(e) => setPlayerRating(e.target.value)}
          />
        </div>
        <div className="rating-card">
          <label className="form-label">Role Rating (1-10)</label>
          <input
            className="rating-input"
            type="number"
            min="1"
            max="10"
            step="0.1"
            placeholder="—"
            value={roleRating}
            onChange={(e) => setRoleRating(e.target.value)}
          />
        </div>
      </div>

      {/* Action Buttons */}
      <div className="btn-row">
        <button className="btn btn-primary" onClick={handleSave}>
          Save Match
        </button>
        <button className="btn btn-secondary" onClick={handleReset}>
          Reset Sheet
        </button>
      </div>
    </div>
  )
}
