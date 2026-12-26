import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, vi } from 'vitest'

// jsdom no trae estas funciones del navegador.
HTMLDialogElement.prototype.showModal ??= function showModal() { this.open = true }
HTMLDialogElement.prototype.close ??= function close() { this.open = false }
window.matchMedia ??= () => ({ matches: true, addEventListener() {}, removeEventListener() {} })
window.scrollTo = vi.fn()
Element.prototype.scrollIntoView = vi.fn()
window.IntersectionObserver ??= class { observe() {} disconnect() {} }

afterEach(() => {
  cleanup()
  localStorage.clear()
})
