import React, { useState, useEffect, useMemo } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import { ACTIONS, CATEGORIES, calculateRating, ratingClass } from '../../data/actions'

function PlaystyleBar({ category, percentage, color }) {
  return (
    <div className="playstyle-bar-row">
      <div className="playstyle-bar-label">
        <span className="category-dot" style={{ background: color }} />
        {category}
      </div>
      <div className="playstyle-bar-track">
        <div className="playstyle-bar-fill" style={{ width: `${percentage}%`, background: color }} />
      </div>
      <span className="playstyle-bar-pct">{percentage.toFixed(0)}%</span>
    </div>
  )
}

function MemberCard({ member, sheets }) {
  const stats = useMemo(() => {
    if (sheets.length === 0) return null
    const totalAXP = sheets.reduce((s, sh) => s + sh.total_axp, 0)
    const avgAXP = totalAXP / sheets.length
    const avgRating = sheets.reduce((s, sh) => s + (sh.rating ?? calculateRating(sh.total_axp)), 0) / sheets.length
    const best = sheets.reduce((b, sh) => sh.total_axp > b.total_axp ? sh : b, sheets[0])

    const categoryAXP = {}
    Object.keys(CATEGORIES).forEach((cat) => { categoryAXP[cat] = 0 })
    sheets.forEach((sh) => {
      ACTIONS.forEach((a) => {
        let axp = 0
        if (a.type === 'counter') axp = (sh.actions[a.id] || 0) * a.axp
        else if (a.type === 'toggle' && sh.actions[a.id]) axp = a.axp
        else if (a.type === 'auto' && a.id === 'hat_trick_bonus' && (sh.actions['goal'] || 0) >= 3) axp = a.axp
        categoryAXP[a.category] += axp
      })
    })
    const totalCat = Object.values(categoryAXP).reduce((s, v) => s + v, 0)
    const playstyle = Object.entries(categoryAXP)
      .map(([cat, axp]) => ({ category: cat, axp, percentage: totalCat > 0 ? (axp / totalCat) * 100 : 0, color: CATEGORIES[cat].color }))
      .sort((a, b) => b.percentage - a.percentage)

    return { totalAXP, avgAXP, avgRating, best, playstyle, dominant: playstyle[0], matchCount: sheets.length }
  }, [sheets])

  const profile = member.profiles || member
  const ratingVal = stats ? Math.round(stats.avgRating * 10) / 10 : 0

  return (
    <div className="dashboard-player-card">
      <div className="dashboard-player-header">
        <div className="dashboard-player-left">
          <div className="player-card-avatar">{(profile.username || '?').charAt(0).toUpperCase()}</div>
          <div>
            <div className="dashboard-player-name">{profile.username}</div>
            <div className="dashboard-player-position">{profile.position}</div>
          </div>
        </div>
        {stats && (
          <div className={`rating-circle ${ratingClass(ratingVal)}`}>
            <span className="rating-circle-value">{ratingVal.toFixed(1)}</span>
            <span className="rating-circle-label">Avg</span>
          </div>
        )}
      </div>
      {stats ? (
        <>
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
            {stats.playstyle.map((p) => <PlaystyleBar key={p.category} {...p} />)}
          </div>
        </>
      ) : (
        <div className="dashboard-no-data">No matches yet</div>
      )}
    </div>
  )
}

export default function PlayerDashboard() {
  const { team, profile: myProfile } = useAuth()
  const [members, setMembers] = useState([])
  const [allSheets, setAllSheets] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!team) {
      setLoading(false)
      return
    }
    const load = async () => {
      const [{ data: memberData }, { data: sheetData }] = await Promise.all([
        supabase
          .from('team_members')
          .select('user_id, profiles(id, username, position)')
          .eq('team_id', team.id),
        supabase
          .from('match_sheets')
          .select('*, matches!inner(team_id)')
          .eq('matches.team_id', team.id),
      ])
      setMembers(memberData || [])
      setAllSheets(sheetData || [])
      setLoading(false)
    }
    load()
  }, [team])

  const teamStats = useMemo(() => {
    if (allSheets.length === 0) return null
    const playerRatings = []
    const playerIds = [...new Set(allSheets.map((s) => s.user_id))]
    playerIds.forEach((pid) => {
      const pSheets = allSheets.filter((s) => s.user_id === pid)
      if (pSheets.length > 0) {
        playerRatings.push(pSheets.reduce((s, sh) => s + (sh.rating ?? calculateRating(sh.total_axp)), 0) / pSheets.length)
      }
    })
    const overallRating = playerRatings.length > 0 ? playerRatings.reduce((s, v) => s + v, 0) / playerRatings.length : 0
    return {
      overallRating: Math.round(overallRating * 10) / 10,
      totalMatches: allSheets.length,
      totalAXP: allSheets.reduce((s, sh) => s + sh.total_axp, 0),
      activePlayers: playerRatings.length,
    }
  }, [allSheets])

  if (loading) return <div className="loading-text">Loading dashboard...</div>

  if (!team) {
    return (
      <div>
        <div className="dashboard-title">Team Dashboard</div>
        <div className="dashboard-empty">You're not on a team yet. Join a team to see dashboard stats.</div>
      </div>
    )
  }

  return (
    <div>
      <div className="dashboard-title">Team Dashboard — {team?.name || 'My Team'}</div>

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
              <span className="dashboard-stat-label">Total Sheets</span>
            </div>
            <div className="dashboard-stat">
              <span className="dashboard-stat-value">{teamStats.totalAXP.toFixed(0)}</span>
              <span className="dashboard-stat-label">Total AXP</span>
            </div>
          </div>
        </div>
      ) : (
        <div className="dashboard-empty">No match data yet. Start tracking matches to see team stats!</div>
      )}

      <div className="dashboard-section-title" style={{ marginTop: '1.5rem' }}>Player Overview</div>
      {members.length === 0 ? (
        <div className="dashboard-empty">No team members yet.</div>
      ) : (
        <div className="dashboard-players-grid">
          {members.map((m) => (
            <MemberCard
              key={m.user_id}
              member={m}
              sheets={allSheets.filter((s) => s.user_id === m.user_id)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
