import React, { useState, useEffect } from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'
import MatchSheet from '../Shared/MatchSheet'

export default function PlayerMatchSheet({ matchId, onBack, showToast }) {
  const { user, profile } = useAuth()
  const [match, setMatch] = useState(null)
  const [existingSheet, setExistingSheet] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const load = async () => {
      const [{ data: matchData }, { data: sheetData }] = await Promise.all([
        supabase.from('matches').select('*').eq('id', matchId).single(),
        supabase.from('match_sheets').select('*').eq('match_id', matchId).eq('user_id', user.id).maybeSingle(),
      ])
      setMatch(matchData)
      setExistingSheet(sheetData)
      setLoading(false)
    }
    load()
  }, [matchId, user.id])

  const handleSave = async ({ actions, totalAXP, rating }) => {
    setSaving(true)
    const payload = {
      match_id: matchId,
      user_id: user.id,
      actions,
      total_axp: totalAXP,
      rating,
      updated_at: new Date().toISOString(),
    }

    let error
    if (existingSheet) {
      ({ error } = await supabase
        .from('match_sheets')
        .update(payload)
        .eq('id', existingSheet.id))
    } else {
      ({ error } = await supabase
        .from('match_sheets')
        .insert(payload))
    }

    setSaving(false)
    if (error) {
      showToast('Error saving: ' + error.message)
    } else {
      showToast(`Match sheet saved — ${totalAXP.toFixed(1)} AXP (${rating.toFixed(1)}/10)`)
      onBack()
    }
  }

  if (loading) return <div className="loading-text">Loading match...</div>
  if (!match) return <div className="loading-text">Match not found.</div>

  if (match.status === 'closed' && !existingSheet) {
    return (
      <div>
        <button className="detail-back" onClick={onBack}>&#8592; Back</button>
        <div className="history-empty">This match is closed.</div>
      </div>
    )
  }

  return (
    <div>
      <button className="detail-back" onClick={onBack}>&#8592; Back to Matches</button>
      <MatchSheet
        matchDate={match.match_date}
        opponent={match.opponent}
        playerName={profile.username}
        position={profile.position}
        initialActions={existingSheet?.actions || null}
        onSave={handleSave}
        onCancel={onBack}
        saving={saving}
      />
    </div>
  )
}
