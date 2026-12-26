import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

const WRITERS = ['EDITOR', 'CREATOR', 'ADMIN']
const roleOf = (user) => user?.role?.name?.toUpperCase()

export const isAdmin = (user) => roleOf(user) === 'ADMIN'
export const canWrite = (user) => WRITERS.includes(roleOf(user))
/** El mismo criterio de la API: sus autores o un administrador. */
export const canEdit = (user, article) =>
  isAdmin(user) || Boolean(user && article.authors?.some((author) => author.id === user.id))
