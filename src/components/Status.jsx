import { useEffect, useState } from 'react'
import { getErrorMessage } from '../lib/errors'

export function Loading({ text = 'Cargando' }) {
  const [slow, setSlow] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setSlow(true), 6000)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="status" role="status">
      <span className="spinner" aria-hidden="true" />
      <p>{slow ? 'El servidor estaba en pausa y está arrancando. Puede tardar hasta un minuto.' : `${text}…`}</p>
    </div>
  )
}

export function Failure({ error, onRetry }) {
  return (
    <div className="status" role="alert">
      <p>{getErrorMessage(error)}</p>
      {onRetry && <button type="button" className="btn btn-quiet" onClick={onRetry}>Reintentar</button>}
    </div>
  )
}

export function Empty({ title, children }) {
  return (
    <div className="status">
      <h2>{title}</h2>
      {children}
    </div>
  )
}
