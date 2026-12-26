import { useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import Field from '../components/Field'
import Notice from '../components/Notice'
import { useAuth } from '../context/auth'
import { getErrorMessage } from '../lib/errors'
import { useTitle } from '../lib/hooks'

export default function Login() {
  useTitle('Iniciar sesión')
  const { user, login } = useAuth()
  const { state } = useLocation()
  const [email, setEmail] = useState(state?.email ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  if (user) return <Navigate to={state?.from ?? '/'} replace />

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSending(true)
    try {
      await login(email, password)
    } catch (failure) {
      setError(getErrorMessage(failure))
      setSending(false)
    }
  }

  return (
    <>
      <h1>Iniciar sesión</h1>
      <Notice error={error} success={state?.message} />
      {/verificada/i.test(error) && (
        <Link to="/auth/verificar" state={{ email }} className="btn btn-quiet btn-wide">Escribir el código</Link>
      )}
      <form onSubmit={submit}>
        <Field label="Correo electrónico" type="email" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Contraseña" type="password" autoComplete="current-password" required
          value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="submit" className="btn btn-primary btn-wide" disabled={sending}>
          {sending ? 'Entrando…' : 'Iniciar sesión'}
        </button>
      </form>
      <p><Link to="/auth/recuperar" state={{ email }}>Olvidé mi contraseña</Link></p>
      <p>¿No tienes cuenta? <Link to="/auth/registro">Crear una cuenta</Link></p>
    </>
  )
}
