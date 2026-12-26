import { MAP_HEIGHT, MAP_PATH, MAP_WIDTH, toPercent } from '../content/map'

/** El mapa solo acompaña: todo lo que muestra está también escrito en la lista de al lado. */
export default function HondurasMap({ events, activeId, onSelect }) {
  const active = events.find((event) => event.id === activeId)
  return (
    <div className={`map ${active?.place ? '' : 'map-all'}`}>
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true"><path d={MAP_PATH} /></svg>
      {events.filter((event) => event.place).map((event) => (
        <button
          key={event.id}
          type="button"
          className={`pin ${event.id === activeId ? 'pin-active' : ''}`}
          style={toPercent(event.place)}
          aria-label={`${event.place.name}: ${event.title}`}
          onClick={() => onSelect(event.id)}
        >
          <span>{event.place.name}</span>
        </button>
      ))}
    </div>
  )
}
