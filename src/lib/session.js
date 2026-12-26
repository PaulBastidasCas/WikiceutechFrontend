const KEY = 'token'
const listeners = new Set()

export const getToken = () => localStorage.getItem(KEY)
export const saveToken = (token) => localStorage.setItem(KEY, token)
export const clearToken = () => localStorage.removeItem(KEY)

/** Avisa cuando la API rechaza el token: venció, cambió la contraseña o desactivaron la cuenta. */
export function onSessionExpired(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function expireSession() {
  if (!getToken()) return
  clearToken()
  listeners.forEach((listener) => listener())
}
