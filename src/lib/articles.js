import api from './api'
import { slug } from './format'

export async function listArticles({ query, page, size, signal }) {
  const response = await api.get('/articles', { params: { q: query || undefined, page, size }, signal })
  return { items: response.data, total: Number(response.headers['x-total-count'] ?? response.data.length) }
}

/** Los que la persona puede editar: todos para un administrador; para un editor, los suyos. */
export const listManageable = () => api.get('/articles/admin/all').then((r) => r.data)
export const getArticle = (id, signal) => api.get(`/articles/${id}`, { signal }).then((r) => r.data)
export const createArticle = (article) => api.post('/articles', article).then((r) => r.data)
export const updateArticle = (id, article) => api.put(`/articles/${id}`, article).then((r) => r.data)
export const listRevisions = (id) => api.get(`/articles/${id}/revisions`).then((r) => r.data)
export const restoreRevision = (id, revisionId) =>
  api.post(`/articles/${id}/revisions/${revisionId}/restore`).then((r) => r.data)

export function uploadImage(file) {
  const data = new FormData()
  data.append('file', file)
  return api.post('/images/upload', data).then((r) => r.data.url)
}

export async function downloadPdf(article) {
  let blob
  try {
    blob = (await api.get(`/articles/${article.id}/pdf`, { responseType: 'blob' })).data
  } catch (error) {
    // Al pedir un archivo, el error también llega como archivo.
    if (error.response?.data instanceof Blob) {
      error.response.data = await error.response.data.text().then(JSON.parse).catch(() => null)
    }
    throw error
  }
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = `${slug(article.title)}.pdf`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
