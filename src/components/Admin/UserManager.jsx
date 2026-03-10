import React, { useState, useEffect } from 'react'
import { createClient } from '@supabase/supabase-js'
import { supabase, supabaseUrl, supabaseAnonKey } from '../../lib/supabase'
import { useAuth } from '../../context/AuthContext'

const ROLES = ['player', 'owner', 'admin']

const POSITIONS = ['Goalkeeper', 'Defender', 'Midfielder', 'Forward', 'Utility']

export default function UserManager({ showToast }) {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [creating, setCreating] = useState(false)
  const [form, setForm] = useState({
    email: '',
    password: '',
    username: '',
    fullName: '',
    position: '',
    role: 'player',
  })

  const loadUsers = async () => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .order('username')
    setUsers(data || [])
    setLoading(false)
  }

  useEffect(() => { loadUsers() }, [])

  const handleRoleChange = async (userId, newRole) => {
    if (userId === currentUser.id) {
      showToast('You cannot change your own role')
      return
    }
    const { error } = await supabase
      .from('profiles')
      .update({ role: newRole })
      .eq('id', userId)
    if (error) {
      showToast('Error: ' + error.message)
    } else {
      showToast('Role updated')
      loadUsers()
    }
  }

  const handleCreateUser = async (e) => {
    e.preventDefault()
    if (!form.username.trim()) return showToast('Username is required')
    if (!form.email.trim()) return showToast('Email is required')
    if (!form.password || form.password.length < 6) return showToast('Password must be at least 6 characters')
    if (!form.position) return showToast('Position is required')

    setCreating(true)

    // Use a separate client so we don't affect the admin's session
    const tempClient = createClient(
      supabaseUrl,
      supabaseAnonKey,
      { auth: { persistSession: false, autoRefreshToken: false } }
    )

    const { error } = await tempClient.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: {
          username: form.username.trim(),
          full_name: form.fullName.trim(),
          position: form.position,
        },
      },
    })

    if (error) {
      showToast('Error: ' + error.message)
      setCreating(false)
      return
    }

    // If role is not player, update it after profile is created
    if (form.role !== 'player') {
      // Small delay to allow trigger to create the profile
      await new Promise((r) => setTimeout(r, 1000))
      const { data: newProfile } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', form.email.trim())
        .single()
      if (newProfile) {
        await supabase.from('profiles').update({ role: form.role }).eq('id', newProfile.id)
      }
    }

    showToast(`User "${form.username.trim()}" created!`)
    setForm({ email: '', password: '', username: '', fullName: '', position: '', role: 'player' })
    setShowCreateForm(false)
    setCreating(false)
    loadUsers()
  }

  if (loading) return <div className="loading-text">Loading users...</div>

  return (
    <div>
      <div className="section-title" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        User Manager
        <button
          className="btn btn-primary btn-sm"
          onClick={() => setShowCreateForm(!showCreateForm)}
        >
          {showCreateForm ? 'Cancel' : '+ Create User'}
        </button>
      </div>

      {showCreateForm && (
        <form className="create-match-form" onSubmit={handleCreateUser} style={{ marginBottom: '1.5rem' }}>
          <div className="form-group">
            <label className="form-label">Username</label>
            <input
              className="form-input"
              type="text"
              value={form.username}
              onChange={(e) => setForm((f) => ({ ...f, username: e.target.value }))}
              placeholder="e.g. PlayerOne"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="form-input"
              type="text"
              value={form.fullName}
              onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
              placeholder="e.g. John Doe"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="e.g. player@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              className="form-input"
              type="password"
              value={form.password}
              onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Min 6 characters"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Position</label>
            <select
              className="form-input"
              value={form.position}
              onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
              required
            >
              <option value="">Select position...</option>
              {POSITIONS.map((p) => <option key={p} value={p}>{p}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Role</label>
            <select
              className="form-input"
              value={form.role}
              onChange={(e) => setForm((f) => ({ ...f, role: e.target.value }))}
            >
              {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
          </div>
          <button className="btn btn-primary" type="submit" disabled={creating}>
            {creating ? 'Creating...' : 'Create User'}
          </button>
        </form>
      )}

      <div className="user-manager-list">
        {users.map((u) => (
          <div key={u.id} className="user-manager-card">
            <div className="user-manager-left">
              <div className="player-card-avatar">{(u.username || '?').charAt(0).toUpperCase()}</div>
              <div>
                <div className="user-manager-name">
                  {u.username}
                  {u.id === currentUser.id && <span style={{ opacity: 0.5, marginLeft: '0.5rem', fontSize: '0.8em' }}>(you)</span>}
                </div>
                <div className="user-manager-meta">{u.email} &middot; {u.position}</div>
              </div>
            </div>
            <select
              className="form-input role-select"
              value={u.role}
              onChange={(e) => handleRoleChange(u.id, e.target.value)}
              disabled={u.id === currentUser.id}
            >
              {ROLES.map((r) => (
                <option key={r} value={r}>{r}</option>
              ))}
            </select>
          </div>
        ))}
        {users.length === 0 && <div className="dashboard-empty">No users yet.</div>}
      </div>
    </div>
  )
}
