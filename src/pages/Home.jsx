import { ArticleCard, LoadMore } from '../components/ArticleList'
import SearchBox from '../components/SearchBox'
import Stars from '../components/Stars'
import { Empty, Failure, Loading } from '../components/Status'
import { useArticles, useTitle } from '../lib/hooks'

// Uno destacado y tres filas de tres.
const PAGE_SIZE = 10

export default function Home() {
  useTitle('')
  const list = useArticles('', PAGE_SIZE)
  const [lead, ...rest] = list.articles

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <Stars className="hero-stars" />
          <h1>Honduras y el mundo, contados por estudiantes</h1>
          <SearchBox large />
        </div>
      </section>

      <div className="page">
        {list.loading && <Loading text="Cargando artículos" />}
        {list.error && <Failure error={list.error} onRetry={list.retry} />}
        {!list.loading && !list.error && !lead && (
          <Empty title="Todavía no hay artículos">
            <p>Cuando un editor publique el primero, aparecerá aquí.</p>
          </Empty>
        )}

        {lead && (
          <section aria-labelledby="recientes">
            <h2 id="recientes" className="visually-hidden">Artículos recientes</h2>
            <ArticleCard article={lead} lead />
            {rest.length > 0 && (
              <div className="entries">
                {rest.map((article) => <ArticleCard key={article.id} article={article} />)}
              </div>
            )}
            <LoadMore {...list} />
          </section>
        )}
      </div>
    </>
  )
}
