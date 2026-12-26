import { useEffect, useRef, useState } from 'react'
import { HISTORY } from '../content/history'
import HondurasMap from './HondurasMap'
import Timeline from './Timeline'

export default function HondurasHistory() {
  const [activeId, setActiveId] = useState(HISTORY[0].id)
  const list = useRef(null)

  // El mapa sigue la lectura: resalta el lugar del hecho que cruza el centro de la pantalla.
  useEffect(() => {
    const observer = new IntersectionObserver((entries) => {
      const entry = entries.find((item) => item.isIntersecting)
      if (entry) setActiveId(entry.target.dataset.event)
    }, { rootMargin: '-40% 0px -55% 0px' })
    list.current.querySelectorAll('[data-event]').forEach((item) => observer.observe(item))
    return () => observer.disconnect()
  }, [])

  const select = (id) => {
    setActiveId(id)
    document.getElementById(`historia-${id}`).scrollIntoView({ block: 'center' })
  }

  return (
    <section id="historia" className="history-section" aria-labelledby="historia-titulo">
      <div className="history-inner">
        <div className="history-map">
          <h2 id="historia-titulo">Historia de Honduras</h2>
          <p>Diez momentos y los lugares donde ocurrieron. Toca un punto del mapa para ir a su historia.</p>
          <HondurasMap events={HISTORY} activeId={activeId} onSelect={select} />
        </div>
        <div ref={list}><Timeline items={HISTORY} activeId={activeId} /></div>
      </div>
    </section>
  )
}
