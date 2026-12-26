import { useId } from 'react'

// Motivos geométricos como los de la cerámica lenca y la piedra de Copán. Cada uno se repite en mosaico.
const MOTIFS = [
  { // Greca escalonada
    size: 96,
    draw: (a, b) => (
      <>
        <path fill={a} d="M0 96V72H12V60H24V48H36V36H48V96Z" />
        <path fill={a} d="M48 0V24H60V36H72V48H84V60H96V0Z" />
        <path fill="none" stroke={b} strokeWidth="6" d="M96 87H63V69H81V78" />
        <path fill="none" stroke={b} strokeWidth="6" d="M0 9H33V27H15V18" />
      </>
    ),
  },
  { // Rombos
    size: 80,
    draw: (a, b) => (
      <>
        <path fill={a} d="M40 0 80 40 40 80 0 40Z" />
        <path fill="none" stroke={b} strokeWidth="5" d="M40 16 64 40 40 64 16 40Z" />
        <path fill={b} d="M40 31 49 40 40 49 31 40Z" />
      </>
    ),
  },
  { // Olas
    size: 80,
    draw: (a, b) => (
      <>
        {[[40, 80, 0], [0, 40, 0], [80, 40, 0], [40, 0, 0]].map(([x, y]) => (
          <g key={`${x}-${y}`} fill="none" strokeWidth="6">
            <circle cx={x} cy={y} r="36" stroke={a} />
            <circle cx={x} cy={y} r="23" stroke={b} />
            <circle cx={x} cy={y} r="10" stroke={a} />
          </g>
        ))}
      </>
    ),
  },
  { // Montañas
    size: 88,
    draw: (a, b) => (
      <>
        <path fill={a} d="M0 44 22 0 44 44ZM44 44 66 0 88 44Z" />
        <path fill={b} d="M22 88 44 44 66 88ZM-22 88 0 44 22 88ZM66 88 88 44 110 88Z" />
        <path fill={a} d="M33 88 44 66 55 88ZM-11 88 0 66 11 88ZM77 88 88 66 99 88Z" />
      </>
    ),
  },
]

// Fondo, motivo y detalle: mar, pinar, maíz y noche.
const PALETTES = [
  ['#0a5a68', '#16788a', '#9fdbe0'],
  ['#1f5a45', '#33775d', '#c3dcb9'],
  ['#eadfc2', '#d9b56c', '#0a5a68'],
  ['#0d2f36', '#14505c', '#45bfd1'],
]

/** Portada para los artículos sin imagen. El mismo número da siempre el mismo dibujo. */
export default function Pattern({ seed = 0, className }) {
  const id = useId()
  const [background, first, second] = PALETTES[seed % PALETTES.length]
  const { size, draw } = MOTIFS[(seed + Math.floor(seed / 4)) % MOTIFS.length]
  return (
    <svg className={className} viewBox="0 0 480 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <pattern id={id} width={size} height={size} patternUnits="userSpaceOnUse">{draw(first, second)}</pattern>
      </defs>
      <rect width="480" height="320" fill={background} />
      <rect width="480" height="320" fill={`url(#${id})`} />
    </svg>
  )
}
