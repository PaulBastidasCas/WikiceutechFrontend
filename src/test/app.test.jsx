import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router-dom'
import { beforeEach, expect, it } from 'vitest'
import AuthProvider from '../context/AuthProvider'
import FeedbackProvider from '../context/FeedbackProvider'
import api from '../lib/api'
import { getToken, saveToken } from '../lib/session'
import { routes } from '../router'

// La API se reemplaza en el adaptador de axios: los interceptores reales sí se ejecutan.
let answers
const calls = []

function open(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<FeedbackProvider><AuthProvider><RouterProvider router={router} /></AuthProvider></FeedbackProvider>)
  return router
}

const editor = { id: 1, userName: 'María', email: 'm@x.hn', role: { id: 3, name: 'EDITOR' }, isActive: true }
const article = {
  id: 7, title: 'Copán', content: 'Texto', coverImageUrl: 'https://res.cloudinary.com/x/vieja.jpg',
  isActive: true, sections: [], authors: [{ id: 1, userName: 'María' }],
}

beforeEach(() => {
  calls.length = 0
  answers = {
    'GET /articles': [200, [], { 'x-total-count': '0' }],
    'GET /users/me': [200, editor],
    'GET /articles/7': [200, article],
  }
  api.defaults.adapter = async (config) => {
    const key = `${config.method.toUpperCase()} ${config.url}`
    calls.push({ key, data: config.data, params: config.params })
    const [status, data, headers = {}] = answers[key] ?? [404, { error: 'No existe' }]
    const response = { status, data, headers, config }
    if (status < 400) return response
    throw Object.assign(new Error(key), { response, config })
  }
})

it('busca en la API y muestra los resultados', async () => {
  answers['GET /articles'] = [200, [{ id: 7, title: 'Copán', content: 'Texto', authors: '[]' }], { 'x-total-count': '1' }]
  const router = open('/buscar?q=copan')
  expect(await screen.findByRole('link', { name: 'Copán' })).toBeInTheDocument()
  expect(screen.getByText('1 artículo')).toBeInTheDocument()
  expect(calls[0].params.q).toBe('copan')
  expect(router.state.location.search).toBe('?q=copan')
})

it('«Ver más» avanza de página aunque la API repita artículos', async () => {
  const page = (n) => Array.from({ length: 12 }, (_, i) => ({ id: n * 10 + i, title: `T${n * 10 + i}`, content: 'x', authors: '[]' }))
  const pages = [page(0), page(1), page(2)]
  Object.defineProperty(answers, 'GET /articles', {
    get: () => [200, pages[calls.at(-1).params.page], { 'x-total-count': '36' }],
  })
  open('/buscar')
  const more = await screen.findByRole('button', { name: 'Ver más artículos' })
  fireEvent.click(more)
  expect(await screen.findByRole('link', { name: 'T21' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: 'Ver más artículos' }))
  expect(await screen.findByRole('link', { name: 'T31' })).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Ver más artículos' })).toBeNull()
})

it('la portada muestra los artículos y la historia, sin firmas vacías', async () => {
  answers['GET /articles'] = [200, [{ id: 7, title: 'Copán', content: 'Texto', authors: '[{"id":4,"username":"\u3164"}]' }], { 'x-total-count': '1' }]
  open('/')
  expect(await screen.findByRole('link', { name: 'Copán' })).toBeInTheDocument()
  expect(screen.queryByText(/^Por/)).toBeNull()
  expect(screen.getByRole('heading', { name: 'Historia de Honduras' })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /^Tegucigalpa:/ }))
  expect(screen.getByRole('button', { name: /^Tegucigalpa:/ })).toHaveClass('pin-active')
})

it('al iniciar sesión vuelve a la página que se quería abrir', async () => {
  answers['POST /auth/login'] = [200, { token: 'abc' }]
  const router = open('/perfil')
  fireEvent.change(await screen.findByLabelText('Correo electrónico'), { target: { value: 'm@x.hn' } })
  fireEvent.change(screen.getByLabelText('Contraseña'), { target: { value: 'Clave12345' } })
  fireEvent.click(screen.getByRole('button', { name: 'Iniciar sesión' }))
  expect(await screen.findByRole('heading', { name: 'Mi perfil' })).toBeInTheDocument()
  expect(router.state.location.pathname).toBe('/perfil')
})

it('una sesión vencida se cierra y lo avisa', async () => {
  saveToken('vencido')
  answers['GET /users/me'] = [401, { error: 'Token inválido' }]
  open('/')
  expect(await screen.findByText(/Tu sesión terminó/)).toBeInTheDocument()
  expect(getToken()).toBeFalsy()
  expect(screen.getByRole('link', { name: 'Iniciar sesión' })).toBeInTheDocument()
})

it('un editor no puede abrir la administración de usuarios', async () => {
  saveToken('abc')
  open('/usuarios')
  expect(await screen.findByText('Esta página no es para tu cuenta')).toBeInTheDocument()
  expect(calls.some((call) => call.key === 'GET /users/all')).toBe(false)
})

it('si la subida falla, el artículo conserva su portada', async () => {
  saveToken('abc')
  answers['POST /images/upload'] = [502, { error: 'No se pudo subir la imagen' }]
  answers['PUT /articles/7'] = [200, article]
  open('/articulos/7')
  const title = await screen.findByLabelText('Título')
  const file = new File(['x'], 'foto.png', { type: 'image/png' })
  fireEvent.change(document.querySelector('input[type=file]'), { target: { files: [file] } })
  expect(await screen.findByText('No se pudo subir la imagen')).toBeInTheDocument()

  fireEvent.change(title, { target: { value: 'Copán nuevo' } })
  fireEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))
  await waitFor(() => expect(calls.some((call) => call.key === 'PUT /articles/7')).toBe(true))
  const sent = JSON.parse(calls.find((call) => call.key === 'PUT /articles/7').data)
  expect(sent).toMatchObject({ title: 'Copán nuevo', coverImageUrl: article.coverImageUrl })
})

it('convierte las direcciones en enlaces y los videos en reproductores', async () => {
  answers['GET /articles/7'] = [200, { ...article, content: 'Fuente (https://ine.gob.hn/ods/).\n\nhttps://www.youtube.com/watch?v=g49RhSMLPEo ' }]
  open('/articulo/7')
  const link = await screen.findByRole('link', { name: 'https://ine.gob.hn/ods/' })
  expect(link).toHaveAttribute('href', 'https://ine.gob.hn/ods/')
  expect(screen.getByTitle('Video de YouTube')).toHaveAttribute('src', 'https://www.youtube-nocookie.com/embed/g49RhSMLPEo')
})

it('avisa antes de salir con cambios sin guardar', async () => {
  saveToken('abc')
  const router = open('/articulos/7')
  fireEvent.change(await screen.findByLabelText('Título'), { target: { value: 'Otro' } })
  fireEvent.click(screen.getByRole('link', { name: 'Ver artículo' }))
  const dialog = await screen.findByRole('dialog')
  fireEvent.click(within(dialog).getByRole('button', { name: 'Seguir editando' }))
  expect(router.state.location.pathname).toBe('/articulos/7')
  expect(screen.getByLabelText('Título')).toHaveValue('Otro')
})

it('no deja editar un artículo ajeno', async () => {
  saveToken('abc')
  answers['GET /articles/7'] = [200, { ...article, authors: [{ id: 2, userName: 'Carlos' }] }]
  open('/articulos/7')
  expect(await screen.findByText('Solo sus autores pueden editar este artículo')).toBeInTheDocument()
})
