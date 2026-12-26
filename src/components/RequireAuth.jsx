import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { canWrite, isAdmin, useAuth } from '../context/auth'
import { Empty, Failure, Loading } from './Status'

const RULES = { admin: isAdmin, writer: canWrite }

/** Solo decide qué pantalla mostrar. Quien protege los datos es la API. */
export default function RequireAuth({ allow }) {
  const { user, status, retry } = useAuth()
  const location = useLocation()

  if (status === 'loading') return <Loading />
  if (status === 'error') return <Failure onRetry={retry} />
  if (!user) return <Navigate to="/auth" replace state={{ from: location.pathname }} />
  if (allow && !RULES[allow](user)) {
    return (
      <Empty title="Esta página no es para tu cuenta">
        <p>Si necesitas entrar, pide a un administrador que cambie tu rol.</p>
      </Empty>
    )
  }
  return <Outlet />
}
