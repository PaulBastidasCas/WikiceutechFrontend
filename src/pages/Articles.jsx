import { Plus, Search } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Cover } from '../components/ArticleList'
import { Empty, Failure, Loading } from '../components/Status'
import { isAdmin, useAuth } from '../context/auth'
import { listManageable } from '../lib/articles'
import { formatDate } from '../lib/format'
import { useLoad, useTitle } from '../lib/hooks'

export default function Articles() {
  const { user } = useAuth()
  const title = isAdmin(user) ? 'Administrar artículos' : 'Mis artículos'
  useTitle(title)
  const { data, error, loading, retry } = useLoad(listManageable)
  const [filter, setFilter] = useState('')

  if (loading) return <Loading text="Cargando artículos" />
  if (error) return <Failure error={error} onRetry={retry} />

  const visible = data.filter((article) => article.title.toLowerCase().includes(filter.trim().toLowerCase()))

  return (
    <div className="page">
      <div className="page-bar">
        <h1 className="page-title">{title}</h1>
        <Link to="/articulos/nuevo" className="btn btn-primary"><Plus size={18} aria-hidden="true" /> Nuevo artículo</Link>
      </div>

      {data.length === 0 ? (
        <Empty title="Aún no has escrito ningún artículo">
          <p>Empieza con un título y una introducción. Puedes dejarlo oculto hasta que esté listo.</p>
        </Empty>
      ) : (
        <div className="search">
          <Search size={18} aria-hidden="true" />
          <input type="search" aria-label="Filtrar por título" placeholder="Filtrar por título"
            value={filter} onChange={(e) => setFilter(e.target.value)} />
        </div>
      )}
      {data.length > 0 && visible.length === 0 && <Empty title="Ningún título coincide con ese filtro" />}

      <ul className="rows">
        {visible.map((article) => (
          <li key={article.id} className="row row-article">
            <Cover article={article} />
            <div className="row-main">
              <p className="row-title"><Link to={`/articulos/${article.id}`}>{article.title}</Link></p>
              {article.updateAt && <p className="row-detail">Editado el {formatDate(article.updateAt)}</p>}
            </div>
            <span className={`state ${article.isActive ? 'state-on' : 'state-off'}`}>
              {article.isActive ? 'Publicado' : 'Oculto'}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
