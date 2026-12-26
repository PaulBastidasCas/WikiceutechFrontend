import { ImagePlus, Trash2 } from 'lucide-react'
import { useId, useState } from 'react'
import { uploadImage } from '../lib/articles'
import { getErrorMessage } from '../lib/errors'
import { IMAGE_ACCEPT, imageProblem } from '../lib/validation'

/** Si la subida falla, la imagen anterior se queda como estaba. */
export default function ImageField({ label, url, onChange, onBusy }) {
  const id = useId()
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')

  const upload = async (event) => {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    const problem = imageProblem(file)
    setError(problem)
    if (problem) return

    setUploading(true)
    onBusy(1)
    try {
      onChange(await uploadImage(file))
    } catch (failure) {
      setError(getErrorMessage(failure))
    } finally {
      setUploading(false)
      onBusy(-1)
    }
  }

  return (
    <div className="field">
      <span className="field-label">{label}</span>
      <div className="image-field">
        {url && <img src={url} alt="" />}
        <div className="image-field-actions">
          <input id={id} type="file" className="visually-hidden" accept={IMAGE_ACCEPT}
            onChange={upload} disabled={uploading} />
          <label htmlFor={id} className="btn btn-quiet">
            <ImagePlus size={18} aria-hidden="true" />
            {uploading ? 'Subiendo…' : url ? 'Cambiar imagen' : 'Elegir imagen'}
          </label>
          {url && !uploading && (
            <button type="button" className="btn btn-quiet" onClick={() => onChange('')}>
              <Trash2 size={18} aria-hidden="true" /> Quitar
            </button>
          )}
        </div>
      </div>
      <p className={error ? 'field-error' : 'field-hint'} role={error ? 'alert' : undefined}>
        {error || 'JPG, PNG, GIF o WebP, hasta 5 MB.'}
      </p>
    </div>
  )
}
