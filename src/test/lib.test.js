import { describe, expect, it } from 'vitest'
import { canEdit, canWrite } from '../context/auth'
import { getErrorMessage } from '../lib/errors'
import { excerpt, paragraphs, parseAuthors, slug } from '../lib/format'
import * as tree from '../lib/sections'
import { imageProblem, passwordProblem } from '../lib/validation'

const names = (nodes) => nodes.map((node) => [node.name, names(node.children)])

describe('árbol de secciones', () => {
  const build = () => tree.fromApi([
    { name: 'A', subSections: [{ name: 'A1' }, { name: 'A2' }] },
    { name: 'B', imageUrl: 'foto' },
  ])

  it('va y vuelve de la API sin perder datos', () => {
    expect(tree.toApi(build())).toEqual([
      { name: 'A', description: '', imageUrl: null, subSections: [
        { name: 'A1', description: '', imageUrl: null, subSections: [] },
        { name: 'A2', description: '', imageUrl: null, subSections: [] },
      ] },
      { name: 'B', description: '', imageUrl: 'foto', subSections: [] },
    ])
  })

  it('mueve solo entre hermanas y no cambia el árbol original', () => {
    const nodes = build()
    const moved = tree.move(nodes, nodes[0].children[1].key, -1)
    expect(names(moved)).toEqual([['A', [['A2', []], ['A1', []]]], ['B', []]])
    expect(names(nodes)[0]).toEqual(['A', [['A1', []], ['A2', []]]])
    expect(names(tree.move(nodes, nodes[1].key, 1))).toEqual(names(nodes))
  })

  it('elimina una sección con todo lo que tiene dentro', () => {
    const nodes = build()
    expect(names(tree.remove(nodes, nodes[0].key))).toEqual([['B', []]])
  })

  it('encuentra la sección sin nombre aunque esté dentro de otra', () => {
    const nodes = build()
    const child = tree.newSection()
    const changed = tree.addChild(nodes, nodes[1].key, child)
    expect(tree.findUnnamed(nodes)).toBeNull()
    expect(tree.findUnnamed(changed)).toEqual([nodes[1].key, child.key])
  })
})

describe('textos', () => {
  it('lee los autores que la API envía como texto', () => {
    expect(parseAuthors('[{"id":1,"username":"Paul"}]')).toEqual(['Paul'])
    expect(parseAuthors('roto')).toEqual([])
    expect(parseAuthors(null)).toEqual([])
  })

  it('corta por palabras, separa párrafos y arma nombres de archivo', () => {
    expect(excerpt('uno dos tres', 8)).toBe('uno dos…')
    expect(paragraphs('uno\n\n\ndos\ntres')).toEqual(['uno', 'dos\ntres'])
    expect(slug('Ruinas de Copán')).toBe('ruinas-de-copan')
  })

  it('une los renglones cortados del texto copiado de un PDF', () => {
    const copied = [
      'RESUMEN',
      'El objetivo plantea la construcción de infraestructuras resilientes y',
      'el fomento de la innovación. Esta meta forma parte de la Agenda de las',
      'Naciones Unidas.',
      'Honduras la adoptó ese mismo año.',
    ].join('\r\n')
    expect(paragraphs(copied)).toEqual([
      'RESUMEN',
      'El objetivo plantea la construcción de infraestructuras resilientes y el fomento de la innovación. '
        + 'Esta meta forma parte de la Agenda de las Naciones Unidas.',
      'Honduras la adoptó ese mismo año.',
    ])
    expect(paragraphs('Informe de avance del país presentado ante el foro y\nsus anexos. https://hlpf.un.org/2024/\nVNR%20Report.pdf\nOtro'))
      .toEqual(['Informe de avance del país presentado ante el foro y sus anexos. https://hlpf.un.org/2024/VNR%20Report.pdf', 'Otro'])
    expect(paragraphs('Lista:\nPera\nManzana')).toEqual(['Lista:\nPera\nManzana'])
  })

  it('usa el motivo de la API y, si no hay respuesta, explica la conexión', () => {
    expect(getErrorMessage({ response: { status: 400, data: { error: 'Motivo' } } })).toBe('Motivo')
    expect(getErrorMessage({ response: { status: 502, data: '<html>' } })).toMatch(/servidor/)
    expect(getErrorMessage({ code: 'ERR_NETWORK' })).toMatch(/conexión/)
  })
})

describe('reglas', () => {
  it('cuenta los bytes de la contraseña, igual que la API', () => {
    expect(passwordProblem('corta')).not.toBe('')
    expect(passwordProblem('ñ'.repeat(37))).not.toBe('')
    expect(passwordProblem('Clave12345')).toBe('')
  })

  it('rechaza archivos que la API no acepta', () => {
    expect(imageProblem({ type: 'image/svg+xml', size: 10 })).not.toBe('')
    expect(imageProblem({ type: 'image/png', size: 6 * 1024 * 1024 })).not.toBe('')
    expect(imageProblem({ type: 'image/png', size: 10 })).toBe('')
  })

  it('un editor solo edita lo suyo y el administrador edita todo', () => {
    const article = { authors: [{ id: 1 }] }
    const user = (id, name) => ({ id, role: { name } })
    expect(canEdit(user(1, 'EDITOR'), article)).toBe(true)
    expect(canEdit(user(2, 'EDITOR'), article)).toBe(false)
    expect(canEdit(user(9, 'ADMIN'), article)).toBe(true)
    expect(canEdit(null, article)).toBe(false)
    expect(canWrite(user(1, 'USER'))).toBe(false)
  })
})
