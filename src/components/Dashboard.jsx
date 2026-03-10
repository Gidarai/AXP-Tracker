import React, { useMemo, useState } from 'react'
import { ACTIONS, CATEGORIES, calculateRating, calculateTotalAXP, ratingClass } from '../data/actions'

function PlaystyleBar({ category, percentage, color }) {
  return (
    <div className="playstyle-bar-row">
      <div className="playstyle-bar-label">
        <span className="category-dot" style={{ background: color }} />
        {category}
      </div>
      <div className="playstyle-bar-track">
        <div
          className="playstyle-bar-fill"
          style={{ width: `${percentage}%`, background: color }}
        />
      </div>
      <span className="playstyle-bar-pct">{percentage.toFixed(0)}%</span>
    </div>
  )
}

function PlayerDashboardCard({ player, matches }) {
  const stats = useMemo(() => {
    if (matches.length === 0) return null

    const totalAXP = matches.reduce((sum, m) => sum + m.totalAXP, 0)
    const avgAXP = totalAXP / matches.length
    const avgRating = matches.reduce((sum, m) => sum + (m.rating ?? calculateRating(m.totalAXP)), 0) / matches.length
    const bestMatch = matches.reduce((best, m) => m.totalAXP > best.totalAXP ? m : best, matches[0])

    // Calculate AXP per category across all matches
    const categoryAXP = {}
    Object.keys(CATEGORIES).forEach((cat) => { categoryAXP[cat] = 0 })

    matches.forEach((match) => {
      ACTIONS.forEach((a) => {
        let axpVal = 0
        if (a.type === 'counter') {
          axpVal = (match.actions[a.id] || 0) * a.axp
        } else if (a.type === 'toggle' && match.actions[a.id]) {
          axpVal = a.axp
        } else if (a.type === 'auto' && a.id === 'hat_trick_bonus') {
          if ((match.actions['goal'] || 0) >= 3) axpVal = a.axp
        }
        categoryAXP[a.category] += axpVal
      })
    })

    const totalCatAXP = Object.values(categoryAXP).reduce((s, v) => s + v, 0)
    const playstyle = Object.entries(categoryAXP)
      .map(([cat, axp]) => ({
        category: cat,
        axp,
        percentage: totalCatAXP > 0 ? (axp / totalCatAXP) * 100 : 0,
        color: CATEGORIES[cat].color,
      }))
      .sort((a, b) => b.percentage - a.percentage)

    // Dominant playstyle
    const dominant = playstyle[0]

    return { totalAXP, avgAXP, avgRating, bestMatch, playstyle, dominant, matchCount: matches.length }
  }, [matches])

  if (!stats) {
    return (
      <div className="dashboard-player-card">
        <div className="dashboard-player-header">
          <div className="player-card-avatar">{player.name.charAt(0).toUpperCase()}</div>
          <div>
            <div className="dashboard-player-name">{player.name}</div>
            <div className="dashboard-player-position">{player.position}</div>
          </div>
        </div>
        <div className="dashboard-no-data">No matches yet</div>
      </div>
    )
  }

  const ratingVal = Math.round(stats.avgRating * 10) / 10

  return (
    <div className="dashboard-player-card">
      <div className="dashboard-player-header">
        <div className="dashboard-player-left">
          <div className="player-card-avatar">{player.name.charAt(0).toUpperCase()}</div>
          <div>
            <div className="dashboard-player-name">{player.name}</div>
            <div className="dashboard-player-position">{player.position}</div>
          </div>
        </div>
        <div className={`rating-circle ${ratingClass(ratingVal)}`}>
          <span className="rating-circle-value">{ratingVal.toFixed(1)}</span>
          <span className="rating-circle-label">Avg</span>
        </div>
      </div>

      <div className="dashboard-stats-row">
        <div className="dashboard-stat">
          <span className="dashboard-stat-value">{stats.matchCount}</span>
          <span className="dashboard-stat-label">Matches</span>
        </div>
        <div className="dashboard-stat">
          <span className="dashboard-stat-value">{stats.totalAXP.toFixed(0)}</span>
          <span className="dashboard-stat-label">Total AXP</span>
        </div>
        <div className="dashboard-stat">
          <span className="dashboard-stat-value">{stats.avgAXP.toFixed(1)}</span>
          <span className="dashboard-stat-label">Avg AXP</span>
        </div>
        <div className="dashboard-stat">
          <span className="dashboard-stat-value">{stats.bestMatch.totalAXP.toFixed(1)}</span>
          <span className="dashboard-stat-label">Best</span>
        </div>
      </div>

      {stats.dominant && (
        <div className="dashboard-dominant">
          <span className="dashboard-dominant-label">Dominant Style</span>
          <span className="dashboard-dominant-value" style={{ color: stats.dominant.color }}>
            <span className="category-dot" style={{ background: stats.dominant.color }} />
            {stats.dominant.category}
          </span>
        </div>
      )}

      <div className="dashboard-playstyle">
        <div className="dashboard-section-title">AXP Breakdown</div>
        {stats.playstyle.map((p) => (
          <PlaystyleBar key={p.category} {...p} />
        ))}
      </div>
    </div>
  )
}

