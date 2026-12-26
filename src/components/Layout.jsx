import { LogOut, Menu, Moon, Sun, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { canWrite, isAdmin, useAuth } from '../context/auth'
import { isReadable } from '../lib/format'
import { useTheme } from '../lib/theme'
import Avatar from './Avatar'
import Logo from './Logo'
import SearchBox from './SearchBox'

export default function Layout() {
  const { user, status, logout } = useAuth()
  const { theme, toggle } = useTheme()
  const location = useLocation()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [menuPath, setMenuPath] = useState(null)
  const main = useRef(null)
  const firstRender = useRef(true)

  // El menú pertenece a la página donde se abrió: al navegar se cierra solo.
  const menuOpen = menuPath === location.key

  // En una página de una sola carga, el lector de pantalla no se entera del cambio si no se mueve el foco.
  useEffect(() => {
    if (firstRender.current) firstRender.current = false
    else main.current.focus({ preventScroll: true })
  }, [location.pathname])

  const closeSession = () => {
    logout()
    navigate('/')
  }

  return (
    <div className="site">
      <a href="#contenido" className="skip-link">Saltar al contenido</a>

      <header className="topbar">
        <div className="topbar-inner">
          <Logo />
          {location.pathname !== '/' && <SearchBox key={params.get('q')} />}

          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label={menuOpen ? 'Cerrar menú' : 'Abrir menú'}
            aria-expanded={menuOpen}
            aria-controls="menu"
            onClick={() => setMenuPath(menuOpen ? null : location.key)}
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>

          <nav id="menu" className={`menu ${menuOpen ? 'menu-open' : ''}`} aria-label="Principal">
            <NavLink to="/buscar">Artículos</NavLink>
            {!canWrite(user) && <Link to="/#historia">Historia</Link>}
            {!canWrite(user) && <Link to="/#universidad">Universidad</Link>}
            {canWrite(user) && <NavLink to="/articulos">{isAdmin(user) ? 'Administrar' : 'Mis artículos'}</NavLink>}
            {isAdmin(user) && <NavLink to="/usuarios">Usuarios</NavLink>}
            {user && (
              <NavLink to="/perfil" className="menu-user">
                <Avatar name={user.userName} url={user.profilePictureUrl} size={28} />
                <span className="menu-name">{isReadable(user.userName) ? user.userName : 'Mi perfil'}</span>
              </NavLink>
            )}
            {user && (
              <button type="button" className="menu-action" onClick={closeSession}>
                <LogOut size={18} aria-hidden="true" /> <span>Cerrar sesión</span>
              </button>
            )}
            {!user && status !== 'loading' && (
              <Link to="/auth" state={{ from: location.pathname + location.search }} className="btn btn-primary">
                Iniciar sesión
              </Link>
            )}
            <button type="button" className="menu-action" onClick={toggle}>
              {theme === 'dark' ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              <span className="menu-label">{theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}</span>
            </button>
          </nav>
        </div>
      </header>

      <main id="contenido" ref={main} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className="footer">
        <Logo />
        <p>Una enciclopedia escrita por estudiantes de Ceutec, Honduras.</p>
      </footer>
      <ScrollRestoration />
    </div>
  )
}
