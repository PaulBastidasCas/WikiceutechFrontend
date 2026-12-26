import { Eye, EyeOff } from 'lucide-react'
import { useId, useState } from 'react'

export default function Field({ label, hint, error, multiline = false, type = 'text', ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const Input = multiline ? 'textarea' : 'input'
  const isPassword = type === 'password'
  const describedBy = error || hint ? `${id}-help` : undefined

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="field-control">
        <Input
          id={id}
          type={multiline ? undefined : isPassword && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="icon-btn"
            aria-label={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            aria-pressed={visible}
            onClick={() => setVisible(!visible)}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {describedBy && <p id={describedBy} className={error ? 'field-error' : 'field-hint'}>{error || hint}</p>}
    </div>
  )
}
