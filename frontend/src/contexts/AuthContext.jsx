import React, { createContext, useContext, useReducer, useEffect } from 'react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'

const AuthContext = createContext()

const authReducer = (state, action) => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: true, loading: false }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'LOGOUT':
      return { ...state, user: null, isAuthenticated: false, loading: false }
    default:
      return state
  }
}

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: true
}

export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState)

  useEffect(() => {
    const initAuth = async () => {
      const token = localStorage.getItem('icy-token')
      if (!token) {
        dispatch({ type: 'SET_LOADING', payload: false })
        return
      }

      try {
        const res = await apiCall('/auth/me')
        if (res?.user) {
          localStorage.setItem('icy-user', JSON.stringify(res.user))
          dispatch({ type: 'SET_USER', payload: res.user })
          return
        }
      } catch (err) {
        if (err.status === 401) {
          localStorage.removeItem('icy-token')
          localStorage.removeItem('icy-refresh-token')
          localStorage.removeItem('icy-user')
        } else {
          const cached = localStorage.getItem('icy-user')
          if (cached) {
            try {
              dispatch({ type: 'SET_USER', payload: JSON.parse(cached) })
              return
            } catch {
              // ignore parse error
            }
          }
        }
      }
      dispatch({ type: 'SET_LOADING', payload: false })
    }

    initAuth()
  }, [])

  const login = async (email, password, userType = undefined) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const res = await apiCall('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password, ...(userType ? { userType } : {}) })
      })

      localStorage.setItem('icy-token', res.token)
      if (res.refresh_token) {
        localStorage.setItem('icy-refresh-token', res.refresh_token)
      }
      localStorage.setItem('icy-user', JSON.stringify(res.user))
      dispatch({ type: 'SET_USER', payload: res.user })
      toast.success(`Welcome back, ${res.user.name}!`)
      return res.user
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      toast.error(error.message || 'Sign in failed')
      return null
    }
  }

  const register = async (userData) => {
    dispatch({ type: 'SET_LOADING', payload: true })
    try {
      const res = await apiCall('/auth/register', {
        method: 'POST',
        body: JSON.stringify(userData)
      })

      localStorage.setItem('icy-token', res.token)
      if (res.refresh_token) {
        localStorage.setItem('icy-refresh-token', res.refresh_token)
      }
      localStorage.setItem('icy-user', JSON.stringify(res.user))
      dispatch({ type: 'SET_USER', payload: res.user })
      toast.success('Workspace account created!')
      return res.user
    } catch (error) {
      dispatch({ type: 'SET_LOADING', payload: false })
      toast.error(error.message || 'Registration failed')
      return null
    }
  }

  const updateProfile = async (updates) => {
    try {
      const res = await apiCall('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(updates)
      })
      if (res?.user) {
        localStorage.setItem('icy-user', JSON.stringify(res.user))
        dispatch({ type: 'SET_USER', payload: res.user })
        toast.success('Profile updated!')
        return res.user
      }
    } catch (error) {
      toast.error(error.message || 'Failed to update profile')
    }
    return null
  }

  const logout = () => {
    const refreshToken = localStorage.getItem('icy-refresh-token')
    if (refreshToken) {
      apiCall('/auth/logout', {
        method: 'POST',
        body: JSON.stringify({ refresh_token: refreshToken })
      }).catch(() => {})
    }
    localStorage.removeItem('icy-token')
    localStorage.removeItem('icy-refresh-token')
    localStorage.removeItem('icy-user')
    dispatch({ type: 'LOGOUT' })
    toast.success('Signed out cleanly')
  }

  return (
    <AuthContext.Provider value={{ ...state, login, register, updateProfile, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
