import { Link, useSearchParams } from 'react-router-dom'
import { ArticleCard, LoadMore } from '../components/ArticleList'
import { Empty, Failure, Loading } from '../components/Status'
import { useArticles, useTitle } from '../lib/hooks'

export default function Search() {
  const [params] = useSearchParams()
  const query = (params.get('q') ?? '').trim()
  // La clave descarta los resultados de la búsqueda anterior.
  return <Results key={query} query={query} />
}

function Results({ query }) {
  useTitle(query ? `Buscar ${query}` : 'Todos los artículos')
  const list = useArticles(query, 12)
  const count = `${list.total} ${list.total === 1 ? 'artículo' : 'artículos'}`

  return (
    <div className="page">
      <h1 className="page-title">{query ? <>Resultados de «{query}»</> : 'Todos los artículos'}</h1>
      {list.loading && <Loading text="Buscando" />}
      {list.error && <Failure error={list.error} onRetry={list.retry} />}
      {!list.loading && !list.error && list.total === 0 && (
        <Empty title="No encontramos nada con esas palabras">
          <p>Prueba con una palabra más corta o más general.</p>
          <Link to="/buscar" className="btn btn-quiet">Ver todos los artículos</Link>
        </Empty>
      )}
      {list.total > 0 && (
        <>
          <p className="page-lead" role="status">{count}</p>
          <div className="entries">
            {list.articles.map((article) => <ArticleCard key={article.id} article={article} />)}
          </div>
          <LoadMore {...list} />
        </>
      )}
    </div>
  )
}
