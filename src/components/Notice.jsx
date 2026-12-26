/** Mensaje dentro de un formulario. Vive siempre en la página para que el lector de pantalla lo anuncie. */
export default function Notice({ error, success }) {
  return (
    <div role={error ? 'alert' : 'status'}>
      {(error || success) && (
        <p className={`notice ${error ? 'notice-error' : 'notice-success'}`}>{error || success}</p>
      )}
    </div>
  )
}
