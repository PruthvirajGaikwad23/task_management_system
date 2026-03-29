import { createContext, useContext, useMemo, useState } from 'react'

const AuthContext = createContext(null)

const getSavedAuth = () => {
  const token = localStorage.getItem('teamflow_token')
  const savedUser = localStorage.getItem('teamflow_user')

  if (!token || !savedUser) {
    return { token: null, user: null }
  }

  try {
    return { token, user: JSON.parse(savedUser) }
  } catch {
    localStorage.removeItem('teamflow_token')
    localStorage.removeItem('teamflow_user')
    return { token: null, user: null }
  }
}

export const AuthProvider = ({ children }) => {
  const initialState = getSavedAuth()
  const [token, setToken] = useState(initialState.token)
  const [user, setUser] = useState(initialState.user)

  const login = (authResponse) => {
    const authUser = {
      id: authResponse.userId,
      name: authResponse.name,
      email: authResponse.email,
      role: authResponse.role,
    }

    localStorage.setItem('teamflow_token', authResponse.token)
    localStorage.setItem('teamflow_user', JSON.stringify(authUser))

    setToken(authResponse.token)
    setUser(authUser)
  }

  const logout = () => {
    localStorage.removeItem('teamflow_token')
    localStorage.removeItem('teamflow_user')
    setToken(null)
    setUser(null)
  }

  const value = useMemo(
    () => ({
      token,
      user,
      login,
      logout,
      isAuthenticated: Boolean(token),
      isAdmin: user?.role === 'ADMIN',
    }),
    [token, user],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider')
  }
  return context
}
