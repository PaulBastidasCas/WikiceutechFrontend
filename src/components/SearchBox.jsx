import { Search } from 'lucide-react'
import { useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

/** Monta con `key` igual a la búsqueda actual para que el texto siga a la dirección. */
export default function SearchBox({ large = false }) {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [text, setText] = useState(params.get('q') ?? '')

  const submit = (event) => {
    event.preventDefault()
    const query = text.trim()
    if (query) navigate(`/buscar?q=${encodeURIComponent(query)}`)
  }

  return (
    <form role="search" className={`search ${large ? 'search-large' : ''}`} onSubmit={submit}>
      <Search size={large ? 22 : 18} aria-hidden="true" />
      <input
        type="search"
        aria-label="Buscar artículos"
        placeholder="Busca un tema, un lugar o una persona"
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      {large && <button type="submit" className="btn btn-primary">Buscar</button>}
    </form>
  )
}
