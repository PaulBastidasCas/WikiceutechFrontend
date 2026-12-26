import { Download, Link as LinkIcon, Pencil } from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import Avatar from '../components/Avatar'
import RichText from '../components/RichText'
import { Empty, Failure, Loading } from '../components/Status'
import { canEdit, canWrite, useAuth } from '../context/auth'
import { useFeedback } from '../context/feedback'
import { downloadPdf, getArticle } from '../lib/articles'
import { getErrorMessage, isNotFound } from '../lib/errors'
import { formatDate, isReadable } from '../lib/format'
import { useLoad, useTitle } from '../lib/hooks'

const anchor = (section) => `seccion-${section.id}`
const flatten = (sections) => sections.flatMap((s) => [s, ...flatten(s.subSections ?? [])])

export default function Article() {
  const { id } = useParams()
  const load = useCallback((signal) => getArticle(id, signal), [id])
  const { data: article, error, loading, retry } = useLoad(load)
  useTitle(article?.title ?? 'Artículo')

  if (loading) return <Loading text="Abriendo el artículo" />
  if (isNotFound(error)) {
    return (
      <Empty title="Este artículo no está disponible">
        <p>Puede que lo hayan retirado o que el enlace esté incompleto.</p>
        <Link to="/buscar" className="btn btn-primary">Ver todos los artículos</Link>
      </Empty>
    )
  }
  if (error) return <Failure error={error} onRetry={retry} />
  return <ArticleView key={article.id} article={article} />
}

function ArticleView({ article }) {
  const { user } = useAuth()
  const { toast } = useFeedback()
  const [downloading, setDownloading] = useState(false)
  const sections = article.sections ?? []
  const lastEdit = formatDate(article.updateAt)
  const edited = lastEdit !== formatDate(article.createdAt) && lastEdit

  const download = async () => {
    setDownloading(true)
    try {
      await downloadPdf(article)
    } catch (error) {
      toast(getErrorMessage(error), 'error')
    } finally {
      setDownloading(false)
    }
  }

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href.split('#')[0])
      toast('Enlace copiado')
    } catch {
      toast('Tu navegador no permite copiar. Copia la dirección desde la barra.', 'error')
    }
  }

  return (
    <article>
      <header className="article-header">
        <div className="article-header-inner">
        {!article.isActive && (
          <p className="notice notice-info">Este artículo está oculto. Solo lo ven sus autores y los administradores.</p>
        )}
        <h1>{article.title}</h1>
        <div className="byline">
          {article.authors?.filter((author) => isReadable(author.userName)).map((author) => (
            <span key={author.id} className="person">
              <Avatar name={author.userName} url={author.profilePictureUrl} /> {author.userName}
            </span>
          ))}
          {article.createdAt && <span>Publicado el {formatDate(article.createdAt)}</span>}
          {edited && <span>Editado el {edited}</span>}
        </div>
        <div className="article-tools">
          <button type="button" className="btn btn-quiet" onClick={download} disabled={downloading}>
            <Download size={18} aria-hidden="true" /> {downloading ? 'Preparando el PDF…' : 'Descargar PDF'}
          </button>
          <button type="button" className="btn btn-quiet" onClick={copyLink}>
            <LinkIcon size={18} aria-hidden="true" /> Copiar enlace
          </button>
          {canWrite(user) && canEdit(user, article) && (
            <Link to={`/articulos/${article.id}`} className="btn btn-quiet">
              <Pencil size={18} aria-hidden="true" /> Editar
            </Link>
          )}
        </div>
        </div>
      </header>

      <div className={`page article ${sections.length > 0 ? '' : 'article-plain'}`}>

      {sections.length > 0 && <Contents sections={sections} />}

      <div className="article-body">
        {article.coverImageUrl && (
          <img className="article-cover" src={article.coverImageUrl} alt={`Portada de ${article.title}`} />
        )}
        <RichText text={article.content} />
        {sections.map((section) => <Section key={section.id} section={section} level={2} />)}
      </div>
      </div>
    </article>
  )
}

function Section({ section, level }) {
  const Heading = `h${Math.min(level, 6)}`
  return (
    <section aria-labelledby={anchor(section)}>
      <Heading id={anchor(section)}>{section.name}</Heading>
      {section.imageUrl && <img src={section.imageUrl} alt={section.name} loading="lazy" />}
      <RichText text={section.description} />
      {section.subSections?.map((child) => <Section key={child.id} section={child} level={level + 1} />)}
    </section>
  )
}

function Contents({ sections }) {
  const [current, setCurrent] = useState(null)
  const ids = useMemo(() => flatten(sections).map(anchor), [sections])

  useEffect(() => {
    // La sección que se está leyendo es la última cuyo título pasó del tercio superior de la pantalla.
    const update = () => {
      const passed = ids.filter((id) => document.getElementById(id)?.getBoundingClientRect().top < window.innerHeight / 3)
      setCurrent(passed.at(-1) ?? null)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    return () => window.removeEventListener('scroll', update)
  }, [ids])

  const list = (items) => (
    <ol>
      {items.map((section) => (
        <li key={section.id}>
          <a href={`#${anchor(section)}`} aria-current={current === anchor(section) ? 'true' : undefined}>
            {section.name}
          </a>
          {section.subSections?.length > 0 && list(section.subSections)}
        </li>
      ))}
    </ol>
  )

  return (
    <nav className="contents" aria-label="Contenido del artículo">
      <details open={window.matchMedia('(min-width: 901px)').matches}>
        <summary>Contenido</summary>
        {list(sections)}
      </details>
    </nav>
  )
}
