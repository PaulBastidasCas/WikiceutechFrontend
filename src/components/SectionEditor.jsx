import { ArrowDown, ArrowUp, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useId } from 'react'
import { MAX_EDITOR_DEPTH } from '../lib/sections'
import Field from './Field'
import ImageField from './ImageField'

/** Una sección y, dentro, sus subsecciones. `actions` modifica el árbol completo por clave. */
export default function SectionEditor({ node, index, siblings, depth, actions, invalidKey }) {
  const bodyId = useId()
  const label = node.name.trim() || 'Sección sin nombre'
  const invalid = invalidKey === node.key && !node.name.trim()

  return (
    <li className="section-item">
      <div className="section-bar">
        <button type="button" className="section-toggle" aria-expanded={node.open} aria-controls={bodyId}
          onClick={() => actions.update(node.key, { open: !node.open })}>
          <ChevronRight size={18} aria-hidden="true" />
          <span>{label}</span>
        </button>
        <button type="button" className="icon-btn" aria-label={`Subir ${label}`} disabled={index === 0}
          onClick={() => actions.move(node.key, -1)}><ArrowUp size={18} /></button>
        <button type="button" className="icon-btn" aria-label={`Bajar ${label}`} disabled={index === siblings - 1}
          onClick={() => actions.move(node.key, 1)}><ArrowDown size={18} /></button>
        <button type="button" className="icon-btn" aria-label={`Eliminar ${label}`}
          onClick={() => actions.remove(node)}><Trash2 size={18} /></button>
      </div>

      {/* Se oculta, no se quita: así una subida en curso no se pierde al plegar la sección. */}
      <div id={bodyId} className="section-body" hidden={!node.open}>
        <Field label="Nombre" maxLength={100} value={node.name} data-section={node.key}
          error={invalid ? 'Escribe un nombre o elimina la sección.' : ''}
          onChange={(e) => actions.update(node.key, { name: e.target.value })} />
        <Field label="Texto" multiline rows={6} value={node.description}
          onChange={(e) => actions.update(node.key, { description: e.target.value })} />
        <ImageField label="Imagen" url={node.imageUrl} onBusy={actions.busy}
          onChange={(imageUrl) => actions.update(node.key, { imageUrl })} />

        {node.children.length > 0 && (
          <ol className="section-list">
            {node.children.map((child, i) => (
              <SectionEditor key={child.key} node={child} index={i} siblings={node.children.length}
                depth={depth + 1} actions={actions} invalidKey={invalidKey} />
            ))}
          </ol>
        )}
        {depth < MAX_EDITOR_DEPTH && (
          <button type="button" className="btn btn-quiet" onClick={() => actions.add(node.key)}>
            <Plus size={18} aria-hidden="true" /> Agregar subsección
          </button>
        )}
      </div>
    </li>
  )
}
