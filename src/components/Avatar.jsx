import { isReadable } from '../lib/format'

const initials = (name = '') =>
  name.trim().split(/[\s._-]+/).filter(isReadable).slice(0, 2).map((word) => word[0]).join('').toUpperCase() || '?'

/** Decorativo: el nombre siempre aparece escrito al lado. */
export default function Avatar({ name, url, size = 32 }) {
  const style = { width: size, height: size, fontSize: size * 0.4 }
  return url
    ? <img className="avatar" src={url} alt="" style={style} />
    : <span className="avatar" style={style} aria-hidden="true">{initials(name)}</span>
}
