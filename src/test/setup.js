import '@testing-library/jest-dom/vitest'
import { afterEach, vi } from 'vitest'
import { cleanup } from '@testing-library/react'

afterEach(() => {
  cleanup()
  localStorage.clear()
  sessionStorage.clear()
  vi.restoreAllMocks()
})

// jsdom does not implement these browser APIs; Framer Motion and the nav use them.
class MockObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
}
globalThis.IntersectionObserver = globalThis.IntersectionObserver || MockObserver
globalThis.ResizeObserver = globalThis.ResizeObserver || MockObserver
window.scrollTo = window.scrollTo || (() => {})
Element.prototype.scrollIntoView = Element.prototype.scrollIntoView || function () {}
window.matchMedia =
  window.matchMedia ||
  ((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
    dispatchEvent() {
      return false
    },
  }))
