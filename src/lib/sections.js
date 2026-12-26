/**
 * Árbol de secciones del editor. Cada nodo tiene una clave propia, porque la posición cambia al mover
 * o borrar. Todas las funciones devuelven un árbol nuevo: el estado de React nunca se modifica.
 */
export const MAX_EDITOR_DEPTH = 3

let counter = 0
const nextKey = () => `s${++counter}`

export const newSection = () => ({
  key: nextKey(), open: true, name: '', description: '', imageUrl: '', children: [],
})

export const fromApi = (sections) =>
  (sections ?? []).map((section) => ({
    key: nextKey(),
    open: false,
    name: section.name ?? '',
    description: section.description ?? '',
    imageUrl: section.imageUrl ?? '',
    children: fromApi(section.subSections),
  }))

export const toApi = (nodes) =>
  nodes.map(({ name, description, imageUrl, children }) => ({
    name: name.trim(),
    description,
    imageUrl: imageUrl || null,
    subSections: toApi(children),
  }))

export const update = (nodes, key, change) =>
  nodes.map((node) =>
    node.key === key
      ? { ...node, ...change }
      : { ...node, children: update(node.children, key, change) })

export const remove = (nodes, key) =>
  nodes.filter((node) => node.key !== key)
    .map((node) => ({ ...node, children: remove(node.children, key) }))

export const addChild = (nodes, parentKey, child) =>
  nodes.map((node) =>
    node.key === parentKey
      ? { ...node, open: true, children: [...node.children, child] }
      : { ...node, children: addChild(node.children, parentKey, child) })

/** direction: -1 sube y 1 baja, siempre entre hermanas. */
export function move(nodes, key, direction) {
  const from = nodes.findIndex((node) => node.key === key)
  if (from === -1) return nodes.map((node) => ({ ...node, children: move(node.children, key, direction) }))
  const to = from + direction
  if (to < 0 || to >= nodes.length) return nodes
  const next = [...nodes]
  ;[next[from], next[to]] = [next[to], next[from]]
  return next
}

/** Ruta de claves hasta la primera sección sin nombre, o null si todas lo tienen. */
export function findUnnamed(nodes) {
  for (const node of nodes) {
    if (!node.name.trim()) return [node.key]
    const inside = findUnnamed(node.children)
    if (inside) return [node.key, ...inside]
  }
  return null
}

export const openAll = (nodes, keys) =>
  nodes.map((node) => ({
    ...node, open: node.open || keys.includes(node.key), children: openAll(node.children, keys),
  }))
