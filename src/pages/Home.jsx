import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ArticleCard, LoadMore } from '../components/ArticleList'
import HondurasHistory from '../components/HondurasHistory'
import SearchBox from '../components/SearchBox'
import Stars from '../components/Stars'
import { Empty, Failure, Loading } from '../components/Status'
import University from '../components/University'
import { useArticles, useTitle } from '../lib/hooks'

// Filas de tres: así siempre se completan.
const PAGE_SIZE = 6

export default function Home() {
  useTitle('')
  const list = useArticles('', PAGE_SIZE)
  const { hash, key } = useLocation()

  // Los enlaces a #historia y #universidad esperan a los artículos, que cambian el alto de la página.
  useEffect(() => {
    if (!list.loading && hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [list.loading, hash, key])

  return (
    <>
      <section className="hero">
        <div className="hero-inner">
          <Stars className="hero-stars" />
          <h1>Honduras y el mundo, contados por estudiantes</h1>
          <SearchBox large />
        </div>
      </section>

      <section className="page latest" aria-labelledby="recientes">
        <div className="page-bar">
          <h2 id="recientes">Artículos recientes</h2>
          {list.total > PAGE_SIZE && <Link to="/buscar">Ver los {list.total}</Link>}
        </div>
        {list.loading && <Loading text="Cargando artículos" />}
        {list.error && <Failure error={list.error} onRetry={list.retry} />}
        {!list.loading && !list.error && list.total === 0 && (
          <Empty title="Todavía no hay artículos">
            <p>Cuando un editor publique el primero, aparecerá aquí.</p>
          </Empty>
        )}
        {list.total > 0 && (
          <>
            <div className="entries">
              {list.articles.map((article) => <ArticleCard key={article.id} article={article} />)}
            </div>
            <LoadMore {...list} />
          </>
        )}
      </section>

      <HondurasHistory />
      <University />
    </>
  )
}
