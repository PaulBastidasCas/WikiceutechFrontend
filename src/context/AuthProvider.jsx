import { useCallback, useEffect, useMemo, useState } from 'react'
import * as accounts from '../lib/accounts'
import { clearToken, getToken, onSessionExpired, saveToken } from '../lib/session'
import { AuthContext } from './auth'
import { useFeedback } from './feedback'

export default function AuthProvider({ children }) {
  const { toast } = useFeedback()
  const [user, setUser] = useState(null)
  // loading: hay un token y falta saber de quién es. error: no se pudo preguntar.
  const [status, setStatus] = useState(() => (getToken() ? 'loading' : 'ready'))

  const loadUser = useCallback(() => accounts.getMe().then(
    (me) => {
      setUser(me)
      setStatus('ready')
    },
    // Con la sesión vencida ya no hay token: se sigue como visitante.
    () => setStatus(getToken() ? 'error' : 'ready'),
  ), [])

  useEffect(() => {
    if (getToken()) loadUser()
  }, [loadUser])

  useEffect(() => onSessionExpired(() => {
    setUser(null)
    setStatus('ready')
    toast('Tu sesión terminó. Inicia sesión otra vez para continuar.', 'info')
  }), [toast])

  const retry = useCallback(() => {
    setStatus('loading')
    loadUser()
  }, [loadUser])

  const login = useCallback(async (email, password) => {
    const { token } = await accounts.login(email, password)
    saveToken(token)
    try {
      setUser(await accounts.getMe())
      setStatus('ready')
    } catch (error) {
      clearToken()
      throw error
    }
  }, [])

  const logout = useCallback(() => {
    const token = getToken()
    clearToken()
    setUser(null)
    setStatus('ready')
    // Para que el token deje de servir también en la API. Si falla, aquí ya se cerró la sesión.
    if (token) accounts.logout(token).catch(() => {})
  }, [])

  const value = useMemo(
    () => ({ user, status, setUser, login, logout, retry }),
    [user, status, login, logout, retry],
  )

  return <AuthContext value={value}>{children}</AuthContext>
}
