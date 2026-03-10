import React, { useState, useEffect, useCallback } from 'react'
import Header from './components/Header'
import PlayerSelect from './components/PlayerSelect'
import MatchSheet from './components/MatchSheet'
import MatchHistory from './components/MatchHistory'
import Dashboard from './components/Dashboard'

const MATCHES_KEY = 'axp_tracker_matches'
const PLAYERS_KEY = 'axp_tracker_players'

function loadJSON(key) {
  try {
    const raw = localStorage.getItem(key)
    if (raw) {
      const parsed = JSON.parse(raw)
      return Array.isArray(parsed) ? parsed : []
    }
  } catch {
    // corrupted data
  }
  return []
}

function saveJSON(key, data) {
  localStorage.setItem(key, JSON.stringify(data))
}

export default function App() {
  const [players, setPlayers] = useState(() => loadJSON(PLAYERS_KEY))
  const [activePlayer, setActivePlayer] = useState(null)
  const [view, setView] = useState('match')
  const [matches, setMatches] = useState(() => loadJSON(MATCHES_KEY))
  const [toast, setToast] = useState(null)

  // Persist
  useEffect(() => { saveJSON(MATCHES_KEY, matches) }, [matches])
  useEffect(() => { saveJSON(PLAYERS_KEY, players) }, [players])

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(null), 3000)
  }, [])

  // Player management
  const handleCreatePlayer = useCallback((data) => {
    const player = {
      id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
      name: data.name,
      position: data.position,
    }
    setPlayers((prev) => [...prev, player])
    setActivePlayer(player)
    showToast(`Player "${player.name}" created`)
  }, [showToast])

  const handleSelectPlayer = useCallback((player) => {
    setActivePlayer(player)
  }, [])

  const handleDeletePlayer = useCallback((id) => {
    setPlayers((prev) => prev.filter((p) => p.id !== id))
    showToast('Player deleted')
  }, [showToast])

  const handleSwitchPlayer = useCallback(() => {
    setActivePlayer(null)
    setEditingMatch(null)
    setView('match')
  }, [])

  const handleSetView = useCallback((v) => {
    if (v !== 'match') setEditingMatch(null)
    setView(v)
  }, [])

  // Match management
  const playerMatches = matches.filter((m) => m.playerId === activePlayer?.id)
  const [editingMatch, setEditingMatch] = useState(null)

  const handleSaveMatch = useCallback((record) => {
    setMatches((prev) => [record, ...prev])
  }, [])

  const handleUpdateMatch = useCallback((updated) => {
    setMatches((prev) => prev.map((m) => m.id === updated.id ? updated : m))
    setEditingMatch(null)
    setView('history')
  }, [])

  const handleEditMatch = useCallback((match) => {
    setEditingMatch(match)
    setView('match')
  }, [])

  const handleDeleteMatch = useCallback((id) => {
    setMatches((prev) => prev.filter((m) => m.id !== id))
    showToast('Match deleted')
  }, [showToast])

  const handleExport = useCallback(() => {
    const json = JSON.stringify(playerMatches, null, 2)
    const blob = new Blob([json], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `axp_${activePlayer?.name || 'tracker'}_${new Date().toISOString().slice(0, 10)}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
    showToast('JSON exported!')
  }, [playerMatches, activePlayer, showToast])

  const handleImport = useCallback((e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result)
        if (Array.isArray(data)) {
          setMatches((prev) => [...data, ...prev])
          showToast(`Imported ${data.length} matches`)
        }
      } catch {
        showToast('Invalid JSON file')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }, [showToast])

  // No active player → show player select
  if (!activePlayer) {
    return (
      <div>
        <PlayerSelect
          players={players}
          onSelect={handleSelectPlayer}
          onCreate={handleCreatePlayer}
          onDelete={handleDeletePlayer}
        />
        {toast && <div className="toast">{toast}</div>}
      </div>
    )
  }

  return (
    <div>
      <Header
        view={view}
        setView={handleSetView}
        player={activePlayer}
        onSwitchPlayer={handleSwitchPlayer}
      />

      <main className="app-container">
        {view === 'match' && (
          <MatchSheet
            player={activePlayer}
            onSave={handleSaveMatch}
            onUpdate={handleUpdateMatch}
            editingMatch={editingMatch}
            onCancelEdit={() => { setEditingMatch(null); setView('history') }}
            showToast={showToast}
          />
        )}
        {view === 'history' && (
          <>
            <div style={{ marginBottom: '1rem' }}>
              <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                Import JSON
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImport}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
            <MatchHistory
              matches={playerMatches}
              onDelete={handleDeleteMatch}
              onExport={handleExport}
              onEdit={handleEditMatch}
            />
          </>
        )}
        {view === 'dashboard' && (
          <Dashboard
            players={players}
            matches={matches}
          />
        )}
      </main>

      {toast && <div className="toast">{toast}</div>}
    </div>
  )
}
