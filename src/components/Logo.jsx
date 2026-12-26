import { Link } from 'react-router-dom'
import Stars from './Stars'

export default function Logo() {
  return (
    <Link to="/" className="logo" aria-label="HnWiki, ir al inicio">
      <Stars className="logo-stars" />
      <span>HnWiki</span>
    </Link>
  )
}
