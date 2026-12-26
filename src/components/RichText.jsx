import { paragraphs } from '../lib/format'

const URL_PATTERN = /(https?:\/\/[^\s<>"]+)/
const YOUTUBE = /^https?:\/\/(?:www\.|m\.)?(?:youtube\.com\/watch\?(?:\S*&)?v=|youtu\.be\/)([\w-]{11})\S*$/

/** El punto o el paréntesis que sigue a un enlace pertenece a la frase, no a la dirección. */
function splitUrl(url) {
  const end = url.match(/[.,;:!?)\]»”]+$/)?.[0] ?? ''
  return [url.slice(0, url.length - end.length), end]
}

function withLinks(text) {
  // Al partir por un grupo capturado, las posiciones impares son las direcciones.
  return text.split(URL_PATTERN).map((part, i) => {
    if (i % 2 === 0) return part
    const [url, rest] = splitUrl(part)
    return <span key={i}><a href={url} target="_blank" rel="noopener noreferrer">{url}</a>{rest}</span>
  })
}

/** Texto escrito por los autores: párrafos, enlaces y, si un párrafo es solo un video de YouTube, el video. */
export default function RichText({ text }) {
  return paragraphs(text).map((paragraph, i) => {
    const video = paragraph.trim().match(YOUTUBE)?.[1]
    return video
      ? <iframe key={i} className="video" src={`https://www.youtube-nocookie.com/embed/${video}`}
          title="Video de YouTube" loading="lazy" allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin" />
      : <p key={i}>{withLinks(paragraph)}</p>
  })
}
