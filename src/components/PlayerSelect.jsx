import React, { useState } from 'react'

const FUTSAL_POSITIONS = [
  'Goalkeeper',
  'Fixo',
  'Ala',
  'Pivot',
]

export default function PlayerSelect({ players, onSelect, onCreate, onDelete }) {
  const [creating, setCreating] = useState(false)
  const [name, setName] = useState('')
  const [position, setPosition] = useState('')

  const handleCreate = () => {
    if (!name.trim()) return
    if (!position) return
    onCreate({ name: name.trim(), position })
    setName('')
    setPosition('')
    setCreating(false)
  }

  return (
    <div className="player-select-page">
      <div className="player-select-header">
        <div className="header-logo" style={{ width: 52, height: 52, fontSize: '1.4rem' }}>AXP</div>
        <h1 className="player-select-title">AXP Tracker</h1>
        <p className="player-select-subtitle">Futsal Performance Tracker</p>
      </div>

      {players.length > 0 && !creating && (
        <div className="player-list">
          <div className="player-list-label">Select Player</div>
          {players.map((p) => (
            <div key={p.id} className="player-card" onClick={() => onSelect(p)}>
              <div className="player-card-avatar">
                {p.name.charAt(0).toUpperCase()}
              </div>
              <div className="player-card-info">
                <span className="player-card-name">{p.name}</span>
                <span className="player-card-position">{p.position}</span>
              </div>
              <button
                className="player-card-delete"
                onClick={(e) => {
                  e.stopPropagation()
                  onDelete(p.id)
                }}
                aria-label={`Delete ${p.name}`}
              >
                &times;
              </button>
            </div>
          ))}
        </div>
      )}

      {!creating ? (
        <button className="btn btn-primary player-create-btn" onClick={() => setCreating(true)}>
          + New Player
        </button>
      ) : (
        <div className="player-create-form">
          <div className="player-create-form-title">Create Player</div>
          <div className="form-group">
            <label className="form-label">Player Name *</label>
            <input
              className="form-input"
              type="text"
              placeholder="e.g. Mohamed"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label">Position *</label>
            <div className="position-grid">
              {FUTSAL_POSITIONS.map((pos) => (
                <button
                  key={pos}
                  className={`position-btn ${position === pos ? 'active' : ''}`}
                  onClick={() => setPosition(pos)}
                >
                  {pos}
                </button>
              ))}
            </div>
          </div>
          <div className="btn-row">
            <button
              className="btn btn-primary"
              onClick={handleCreate}
              disabled={!name.trim() || !position}
            >
              Create
            </button>
            <button className="btn btn-secondary" onClick={() => { setCreating(false); setName(''); setPosition('') }}>
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
