import { Empty } from '../components/Status'

/** Última red: un error al dibujar, o una pantalla que ya no existe porque se publicó otra versión. */
export default function Crash() {
  return (
    <Empty title="No pudimos mostrar esta página">
      <p>Vuelve a cargarla. Si acabamos de publicar una versión nueva, con eso basta.</p>
      <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
        Cargar otra vez
      </button>
    </Empty>
  )
}