function getPlayerSortValue(player, playerMatches, sortBy) {
  if (playerMatches.length === 0) return sortBy === 'name' ? player.name : -Infinity

  switch (sortBy) {
    case 'rating': {
      return playerMatches.reduce((sum, m) => sum + (m.rating ?? calculateRating(m.totalAXP)), 0) / playerMatches.length
    }
    case 'totalAXP':
      return playerMatches.reduce((sum, m) => sum + m.totalAXP, 0)
    case 'avgAXP':
      return playerMatches.reduce((sum, m) => sum + m.totalAXP, 0) / playerMatches.length
    case 'matches':
      return playerMatches.length
    case 'name':
      return player.name
    default:
      return 0
  }
}

function SortedPlayerGrid({ players, matches, sortBy }) {
  const sorted = useMemo(() => {
    const withMatches = players.map((p) => ({
      player: p,
      playerMatches: matches.filter((m) => m.playerId === p.id),
    }))

    return withMatches.sort((a, b) => {
      const aVal = getPlayerSortValue(a.player, a.playerMatches, sortBy)
      const bVal = getPlayerSortValue(b.player, b.playerMatches, sortBy)

      if (sortBy === 'name') return String(aVal).localeCompare(String(bVal))
      return bVal - aVal // descending for numeric
    })
  }, [players, matches, sortBy])

  return (
    <div className="dashboard-players-grid">
      {sorted.map(({ player, playerMatches }) => (
        <PlayerDashboardCard
          key={player.id}
          player={player}
          matches={playerMatches}
        />
      ))}
    </div>
  )
}

const SORT_OPTIONS = [
  { value: 'rating', label: 'Rating' },
  { value: 'totalAXP', label: 'Total AXP' },
  { value: 'avgAXP', label: 'Avg AXP' },
  { value: 'matches', label: 'Matches' },
  { value: 'name', label: 'Name' },
]

export default function Dashboard({ players, matches }) {
  const [sortBy, setSortBy] = useState('rating')

  const teamStats = useMemo(() => {
    if (matches.length === 0) return null

    // Per-player average ratings
    const playerRatings = []
    players.forEach((p) => {
      const pMatches = matches.filter((m) => m.playerId === p.id)
      if (pMatches.length > 0) {
        const avg = pMatches.reduce((sum, m) => sum + (m.rating ?? calculateRating(m.totalAXP)), 0) / pMatches.length
        playerRatings.push(avg)
      }
    })

    const overallRating = playerRatings.length > 0
      ? playerRatings.reduce((s, v) => s + v, 0) / playerRatings.length
      : 0

    const totalMatches = matches.length
    const totalAXP = matches.reduce((s, m) => s + m.totalAXP, 0)

    return {
      overallRating: Math.round(overallRating * 10) / 10,
      totalMatches,
      totalAXP,
      activePlayers: playerRatings.length,
    }
  }, [players, matches])

  return (
    <div>
      <div className="dashboard-title">Team Dashboard</div>

      {teamStats ? (
        <div className="dashboard-team-overview">
          <div className="dashboard-team-rating">
            <div className={`rating-circle large ${ratingClass(teamStats.overallRating)}`}>
              <span className="rating-circle-value">{teamStats.overallRating.toFixed(1)}</span>
              <span className="rating-circle-label">Team</span>
            </div>
            <div className="dashboard-team-rating-label">Overall Team Rating</div>
          </div>
          <div className="dashboard-team-stats">
            <div className="dashboard-stat">
              <span className="dashboard-stat-value">{teamStats.activePlayers}</span>
              <span className="dashboard-stat-label">Active Players</span>
            </div>
            <div className="dashboard-stat">
              <span className="dashboard-stat-value">{teamStats.totalMatches}</span>
              <span className="dashboard-stat-label">Total Matches</span>
            </div>
            <div className="dashboard-stat">
              <span className="dashboard-stat-value">{teamStats.totalAXP.toFixed(0)}</span>
              <span className="dashboard-stat-label">Total AXP</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="dashboard-empty">
          No match data yet. Start tracking matches to see team stats!
        </div>
      )}

      <div className="dashboard-sort-bar">
        <div className="dashboard-section-title">Player Overview</div>
        {players.length > 1 && (
          <div className="dashboard-sort-controls">
            <span className="dashboard-sort-label">Sort by</span>
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                className={`dashboard-sort-btn ${sortBy === opt.value ? 'active' : ''}`}
                onClick={() => setSortBy(opt.value)}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {players.length === 0 ? (
        <div className="dashboard-empty">No players created yet.</div>
      ) : (
        <SortedPlayerGrid players={players} matches={matches} sortBy={sortBy} />
      )}
    </div>
  )
}
