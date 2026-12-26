import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import Field from '../components/Field'
import Notice from '../components/Notice'
import { resetPassword } from '../lib/accounts'
import { getErrorMessage } from '../lib/errors'
import { useTitle } from '../lib/hooks'
import { passwordProblem } from '../lib/validation'

export default function ResetPassword() {
  useTitle('Nueva contraseña')
  const navigate = useNavigate()
  const token = useSearchParams()[0].get('token')
  const [password, setPassword] = useState('')
  const [repeated, setRepeated] = useState('')
  const [errors, setErrors] = useState({})
  const [sending, setSending] = useState(false)

  if (!token) {
    return (
      <>
        <h1>El enlace está incompleto</h1>
        <p>Ábrelo directamente desde el correo o pide otro.</p>
        <Link to="/auth/recuperar" className="btn btn-primary btn-wide">Pedir otro enlace</Link>
      </>
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    const found = {
      password: passwordProblem(password),
      repeated: password === repeated ? '' : 'Las contraseñas no coinciden.',
    }
    setErrors(found)
    if (found.password || found.repeated) return

    setSending(true)
    try {
      await resetPassword(token, password)
      navigate('/auth', { replace: true, state: { message: 'Contraseña cambiada. Inicia sesión con la nueva.' } })
    } catch (failure) {
      setErrors({ general: getErrorMessage(failure) })
      setSending(false)
    }
  }

  return (
    <>
      <h1>Nueva contraseña</h1>
      <Notice error={errors.general} />
      <form onSubmit={submit}>
        <Field label="Contraseña nueva" type="password" hint="Al menos 8 caracteres." autoComplete="new-password"
          required error={errors.password} value={password} onChange={(e) => setPassword(e.target.value)} />
        <Field label="Repite la contraseña" type="password" autoComplete="new-password"
          required error={errors.repeated} value={repeated} onChange={(e) => setRepeated(e.target.value)} />
        <button type="submit" className="btn btn-primary btn-wide" disabled={sending}>
          {sending ? 'Guardando…' : 'Guardar contraseña'}
        </button>
      </form>
      <p><Link to="/auth/recuperar">Pedir otro enlace</Link></p>
    </>
  )
}
