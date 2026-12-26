import { Camera } from 'lucide-react'
import { useState } from 'react'
import Avatar from '../components/Avatar'
import Field from '../components/Field'
import { useAuth } from '../context/auth'
import { useFeedback } from '../context/feedback'
import { recoverPassword, updateProfile } from '../lib/accounts'
import { getErrorMessage } from '../lib/errors'
import { formatDate } from '../lib/format'
import { useTitle } from '../lib/hooks'
import { roleName } from '../lib/roles'
import { IMAGE_ACCEPT, imageProblem } from '../lib/validation'

export default function Profile() {
  useTitle('Mi perfil')
  const { user, setUser } = useAuth()
  const { toast } = useFeedback()
  const [name, setName] = useState(user.userName)
  const [busy, setBusy] = useState('')

  const run = async (action, task) => {
    setBusy(action)
    try {
      await task()
    } catch (error) {
      toast(getErrorMessage(error), 'error')
    } finally {
      setBusy('')
    }
  }

  const changePicture = (event) => {
    const picture = event.target.files[0]
    event.target.value = ''
    if (!picture) return
    const problem = imageProblem(picture)
    if (problem) {
      toast(problem, 'error')
      return
    }
    run('picture', async () => {
      setUser(await updateProfile({ picture }))
      toast('Foto cambiada')
    })
  }

  const saveName = (event) => {
    event.preventDefault()
    run('name', async () => {
      const updated = await updateProfile({ username: name.trim() })
      setUser(updated)
      setName(updated.userName)
      toast('Nombre cambiado')
    })
  }

  const sendLink = () => run('password', async () => {
    await recoverPassword(user.email)
    toast(`Te enviamos un enlace a ${user.email}`)
  })

  return (
    <div className="page page-narrow">
      <h1 className="page-title">Mi perfil</h1>

      <section className="profile-head">
        <Avatar name={user.userName} url={user.profilePictureUrl} size={96} />
        <div>
          <p className="profile-name">{user.userName}</p>
          <p>{roleName(user.role?.name)}{user.createdAt && `, desde el ${formatDate(user.createdAt)}`}</p>
          <input id="foto" type="file" className="visually-hidden" accept={IMAGE_ACCEPT}
            onChange={changePicture} disabled={busy === 'picture'} />
          <label htmlFor="foto" className="btn btn-quiet">
            <Camera size={18} aria-hidden="true" /> {busy === 'picture' ? 'Subiendo…' : 'Cambiar foto'}
          </label>
        </div>
      </section>

      <form className="panel" onSubmit={saveName}>
        <h2>Nombre de usuario</h2>
        <Field label="Nombre" hint="Es el que aparece en tus artículos." maxLength={50} required
          autoComplete="username" value={name} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn btn-primary"
          disabled={busy === 'name' || !name.trim() || name.trim() === user.userName}>
          {busy === 'name' ? 'Guardando…' : 'Guardar nombre'}
        </button>
      </form>

      <section className="panel">
        <h2>Contraseña</h2>
        <p>Te enviaremos un enlace a {user.email} para crear una nueva. Al cambiarla se cierran todas tus sesiones.</p>
        <button type="button" className="btn btn-quiet" onClick={sendLink} disabled={busy === 'password'}>
          {busy === 'password' ? 'Enviando…' : 'Enviar enlace'}
        </button>
      </section>
    </div>
  )
}
