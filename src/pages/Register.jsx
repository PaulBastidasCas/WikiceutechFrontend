import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Field from '../components/Field'
import Notice from '../components/Notice'
import { register } from '../lib/accounts'
import { getErrorMessage } from '../lib/errors'
import { useTitle } from '../lib/hooks'
import { passwordProblem } from '../lib/validation'

export default function Register() {
  useTitle('Crear una cuenta')
  const navigate = useNavigate()
  const [form, setForm] = useState({ username: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [fields, setFields] = useState({})
  const [sending, setSending] = useState(false)
  const bind = (name) => ({
    value: form[name],
    error: fields[name],
    onChange: (event) => setForm({ ...form, [name]: event.target.value }),
  })

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    const password = passwordProblem(form.password)
    setFields({ password })
    if (password) return

    setSending(true)
    try {
      await register(form)
      navigate('/auth/verificar', {
        state: { email: form.email, message: 'Te enviamos un código. Revisa también la carpeta de spam.' },
      })
    } catch (failure) {
      const details = failure.response?.data?.fields ?? {}
      setFields(details)
      if (Object.keys(details).length === 0) setError(getErrorMessage(failure))
      setSending(false)
    }
  }

  return (
    <>
      <h1>Crear una cuenta</h1>
      <Notice error={error} />
      <form onSubmit={submit}>
        <Field label="Nombre de usuario" hint="Aparecerá en los artículos que escribas."
          autoComplete="username" maxLength={50} required {...bind('username')} />
        <Field label="Correo electrónico" type="email" autoComplete="email" maxLength={100} required {...bind('email')} />
        <Field label="Contraseña" type="password" hint="Al menos 8 caracteres."
          autoComplete="new-password" required {...bind('password')} />
        <button type="submit" className="btn btn-primary btn-wide" disabled={sending}>
          {sending ? 'Creando la cuenta…' : 'Crear cuenta'}
        </button>
      </form>
      <p>¿Ya tienes cuenta? <Link to="/auth">Iniciar sesión</Link></p>
    </>
  )
}
