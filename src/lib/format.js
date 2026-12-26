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

/** Hay cuentas antiguas cuyo nombre son caracteres que no se ven. */
export const isReadable = (name) => /[\p{L}\p{N}]/u.test((name ?? '').replace(/[\u115F\u1160\u3164\uFFA0]/g, ''))

/** El listado trae los autores como texto JSON. */
export function parseAuthors(value) {
  try {
    const authors = typeof value === 'string' ? JSON.parse(value) : value
    return (authors ?? []).map((author) => author.username ?? author.userName).filter(isReadable)
  } catch {
    return []
  }
}

export function excerpt(text, max = 160) {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  return `${clean.slice(0, clean.lastIndexOf(' ', max) || max)}…`
}

/**
 * El texto copiado de un PDF trae un salto al final de cada renglón. Se reconoce porque alguna línea
 * sigue con minúscula; una lista de palabras cortas se deja igual. Ahí se unen los renglones, y una línea corta marca el fin del párrafo.
 */
function joinWrappedLines(block) {
  const lines = block.split('\n').map((line) => line.trim()).filter(Boolean)
  const width = Math.max(...lines.map((line) => line.length))
  const wrapped = width >= 50 && lines.some((line, i) => i > 0 && /^\p{Ll}/u.test(line))
  if (!wrapped) return [block.trim()]

  return lines.reduce((result, line, i) => {
    // Una dirección partida en dos renglones se une sin espacio, para que el enlace funcione.
    if (i > 0 && /https?:\/\/\S*\/$|https?:\/\/$/.test(lines[i - 1]) && /^\S+$/.test(line)) {
      result[result.length - 1] += line
      return result
    }
    const continues = i > 0 && !/^([-•*]|\d+[.)])\s/.test(line)
      && (/^\p{Ll}/u.test(line) || lines[i - 1].length >= width * 0.75)
    if (continues) result[result.length - 1] += ` ${line}`
    else result.push(line)
    return result
  }, [])
}

/** Cada línea en blanco separa un párrafo. */
export const paragraphs = (text) =>
  (text ?? '').replace(/\r\n?/g, '\n').split(/\n\s*\n/).filter((block) => block.trim()).flatMap(joinWrappedLines)

export const slug = (text) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 80) || 'articulo'
