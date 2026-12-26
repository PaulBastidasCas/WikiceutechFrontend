import api from './api'

export const login = (email, password) => api.post('/auth/login', { email, password }).then((r) => r.data)
export const register = (account) => api.post('/auth/register', account)
export const verify = (email, code) => api.post('/auth/verify', { email, code })
export const resendVerification = (email) => api.post('/auth/resend-verification', { email })
export const recoverPassword = (email) => api.post('/emails/recover-password', { email })
export const resetPassword = (token, newPassword) => api.post('/auth/reset-password', { token, newPassword })
export const logout = (token) =>
  api.post('/auth/logout', null, { headers: { Authorization: `Bearer ${token}` } })

export const getMe = () => api.get('/users/me').then((r) => r.data)

export function updateProfile({ username, picture }) {
  const data = new FormData()
  if (username) data.append('username', username)
  if (picture) data.append('profilePicture', picture)
  return api.put('/users/profile', data).then((r) => r.data)
}

export const listUsers = () => api.get('/users/all').then((r) => r.data)
export const listRoles = () => api.get('/users/roles').then((r) => r.data)
export const setUserRole = (id, roleId) => api.put(`/users/${id}/role`, { roleId }).then((r) => r.data)
export const setUserActive = (id, isActive) => api.put(`/users/${id}/status`, { isActive }).then((r) => r.data)
export const setUserPassword = (id, newPassword) => api.put(`/users/${id}/password`, { newPassword })
