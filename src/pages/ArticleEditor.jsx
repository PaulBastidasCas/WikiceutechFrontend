import { ExternalLink, Plus } from 'lucide-react'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, useBlocker, useNavigate, useParams } from 'react-router-dom'
import Field from '../components/Field'
import History from '../components/History'
import ImageField from '../components/ImageField'
import Notice from '../components/Notice'
import SectionEditor from '../components/SectionEditor'
import { Empty, Failure, Loading } from '../components/Status'
import { canEdit, useAuth } from '../context/auth'
import { useFeedback } from '../context/feedback'
import { createArticle, getArticle, updateArticle } from '../lib/articles'
import { getErrorMessage, isNotFound } from '../lib/errors'
import { useLoad, useTitle } from '../lib/hooks'
import * as tree from '../lib/sections'

const EMPTY = { title: '', content: '', coverImageUrl: '', isActive: true, sections: [] }

const toForm = (article) => ({
  title: article.title ?? '',
  content: article.content ?? '',
  coverImageUrl: article.coverImageUrl ?? '',
  isActive: article.isActive ?? true,
  sections: tree.fromApi(article.sections),
})

const toRequest = (form) => ({
  title: form.title.trim(),
  content: form.content,
  coverImageUrl: form.coverImageUrl || null,
  isActive: form.isActive,
  sections: tree.toApi(form.sections),
})

export default function ArticleEditor() {
  const { id } = useParams()
  return id ? <ExistingArticle key={id} id={id} /> : <Editor key="nuevo" initial={EMPTY} />
}

function ExistingArticle({ id }) {
  const { user } = useAuth()
  const load = useCallback((signal) => getArticle(id, signal), [id])
  const { data, error, loading, retry } = useLoad(load)
  if (loading) return <Loading text="Abriendo el artículo" />
  if (isNotFound(error)) {
    return (
      <Empty title="Este artículo no está disponible">
        <Link to="/articulos" className="btn btn-primary">Ver los artículos</Link>
      </Empty>
    )
  }
  if (error) return <Failure error={error} onRetry={retry} />
  if (!canEdit(user, data)) {
    return (
      <Empty title="Solo sus autores pueden editar este artículo">
        <Link to={`/articulo/${id}`} className="btn btn-primary">Leer el artículo</Link>
      </Empty>
    )
  }
  return <Editor id={id} initial={toForm(data)} />
}

