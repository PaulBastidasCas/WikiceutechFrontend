import { Link } from 'react-router-dom'
import { getErrorMessage } from '../lib/errors'
import { excerpt, joinNames, parseAuthors } from '../lib/format'

export function Cover({ article, eager = false }) {
  if (article.coverImageUrl) {
    return <img className="cover" src={article.coverImageUrl} alt="" loading={eager ? 'eager' : 'lazy'} />
  }
  return <span className="cover cover-letter" aria-hidden="true">{article.title.trim()[0]?.toUpperCase()}</span>
}

export function ArticleCard({ article, lead = false }) {
  const authors = parseAuthors(article.authors)
  return (
    <article className={lead ? 'entry entry-lead' : 'entry'}>
      <Cover article={article} eager={lead} />
      <div>
        <h3><Link to={`/articulo/${article.id}`}>{article.title}</Link></h3>
        <p>{excerpt(article.content, lead ? 280 : 130)}</p>
        {authors.length > 0 && <p className="entry-authors">Por {joinNames(authors)}</p>}
      </div>
    </article>
  )
}

export function LoadMore({ hasMore, loadMore, more }) {
  if (!hasMore) return null
  return (
    <div className="load-more">
      {more.error && <p role="alert" className="field-error">{getErrorMessage(more.error)}</p>}
      <button type="button" className="btn btn-quiet" onClick={loadMore} disabled={more.loading}>
        {more.loading ? 'Cargando…' : 'Ver más artículos'}
      </button>
    </div>
  )
}
