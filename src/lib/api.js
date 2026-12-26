import axios from 'axios'
import { expireSession, getToken } from './session'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || (import.meta.env.DEV ? 'http://localhost:8080/api' : '/api'),
  // El plan gratuito de Render apaga la API sin uso: despertarla puede tardar cerca de un minuto.
  timeout: 90_000,
})

api.interceptors.request.use((config) => {
  const token = getToken()
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(undefined, (error) => {
  // En /auth, un 401 significa «credenciales incorrectas», no «sesión vencida».
  const isAuthRoute = error.config?.url?.startsWith('/auth/')
  if (error.response?.status === 401 && !isAuthRoute) expireSession()
  return Promise.reject(error)
})

export default api
