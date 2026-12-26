import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import Field from '../components/Field'
import Notice from '../components/Notice'
import { resendVerification, verify } from '../lib/accounts'
import { getErrorMessage } from '../lib/errors'
import { useTitle } from '../lib/hooks'

export default function Verify() {
  useTitle('Verificar la cuenta')
  const navigate = useNavigate()
  const { state } = useLocation()
  const [email, setEmail] = useState(state?.email ?? '')
  const [code, setCode] = useState('')
  const [notice, setNotice] = useState({ success: state?.message })
  const [sending, setSending] = useState(false)

  const run = async (action) => {
    setNotice({})
    setSending(true)
    try {
      await action()
    } catch (failure) {
      setNotice({ error: getErrorMessage(failure) })
    } finally {
      setSending(false)
    }
  }

  const submit = (event) => {
    event.preventDefault()
    run(async () => {
      await verify(email, code)
      navigate('/auth', { replace: true, state: { email, message: 'Cuenta verificada. Ya puedes iniciar sesión.' } })
    })
  }

  const resend = () => run(async () => {
    await resendVerification(email)
    setNotice({ success: 'Te enviamos un código nuevo. El anterior ya no sirve.' })
  })

  return (
    <>
      <h1>Verificar la cuenta</h1>
      <Notice {...notice} />
      <form onSubmit={submit}>
        <Field label="Correo electrónico" type="email" autoComplete="email" required
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <Field label="Código de 6 dígitos" inputMode="numeric" autoComplete="one-time-code"
          pattern="[0-9]{6}" title="Los 6 números que llegaron a tu correo" maxLength={6} required
          value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))} />
        <button type="submit" className="btn btn-primary btn-wide" disabled={sending}>
          {sending ? 'Un momento…' : 'Verificar'}
        </button>
      </form>
      <button type="button" className="btn btn-quiet btn-wide" onClick={resend} disabled={sending || !email}>
        Enviar otro código
      </button>
      <p><Link to="/auth" state={{ email }}>Volver a iniciar sesión</Link></p>
    </>
  )
}
