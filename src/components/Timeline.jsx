/** Lista de hechos con su fuente. `activeId` resalta uno. */
export default function Timeline({ items, activeId }) {
  return (
    <ol className="timeline">
      {items.map((item) => (
        <li key={item.id ?? item.date} id={item.id && `historia-${item.id}`} data-event={item.id}
          className={item.id && item.id === activeId ? 'timeline-active' : undefined}>
          <p className="timeline-date">{item.date}</p>
          <div>
            <h3>{item.title}</h3>
            <p>{item.text}</p>
            <a className="timeline-source" href={item.source.url} target="_blank" rel="noopener noreferrer">
              Fuente: {item.source.name}
            </a>
          </div>
        </li>
      ))}
    </ol>
  )
}
