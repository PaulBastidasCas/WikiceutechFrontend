import { createBrowserRouter, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import RequireAuth from './components/RequireAuth'
import { Loading } from './components/Status'
import Crash from './pages/Crash'
import Home from './pages/Home'
import NotFound from './pages/NotFound'

// Cada pantalla se descarga cuando hace falta: quien solo lee no carga el editor.
const page = (load) => async () => ({ Component: (await load()).default })

export const routes = [
  {
    errorElement: <Crash />,
    HydrateFallback: Loading,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Home /> },
          { path: 'buscar', lazy: page(() => import('./pages/Search')) },
          { path: 'articulo/:id', lazy: page(() => import('./pages/Article')) },
          {
            element: <RequireAuth />,
            children: [{ path: 'perfil', lazy: page(() => import('./pages/Profile')) }],
          },
          {
            element: <RequireAuth allow="writer" />,
            children: [
              { path: 'articulos', lazy: page(() => import('./pages/Articles')) },
              { path: 'articulos/nuevo', lazy: page(() => import('./pages/ArticleEditor')) },
              { path: 'articulos/:id', lazy: page(() => import('./pages/ArticleEditor')) },
            ],
          },
          {
            element: <RequireAuth allow="admin" />,
            children: [{ path: 'usuarios', lazy: page(() => import('./pages/Users')) }],
          },
          // Direcciones de la versión anterior.
          { path: 'home', element: <Navigate to="/" replace /> },
          { path: 'crear-articulo', element: <Navigate to="/articulos" replace /> },
          { path: '*', element: <NotFound /> },
        ],
      },
      {
        lazy: page(() => import('./pages/AuthLayout')),
        children: [
          { path: 'auth', lazy: page(() => import('./pages/Login')) },
          { path: 'auth/registro', lazy: page(() => import('./pages/Register')) },
          { path: 'auth/verificar', lazy: page(() => import('./pages/Verify')) },
          { path: 'auth/recuperar', lazy: page(() => import('./pages/Recover')) },
          // El correo de recuperación apunta a esta ruta: no cambiarla sin cambiar también la API.
          { path: 'reset-password', lazy: page(() => import('./pages/ResetPassword')) },
        ],
      },
    ],
  },
]

const router = createBrowserRouter(routes)

export default router
