import { useCallback, useState } from 'react'
import { useFeedback } from '../context/feedback'
import { listRevisions, restoreRevision } from '../lib/articles'
import { getErrorMessage } from '../lib/errors'
import { formatDateTime } from '../lib/format'
import { useLoad } from '../lib/hooks'
import { Failure, Loading } from './Status'

/** Versiones anteriores del artículo. Restaurar también guarda la actual, así que se puede deshacer. */
export default function History({ articleId, dirty, onRestore }) {
  const { toast, confirm } = useFeedback()
  const load = useCallback(() => listRevisions(articleId), [articleId])
  const { data, error, loading, retry } = useLoad(load)
  const [busy, setBusy] = useState(false)

  const restore = async (revision) => {
    const accepted = await confirm({
      title: '¿Volver a esta versión?',
      text: `${dirty ? 'Perderás los cambios que no has guardado. ' : ''}La versión actual quedará en el historial.`,
      accept: 'Restaurar',
    })
    if (!accepted) return
    setBusy(true)
    try {
      onRestore(await restoreRevision(articleId, revision.id))
      toast('Versión restaurada')
      retry()
    } catch (failure) {
      toast(getErrorMessage(failure), 'error')
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loading text="Cargando el historial" />
  if (error) return <Failure error={error} onRetry={retry} />
  if (data.length === 0) return <p>Cada vez que guardes, la versión anterior aparecerá aquí.</p>

  return (
    <ul className="rows">
      {data.map((revision) => (
        <li key={revision.id} className="row">
          <div className="row-main">
            <p className="row-title">{revision.title}</p>
            <p className="row-detail">Hasta el {formatDateTime(revision.createdAt)}, cuando {revision.replacedBy} guardó cambios</p>
          </div>
          <button type="button" className="btn btn-quiet" disabled={busy} onClick={() => restore(revision)}>Restaurar</button>
        </li>
      ))}
    </ul>
  )
}
