const dateFormat = new Intl.DateTimeFormat('es', { dateStyle: 'long' })
const dateTimeFormat = new Intl.DateTimeFormat('es', { dateStyle: 'long', timeStyle: 'short' })
const listFormat = new Intl.ListFormat('es', { type: 'conjunction' })

/** La API envía las fechas en hora universal, pero sin indicarlo. */
function toDate(value) {
  if (!value) return null
  const date = new Date(/(Z|[+-]\d\d:\d\d)$/.test(value) ? value : `${value}Z`)
  return Number.isNaN(date.getTime()) ? null : date
}

const format = (formatter) => (value) => {
  const date = toDate(value)
  return date ? formatter.format(date) : ''
}

export const formatDate = format(dateFormat)
export const formatDateTime = format(dateTimeFormat)
export const joinNames = (names) => listFormat.format(names)

/** El listado trae los autores como texto JSON. */
export function parseAuthors(value) {
  try {
    const authors = typeof value === 'string' ? JSON.parse(value) : value
    return (authors ?? []).map((author) => author.username ?? author.userName).filter(Boolean)
  } catch {
    return []
  }
}

export function excerpt(text, max = 160) {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', max) || max)}…`
}

/** Cada línea en blanco separa un párrafo. */
export const paragraphs = (text) =>
  (text ?? '').split(/\n\s*\n/).map((paragraph) => paragraph.trim()).filter(Boolean)

export const slug = (text) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'articulo'
