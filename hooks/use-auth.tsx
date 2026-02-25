'use client'

import { useState, useEffect, useCallback, createContext, useContext } from 'react'
import type { AuthUser, AuthState } from '@/lib/types'

const AuthContext = createContext<ReturnType<typeof useAuthInternal> | null>(null)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const auth = useAuthInternal()
  return <AuthContext.Provider value={auth}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

const TOKEN_KEY = 'kayi_tv_auth_token'
const USER_KEY = 'kayi_tv_auth_user'
const USERS_KEY = 'kayi_tv_registered_users'

type StoredUser = AuthUser & { _password: string }

function getExistingUsers(): StoredUser[] {
  try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]') } catch { return [] }
}

function saveUser(user: AuthUser, password: string) {
  const users = getExistingUsers()
  users.push({ ...user, _password: password })
  localStorage.setItem(USERS_KEY, JSON.stringify(users))
}

function updateStoredUser(user: AuthUser) {
  const users = getExistingUsers()
  const idx = users.findIndex((u) => u.id === user.id)
  if (idx !== -1) {
    users[idx] = { ...users[idx], ...user }
    localStorage.setItem(USERS_KEY, JSON.stringify(users))
  }
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms))
}

function useAuthInternal() {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    isLoading: true,
    isLoggedIn: false,
  })

  useEffect(() => {
    try {
      const token = localStorage.getItem(TOKEN_KEY)
      const userRaw = localStorage.getItem(USER_KEY)
      if (token && userRaw) {
        const user: AuthUser = JSON.parse(userRaw)
        setState({ user, token, isLoading: false, isLoggedIn: true })
      } else {
        setState((s) => ({ ...s, isLoading: false }))
      }
    } catch {
      setState((s) => ({ ...s, isLoading: false }))
    }
  }, [])

  const persist = (user: AuthUser, token: string) => {
    localStorage.setItem(TOKEN_KEY, token)
    localStorage.setItem(USER_KEY, JSON.stringify(user))
    setState({ user, token, isLoading: false, isLoggedIn: true })
  }

  const register = useCallback(async (params: {
    username: string
    email: string
    password: string
    displayName: string
  }): Promise<{ success: boolean; error?: string }> => {
    setState((s) => ({ ...s, isLoading: true }))
    await delay(500)

    if (params.username.length < 3) {
      setState((s) => ({ ...s, isLoading: false }))
      return { success: false, error: 'Username must be at least 3 characters' }
    }
    if (params.password.length < 6) {
      setState((s) => ({ ...s, isLoading: false }))
      return { success: false, error: 'Password must be at least 6 characters' }
    }
    if (!params.email.includes('@')) {
      setState((s) => ({ ...s, isLoading: false }))
      return { success: false, error: 'Invalid email address' }
    }

    const existing = getExistingUsers()
    if (existing.find((u) => u.username === params.username)) {
      setState((s) => ({ ...s, isLoading: false }))
      return { success: false, error: 'Username already taken' }
    }
    if (existing.find((u) => u.email === params.email)) {
      setState((s) => ({ ...s, isLoading: false }))
      return { success: false, error: 'Email already registered' }
    }

    const user: AuthUser = {
      id: `user_${Date.now()}`,
      username: params.username,
      email: params.email,
      displayName: params.displayName || params.username,
      avatarEmoji: '👤',
      bio: '',
      joinedAt: new Date().toISOString(),
      isPremium: false,
      totalWatched: 0,
      totalComments: 0,
    }
    const token = `mock_token_${user.id}_${Date.now()}`
    saveUser(user, params.password)
    persist(user, token)
    return { success: true }
  }, [])

  const login = useCallback(async (params: {
    usernameOrEmail: string
    password: string
  }): Promise<{ success: boolean; error?: string }> => {
    setState((s) => ({ ...s, isLoading: true }))
    await delay(500)

    const existing = getExistingUsers()
    const found = existing.find(
      (u) =>
        (u.username === params.usernameOrEmail || u.email === params.usernameOrEmail) &&
        u._password === params.password
    )

    if (!found) {
      setState((s) => ({ ...s, isLoading: false }))
      return { success: false, error: 'Invalid username/email or password' }
    }

    const { _password, ...user } = found
    const token = `mock_token_${user.id}_${Date.now()}`
    persist(user as AuthUser, token)
    return { success: true }
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    setState({ user: null, token: null, isLoading: false, isLoggedIn: false })
  }, [])

  const updateProfile = useCallback(async (updates: Partial<AuthUser>): Promise<{ success: boolean; error?: string }> => {
    if (!state.user) return { success: false, error: 'Not logged in' }
    await delay(300)
    const updated = { ...state.user, ...updates }
    localStorage.setItem(USER_KEY, JSON.stringify(updated))
    updateStoredUser(updated)
    setState((s) => ({ ...s, user: updated }))
    return { success: true }
  }, [state.user])

  const uploadAvatar = useCallback(async (file: File): Promise<{ success: boolean; url?: string; error?: string }> => {
    if (!state.user) return { success: false, error: 'Not logged in' }
    await delay(800)
    const url = URL.createObjectURL(file)
    await updateProfile({ avatarUrl: url })
    return { success: true, url }
  }, [state.user, updateProfile])

  return {
    ...state,
    register,
    login,
    logout,
    updateProfile,
    uploadAvatar,
  }
}