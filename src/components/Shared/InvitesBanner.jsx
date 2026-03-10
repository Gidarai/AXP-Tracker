import React from 'react'
import { supabase } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

export default function InvitesBanner({ showToast }) {
  const { pendingInvites, refreshProfile, user } = useAuth()

  if (!pendingInvites || pendingInvites.length === 0) return null

  const handleAccept = async (invite) => {
    // Accept invite
    const { error: updateErr } = await supabase
      .from('team_invites')
      .update({ status: 'accepted' })
      .eq('id', invite.id)

    if (updateErr) return showToast('Error: ' + updateErr.message)

    // Add to team
    const { error: insertErr } = await supabase
      .from('team_members')
      .insert({ team_id: invite.team_id, user_id: user.id })

    if (insertErr) return showToast('Error: ' + insertErr.message)

    showToast(`Joined ${invite.teams?.name || 'team'}!`)
    refreshProfile()
  }

  const handleDecline = async (invite) => {
    await supabase
      .from('team_invites')
      .update({ status: 'declined' })
      .eq('id', invite.id)
    showToast('Invite declined')
    refreshProfile()
  }

  return (
    <div className="invites-banner">
      {pendingInvites.map((inv) => (
        <div key={inv.id} className="invite-card">
          <div className="invite-card-text">
            <strong>{inv.inviter?.username || 'Someone'}</strong> invited you to join{' '}
            <strong>{inv.teams?.name || 'a team'}</strong>
          </div>
          <div className="invite-card-actions">
            <button className="btn btn-sm btn-primary" onClick={() => handleAccept(inv)}>Accept</button>
            <button className="btn btn-sm btn-secondary" onClick={() => handleDecline(inv)}>Decline</button>
          </div>
        </div>
      ))}
    </div>
  )
}
