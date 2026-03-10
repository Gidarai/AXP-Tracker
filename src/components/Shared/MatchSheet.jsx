import React, { useState, useCallback } from 'react'
import { ACTIONS, createEmptyActionState, calculateTotalAXP, calculateRating, ratingClass } from '../../data/actions'
import ActionRow from '../ActionRow'

export default function MatchSheet({ matchDate, opponent, playerName, position, initialActions, onSave, onCancel, saving }) {
  const [actionState, setActionState] = useState(() => initialActions ? { ...initialActions } : createEmptyActionState())

  const totalAXP = calculateTotalAXP(actionState, position)
  const rating = calculateRating(totalAXP)
  const goalCount = actionState['goal'] || 0

  const handleActionChange = useCallback((id, val) => {
    setActionState((prev) => ({ ...prev, [id]: val }))
  }, [])

  const handleSave = () => {
    onSave({ actions: { ...actionState }, totalAXP, rating })
  }

  const handleReset = () => {
    setActionState(createEmptyActionState())
  }

  return (
    <div>
      {/* Match context bar */}
      <div className="match-context-bar">
        <span>{playerName}</span>
        <span className="match-context-sep">/</span>
        <span>{position}</span>
        <span className="match-context-sep">/</span>
        <span>{matchDate}</span>
        {opponent && (
          <>
            <span className="match-context-sep">/</span>
            <span>vs {opponent}</span>
          </>
        )}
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
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? 'Saving...' : 'Save Match Sheet'}
        </button>
        <button className="btn btn-secondary" onClick={handleReset}>
          Reset Sheet
        </button>
        {onCancel && (
          <button className="btn btn-secondary" onClick={onCancel}>
            Back
          </button>
        )}
      </div>
    </div>
  )
}
