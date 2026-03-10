import React, { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

const AuthContext = createContext(null)

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [team, setTeam] = useState(null)
  const [pendingInvites, setPendingInvites] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchProfile = useCallback(async (userId) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single()
    return data
  }, [])

  const fetchTeam = useCallback(async (userId) => {
    const { data: membership } = await supabase
      .from('team_members')
      .select('team_id, teams(id, name, created_by)')
      .eq('user_id', userId)
      .limit(1)
      .single()
    return membership?.teams || null
  }, [])

  const fetchInvites = useCallback(async (userId) => {
    const { data } = await supabase
      .from('team_invites')
      .select('*, teams(name), inviter:invited_by(username)')
      .eq('invited_user_id', userId)
      .eq('status', 'pending')
    return data || []
  }, [])

  const loadUserData = useCallback(async (userId) => {
    const [prof, tm, invites] = await Promise.all([
      fetchProfile(userId),
      fetchTeam(userId),
      fetchInvites(userId),
    ])
    setProfile(prof)
    setTeam(tm)
    setPendingInvites(invites)
  }, [fetchProfile, fetchTeam, fetchInvites])

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session: s } }) => {
      setSession(s)
      if (s?.user) {
        loadUserData(s.user.id).finally(() => setLoading(false))
      } else {
        setLoading(false)
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s)
      if (s?.user) {
        loadUserData(s.user.id)
      } else {
        setProfile(null)
        setTeam(null)
        setPendingInvites([])
      }
    })

    return () => subscription.unsubscribe()
  }, [loadUserData])

  const signUp = async ({ email, password, username, fullName, position }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, full_name: fullName, position },
      },
    })
    return { data, error }
  }

  const signIn = async ({ email, password }) => {
    let loginEmail = email
    // If input doesn't look like an email, treat it as a username
    if (!email.includes('@')) {
      const { data: prof, error: lookupErr } = await supabase
        .from('profiles')
        .select('email')
        .eq('username', email)
        .single()
      if (lookupErr || !prof?.email) {
        return { data: null, error: { message: 'Username not found' } }
      }
      loginEmail = prof.email
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: loginEmail, password })
    return { data, error }
  }

  const signOut = async () => {
    await supabase.auth.signOut()
    setSession(null)
    setProfile(null)
    setTeam(null)
    setPendingInvites([])
  }

  const refreshProfile = useCallback(async () => {
    if (session?.user) await loadUserData(session.user.id)
  }, [session, loadUserData])

  return (
    <AuthContext.Provider value={{
      session,
      user: session?.user || null,
      profile,
      team,
      pendingInvites,
      loading,
      signUp,
      signIn,
      signOut,
      refreshProfile,
    }}>
      {children}
    </AuthContext.Provider>
  )
}
