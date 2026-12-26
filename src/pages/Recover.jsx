import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Field from '../components/Field'
import Notice from '../components/Notice'
import { recoverPassword } from '../lib/accounts'
import { getErrorMessage } from '../lib/errors'
import { useTitle } from '../lib/hooks'

export default function Recover() {
  useTitle('Recuperar la contraseña')
  const { state } = useLocation()
  const [email, setEmail] = useState(state?.email ?? '')
  const [notice, setNotice] = useState({})
  const [sending, setSending] = useState(false)

  const submit = async (event) => {
    event.preventDefault()
    setNotice({})
    setSending(true)
    try {
      await recoverPassword(email)
      setNotice({ success: 'Si hay una cuenta con ese correo, recibirás un enlace en unos minutos.' })
    } catch (failure) {
      setNotice({ error: getErrorMessage(failure) })
    } finally {
      setSending(false)
    }
  }

  return (
    <>
      <h1>Recuperar la contraseña</h1>
      <p>Te enviaremos un enlace para crear una nueva.</p>
      <Notice {...notice} />
      <form onSubmit={submit}>
        <Field label="Correo electrónico" type="email" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <button type="submit" className="btn btn-primary btn-wide" disabled={sending}>
          {sending ? 'Enviando…' : 'Enviar enlace'}
        </button>
      </form>
      <p><Link to="/auth" state={{ email }}>Volver a iniciar sesión</Link></p>
    </>
  )
}
