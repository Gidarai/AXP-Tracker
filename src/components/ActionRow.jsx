import React from 'react'
import { CATEGORIES } from '../data/actions'

export default function ActionRow({ action, value, onChange, goalCount }) {
  const cat = CATEGORIES[action.category]
  const isAuto = action.type === 'auto'
  const autoActive = isAuto && action.id === 'hat_trick_bonus' && goalCount >= 3

  return (
    <div
      className={`action-row ${isAuto ? 'is-auto' : ''} ${autoActive ? 'is-active' : ''}`}
      style={{ borderLeft: `3px solid ${cat.color}` }}
    >
      {/* Category */}
      <div>
        <span
          className="category-badge"
          style={{ background: cat.bg, color: cat.color }}
        >
          <span className="category-dot" style={{ background: cat.color }} />
          {action.category}
        </span>
      </div>

      {/* Action name */}
      <div>
        <span className="action-name">{action.action}</span>
      </div>

      {/* Notes */}
      <div className="action-notes">{action.notes}</div>

      {/* AXP */}
      <div className="action-axp">{action.axp}</div>

      {/* Control */}
      <div>
        {action.type === 'counter' && (
          <div className="counter-control">
            <button
              className="counter-btn"
              onClick={() => onChange(Math.max(0, value - 1))}
              aria-label={`Decrease ${action.action}`}
            >
              −
            </button>
            <span className={`counter-value ${value > 0 ? 'has-value' : ''}`}>
              {value}
            </span>
            <button
              className="counter-btn"
              onClick={() => onChange(value + 1)}
              aria-label={`Increase ${action.action}`}
            >
              +
            </button>
          </div>
        )}
        {action.type === 'toggle' && (
          <div className="toggle-control">
            <button
              className={`toggle-btn ${value ? 'active' : ''}`}
              onClick={() => onChange(!value)}
              aria-label={`Toggle ${action.action}`}
            />
          </div>
        )}
        {action.type === 'auto' && (
          <div className="auto-badge">
            <span className={`auto-indicator ${autoActive ? 'active' : 'inactive'}`}>
              {autoActive ? '✓ Active' : 'Auto'}
            </span>
          </div>
        )}
      </div>
    </div>
  )
}
