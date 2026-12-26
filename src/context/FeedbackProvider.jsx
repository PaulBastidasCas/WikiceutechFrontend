import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { useCallback, useMemo, useRef, useState } from 'react'
import Dialog from '../components/Dialog'
import { FeedbackContext } from './feedback'

const ICONS = { success: CircleCheck, error: CircleAlert, info: Info }

export default function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [question, setQuestion] = useState(null)
  const nextId = useRef(0)

  const dismiss = useCallback((id) => setToasts((list) => list.filter((item) => item.id !== id)), [])

  const toast = useCallback((text, kind = 'success') => {
    const id = ++nextId.current
    setToasts((list) => [...list.slice(-2), { id, text, kind }])
    setTimeout(() => dismiss(id), kind === 'error' ? 9000 : 5000)
  }, [dismiss])

  const confirm = useCallback((options) => new Promise((resolve) => {
    setQuestion({ ...options, resolve })
  }), [])

  const answer = (value) => {
    question.resolve(value)
    setQuestion(null)
  }

  const value = useMemo(() => ({ toast, confirm }), [toast, confirm])

  return (
    <FeedbackContext value={value}>
      {children}

      <div className="toasts" role="status">
        {toasts.map(({ id, text, kind }) => {
          const Icon = ICONS[kind]
          return (
            <div key={id} className={`toast toast-${kind}`}>
              <Icon size={20} aria-hidden="true" />
              <p>{text}</p>
              <button type="button" className="icon-btn" aria-label="Cerrar aviso" onClick={() => dismiss(id)}>
                <X size={16} />
              </button>
            </div>
          )
        })}
      </div>

      {question && (
        <Dialog title={question.title} onClose={() => answer(false)}>
          <p>{question.text}</p>
          <div className="dialog-actions">
            <button type="button" className="btn btn-quiet" onClick={() => answer(false)}>
              {question.cancel ?? 'Cancelar'}
            </button>
            <button
              type="button"
              className={`btn ${question.danger ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => answer(true)}
            >
              {question.accept}
            </button>
          </div>
        </Dialog>
      )}
    </FeedbackContext>
  )
}
