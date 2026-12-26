// Las cinco estrellas de la bandera de Honduras, en su orden: dos, una y dos.
const CENTERS = [[20, 18], [80, 18], [50, 40], [20, 62], [80, 62]]

function star(cx, cy, radius) {
  return Array.from({ length: 10 }, (_, i) => {
    const r = i % 2 ? radius * 0.382 : radius
    const angle = (Math.PI / 5) * i - Math.PI / 2
    return `${(cx + r * Math.cos(angle)).toFixed(2)},${(cy + r * Math.sin(angle)).toFixed(2)}`
  }).join(' ')
}

export default function Stars({ className }) {
  return (
    <svg className={className} viewBox="0 0 100 80" fill="currentColor" aria-hidden="true" focusable="false">
      {CENTERS.map(([x, y]) => <polygon key={`${x}-${y}`} points={star(x, y, 16)} />)}
    </svg>
  )
}
