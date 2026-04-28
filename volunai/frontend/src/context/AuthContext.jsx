import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('volunai_token')
    if (token) {
      api.getMe()
        .then(({ user }) => setUser(user))
        .catch(() => localStorage.removeItem('volunai_token'))
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const { token, user } = await api.login({ email, password })
    localStorage.setItem('volunai_token', token)
    setUser(user)
    return user
  }

  const signup = async (data) => {
    const { token, user } = await api.signup(data)
    localStorage.setItem('volunai_token', token)
    setUser(user)
    return user
  }

  const logout = () => {
    localStorage.removeItem('volunai_token')
    setUser(null)
  }

  const refreshUser = async () => {
    const { user } = await api.getMe()
    setUser(user)
    return user
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
