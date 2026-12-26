import { Link } from 'react-router-dom'
import { Empty } from '../components/Status'
import { useTitle } from '../lib/hooks'

export default function NotFound() {
  useTitle('Página no encontrada')
  return (
    <Empty title="Esta página no existe">
      <p>Puede que el enlace esté mal escrito o que la página haya cambiado de lugar.</p>
      <Link to="/" className="btn btn-primary">Ir al inicio</Link>
    </Empty>
  )
}
