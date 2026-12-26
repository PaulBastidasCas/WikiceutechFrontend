import { KeyRound, Search } from 'lucide-react'
import { useState } from 'react'
import Avatar from '../components/Avatar'
import Dialog from '../components/Dialog'
import Field from '../components/Field'
import Notice from '../components/Notice'
import { Empty, Failure, Loading } from '../components/Status'
import { useAuth } from '../context/auth'
import { useFeedback } from '../context/feedback'
import { listRoles, listUsers, setUserActive, setUserPassword, setUserRole } from '../lib/accounts'
import { getErrorMessage } from '../lib/errors'
import { useLoad, useTitle } from '../lib/hooks'
import { roleName } from '../lib/roles'
import { passwordProblem } from '../lib/validation'

const load = () => Promise.all([listUsers(), listRoles()]).then(([users, roles]) => ({ users, roles }))

export default function Users() {
  useTitle('Usuarios')
  const { user: me } = useAuth()
  const { toast, confirm } = useFeedback()
  const { data, error, loading, retry, setData } = useLoad(load)
  const [filter, setFilter] = useState('')
  const [busyId, setBusyId] = useState(null)
  const [passwordFor, setPasswordFor] = useState(null)

  const save = async (user, request, message) => {
    setBusyId(user.id)
    try {
      const updated = await request()
      setData((old) => ({ ...old, users: old.users.map((item) => (item.id === updated.id ? updated : item)) }))
      toast(message)
    } catch (failure) {
      toast(getErrorMessage(failure), 'error')
    } finally {
      setBusyId(null)
    }
  }

  const changeRole = async (user, roleId) => {
    const role = roleName(data.roles.find((item) => item.id === roleId)?.name)
    const accepted = await confirm({
      title: `¿Cambiar el rol de ${user.userName}?`,
      text: `Pasará a ser ${role.toLowerCase()} y tendrá que iniciar sesión otra vez.`,
      accept: 'Cambiar rol',
    })
    if (accepted) save(user, () => setUserRole(user.id, roleId), `${user.userName} ahora es ${role.toLowerCase()}`)
  }

  const changeActive = async (user) => {
    const accepted = !user.isActive || await confirm({
      title: `¿Desactivar a ${user.userName}?`,
      text: 'Se cerrará su sesión y no podrá volver a entrar. Sus artículos seguirán publicados.',
      accept: 'Desactivar',
      danger: true,
    })
    if (accepted) {
      save(user, () => setUserActive(user.id, !user.isActive),
        user.isActive ? `${user.userName} ya no puede entrar` : `${user.userName} puede entrar otra vez`)
    }
  }

  if (loading) return <Loading text="Cargando usuarios" />
  if (error) return <Failure error={error} onRetry={retry} />

  const text = filter.trim().toLowerCase()
  const visible = data.users.filter((user) => `${user.userName} ${user.email}`.toLowerCase().includes(text))

  return (
    <div className="page">
      <h1 className="page-title">Usuarios</h1>
      <div className="search">
        <Search size={18} aria-hidden="true" />
        <input type="search" aria-label="Filtrar por nombre o correo" placeholder="Filtrar por nombre o correo"
          value={filter} onChange={(e) => setFilter(e.target.value)} />
      </div>
      {visible.length === 0 && <Empty title="Nadie coincide con ese filtro" />}

      <ul className="rows">
        {visible.map((user) => {
          const isMe = user.id === me.id
          const busy = busyId === user.id
          return (
            <li key={user.id} className="row row-user">
              <Avatar name={user.userName} url={user.profilePictureUrl} size={40} />
              <div className="row-main">
                <p className="row-title">{user.userName}{isMe && ' (tú)'}</p>
                <p className="row-detail">{user.email}</p>
              </div>
              <span className={`state ${user.isActive ? 'state-on' : 'state-off'}`}>
                {user.isActive ? 'Activa' : 'Desactivada'}
              </span>
              <select aria-label={`Rol de ${user.userName}`} value={user.role?.id ?? ''} disabled={isMe || busy}
                onChange={(e) => changeRole(user, Number(e.target.value))}>
                {data.roles.map((role) => <option key={role.id} value={role.id}>{roleName(role.name)}</option>)}
              </select>
              <div className="row-actions">
                <button type="button" className="icon-btn" title="Cambiar contraseña"
                  aria-label={`Cambiar la contraseña de ${user.userName}`} onClick={() => setPasswordFor(user)}>
                  <KeyRound size={18} />
                </button>
                <button type="button" className="btn btn-quiet" disabled={isMe || busy} onClick={() => changeActive(user)}
                  aria-label={`${user.isActive ? 'Desactivar' : 'Activar'} a ${user.userName}`}>
                  {user.isActive ? 'Desactivar' : 'Activar'}
                </button>
              </div>
            </li>
          )
        })}
      </ul>

      {passwordFor && <PasswordDialog user={passwordFor} onClose={() => setPasswordFor(null)} />}
    </div>
  )
}

function PasswordDialog({ user, onClose }) {
  const { toast } = useFeedback()
  const [password, setPassword] = useState('')
  const [problem, setProblem] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    const found = passwordProblem(password)
    setProblem(found)
    if (found) return
    setSending(true)
    try {
      await setUserPassword(user.id, password)
      toast(`Contraseña de ${user.userName} cambiada`)
      onClose()
    } catch (failure) {
      setError(getErrorMessage(failure))
      setSending(false)
    }
  }

  return (
    <Dialog title={`Cambiar la contraseña de ${user.userName}`} onClose={onClose}>
      <form onSubmit={submit}>
        <Notice error={error} />
        <Field label="Contraseña nueva" type="password" autoComplete="new-password" required
          hint="Al menos 8 caracteres. Se cerrarán sus sesiones abiertas."
          error={problem} value={password} onChange={(e) => setPassword(e.target.value)} />
        <div className="dialog-actions">
          <button type="button" className="btn btn-quiet" onClick={onClose}>Cancelar</button>
          <button type="submit" className="btn btn-primary" disabled={sending}>
            {sending ? 'Guardando…' : 'Cambiar contraseña'}
          </button>
        </div>
      </form>
    </Dialog>
  )
}
