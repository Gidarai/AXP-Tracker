import React, { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

const POSITIONS = ['Goalkeeper', 'Defender', 'Winger', 'Pivot', 'Universal']

export default function SignUpPage({ onSwitchToLogin }) {
  const { signUp } = useAuth()
  const [form, setForm] = useState({ username: '', fullName: '', email: '', password: '', position: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.username.trim()) return setError('Username is required')
    if (!form.position) return setError('Please select a position')

    setLoading(true)
    const { error: err } = await signUp({
      email: form.email,
      password: form.password,
      username: form.username.trim(),
      fullName: form.fullName.trim(),
      position: form.position,
    })
    if (err) {
      setError(err.message)
    } else {
      setSuccess(true)
    }
    setLoading(false)
  }

  if (success) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-logo">AXP</div>
          <h1 className="auth-title">Check Your Email</h1>
          <p className="auth-subtitle">
            We sent a confirmation link to <strong>{form.email}</strong>.
            Click it to activate your account, then sign in.
          </p>
          <button className="btn btn-primary auth-btn" onClick={onSwitchToLogin}>
            Back to Sign In
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-logo">AXP</div>
        <h1 className="auth-title">Create Account</h1>
        <p className="auth-subtitle">Join AXP Tracker</p>

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Username *</label>
            <input
              className="form-input"
              type="text"
              value={form.username}
              onChange={update('username')}
              placeholder="e.g. Gidarai"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              className="form-input"
              type="text"
              value={form.fullName}
              onChange={update('fullName')}
              placeholder="Your name"
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email *</label>
            <input
              className="form-input"
              type="email"
              value={form.email}
              onChange={update('email')}
              placeholder="you@example.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Password *</label>
            <input
              className="form-input"
              type="password"
              value={form.password}
              onChange={update('password')}
              placeholder="Min 6 characters"
              minLength={6}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Position *</label>
            <select
              className="form-input"
              value={form.position}
              onChange={update('position')}
              required
            >
              <option value="">Select position...</option>
              {POSITIONS.map((p) => (
                <option key={p} value={p}>{p}</option>
              ))}
            </select>
          </div>
          {error && <div className="auth-error">{error}</div>}
          <button className="btn btn-primary auth-btn" type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <div className="auth-switch">
          Already have an account?{' '}
          <button className="auth-switch-btn" onClick={onSwitchToLogin}>
            Sign In
          </button>
        </div>
      </div>
    </div>
  )
}
