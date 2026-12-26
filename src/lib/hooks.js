import { useCallback, useEffect, useState } from 'react'
import { listArticles } from './articles'
import { isCancelled } from './errors'

export function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | HnWiki` : 'HnWiki'
  }, [title])
}

/** Carga datos al montar y cuando cambia `load`, que debe venir de useCallback o ser una función fija. */
export function useLoad(load) {
  const [state, setState] = useState({ load: null, data: null, error: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    load(controller.signal)
      .then((data) => !controller.signal.aborted && setState({ load, data, error: null }))
      .catch((error) => {
        if (!controller.signal.aborted && !isCancelled(error)) setState({ load, data: null, error })
      })
    return () => controller.abort()
  }, [load, attempt])

  const setData = useCallback((change) => setState((state) => ({
    ...state, data: typeof change === 'function' ? change(state.data) : change,
  })), [])
  const retry = () => {
    setState({ load: null, data: null, error: null })
    setAttempt((n) => n + 1)
  }

  // Si `load` acaba de cambiar, lo guardado pertenece a la consulta anterior.
  const current = state.load === load
  return {
    data: current ? state.data : null,
    error: current ? state.error : null,
    loading: !current,
    setData,
    retry,
  }
}

/** Artículos publicados, por páginas que se acumulan. */
export function useArticles(query, size) {
  const load = useCallback((signal) => listArticles({ query, page: 0, size, signal }), [query, size])
  const { data, error, loading, setData, retry } = useLoad(load)
  const [more, setMore] = useState({ loading: false, error: null })

  const loadMore = async () => {
    setMore({ loading: true, error: null })
    try {
      const page = (data.page ?? 0) + 1
      const next = await listArticles({ query, page, size })
      setData((old) => {
        const seen = new Set(old.items.map((item) => item.id))
        return { page, total: next.total, items: [...old.items, ...next.items.filter((item) => !seen.has(item.id))] }
      })
      setMore({ loading: false, error: null })
    } catch (failure) {
      setMore({ loading: false, error: failure })
    }
  }

  return {
    articles: data?.items ?? [], total: data?.total ?? 0, error, loading, retry,
    hasMore: Boolean(data) && ((data.page ?? 0) + 1) * size < data.total, loadMore, more,
  }
}