function Editor({ id, initial }) {
  useTitle(id ? `Editar ${initial.title}` : 'Nuevo artículo')
  const navigate = useNavigate()
  const { toast, confirm } = useFeedback()
  const [form, setForm] = useState(initial)
  const [saved, setSaved] = useState(() => JSON.stringify(toRequest(initial)))
  const [uploads, setUploads] = useState(0)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [invalidKey, setInvalidKey] = useState(null)
  const [showHistory, setShowHistory] = useState(false)
  const formRef = useRef(null)
  const leaving = useRef(false)

  const dirty = useMemo(() => JSON.stringify(toRequest(form)) !== saved, [form, saved])

  const set = (change) => setForm((old) => ({ ...old, ...change }))
  const setSections = (change) => setForm((old) => ({ ...old, sections: change(old.sections) }))
  const actions = {
    update: (key, change) => setSections((nodes) => tree.update(nodes, key, change)),
    move: (key, direction) => setSections((nodes) => tree.move(nodes, key, direction)),
    add: (parentKey) => setSections((nodes) => tree.addChild(nodes, parentKey, tree.newSection())),
    busy: (change) => setUploads((count) => count + change),
    remove: async (node) => {
      const empty = !node.name && !node.description && !node.imageUrl && node.children.length === 0
      const accepted = empty || await confirm({
        title: `¿Eliminar «${node.name || 'Sección sin nombre'}»?`,
        text: node.children.length > 0 ? 'También se eliminarán sus subsecciones.' : 'Se borrará su texto y su imagen.',
        accept: 'Eliminar',
        danger: true,
      })
      if (accepted) setSections((nodes) => tree.remove(nodes, node.key))
    },
  }

  // Avisa antes de perder cambios, tanto al navegar dentro de la página como al cerrarla.
  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    dirty && !leaving.current && currentLocation.pathname !== nextLocation.pathname)

  useEffect(() => {
    if (blocker.state !== 'blocked') return
    confirm({
      title: '¿Salir sin guardar?',
      text: 'Perderás los cambios de este artículo.',
      accept: 'Salir sin guardar',
      cancel: 'Seguir editando',
      danger: true,
    }).then((leave) => (leave ? blocker.proceed() : blocker.reset()))
  }, [blocker, confirm])

  useEffect(() => {
    if (!dirty) return
    const warn = (event) => event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [dirty])

  // El campo está en una sección que pudo estar plegada: se enfoca cuando ya se ve.
  useEffect(() => {
    if (invalidKey) formRef.current.querySelector(`[data-section="${invalidKey}"]`)?.focus()
  }, [invalidKey])

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setInvalidKey(null)
    const unnamed = tree.findUnnamed(form.sections)
    if (unnamed) {
      setSections((nodes) => tree.openAll(nodes, unnamed))
      setInvalidKey(unnamed.at(-1))
      return
    }

    const request = toRequest(form)
    setSaving(true)
    try {
      if (id) {
        await updateArticle(id, request)
        setSaved(JSON.stringify(request))
        setShowHistory(false)
        toast('Cambios guardados')
      } else {
        const created = await createArticle(request)
        leaving.current = true
        toast(request.isActive ? 'Artículo publicado' : 'Artículo guardado. Sigue oculto.')
        navigate(`/articulos/${created.id}`, { replace: true })
      }
    } catch (failure) {
      setError(getErrorMessage(failure))
    } finally {
      setSaving(false)
    }
  }

  const restore = (article) => {
    const restored = toForm(article)
    setForm(restored)
    setSaved(JSON.stringify(toRequest(restored)))
  }

  return (
    <div className="page page-narrow">
      <div className="page-bar">
        <h1 className="page-title">{id ? 'Editar artículo' : 'Nuevo artículo'}</h1>
        {id && (
          <Link to={`/articulo/${id}`} className="btn btn-quiet">
            <ExternalLink size={18} aria-hidden="true" /> Ver artículo
          </Link>
        )}
      </div>

      <form ref={formRef} onSubmit={submit}>
        <Field label="Título" required maxLength={200} value={form.title} onChange={(e) => set({ title: e.target.value })} />
        <Field label="Introducción" multiline rows={10} required value={form.content}
          hint="Deja una línea en blanco para separar párrafos." onChange={(e) => set({ content: e.target.value })} />
        <ImageField label="Portada" url={form.coverImageUrl} onBusy={actions.busy}
          onChange={(coverImageUrl) => set({ coverImageUrl })} />

        <h2>Secciones</h2>
        {form.sections.length === 0 && <p className="field-hint">Divide el tema en partes para que se lea mejor. Forman el índice del artículo.</p>}
        <ol className="section-list">
          {form.sections.map((node, i) => (
            <SectionEditor key={node.key} node={node} index={i} siblings={form.sections.length}
              depth={1} actions={actions} invalidKey={invalidKey} />
          ))}
        </ol>
        <button type="button" className="btn btn-quiet"
          onClick={() => setSections((nodes) => [...nodes, tree.newSection()])}>
          <Plus size={18} aria-hidden="true" /> Agregar sección
        </button>

        <div className="save-bar">
          <label className="check">
            <input type="checkbox" checked={form.isActive} onChange={(e) => set({ isActive: e.target.checked })} />
            Visible para todos
          </label>
          <span className="save-state" role="status">{dirty ? 'Hay cambios sin guardar' : id ? 'Todo guardado' : ''}</span>
          <button type="submit" className="btn btn-primary" disabled={saving || uploads > 0 || (Boolean(id) && !dirty)}>
            {uploads > 0 ? 'Subiendo imagen…' : saving ? 'Guardando…' : id ? 'Guardar cambios' : form.isActive ? 'Publicar' : 'Guardar'}
          </button>
        </div>
        <Notice error={error} />
      </form>

      {id && (
        <section className="history">
          <h2>Historial</h2>
          {showHistory
            ? <History articleId={id} dirty={dirty} onRestore={restore} />
            : <button type="button" className="btn btn-quiet" onClick={() => setShowHistory(true)}>Ver versiones anteriores</button>}
        </section>
      )}
    </div>
  )
}
