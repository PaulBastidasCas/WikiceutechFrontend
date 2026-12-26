import { Link } from 'react-router-dom'
import { getErrorMessage } from '../lib/errors'
import { excerpt, joinNames, parseAuthors } from '../lib/format'
import Pattern from './Pattern'

export function Cover({ article }) {
  return article.coverImageUrl
    ? <img className="cover" src={article.coverImageUrl} alt="" loading="lazy" />
    : <Pattern className="cover" seed={article.id} />
}

export function ArticleCard({ article }) {
  const authors = parseAuthors(article.authors)
  return (
    <article className="entry">
      <Cover article={article} />
      <div>
        <h3><Link to={`/articulo/${article.id}`}>{article.title}</Link></h3>
        <p>{excerpt(article.content, 130)}</p>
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
