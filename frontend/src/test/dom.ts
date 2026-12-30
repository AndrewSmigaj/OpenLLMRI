// Shared set-up for component tests, which run on jsdom (each such file starts with
// `// @vitest-environment jsdom` and imports this file first). The pure tests stay on Node.
import { afterEach } from 'vitest'
import { cleanup } from '@testing-library/react'

// jsdom has no ResizeObserver; Radix's slider and popover measure with one
class NoResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
const scope = globalThis as { ResizeObserver?: unknown }
if (!scope.ResizeObserver) scope.ResizeObserver = NoResizeObserver

// A component test stands in for every request it expects (vi.spyOn on the client). One it didn't
// stand in for fails at once here, so no test's result depends on whether a backend happens to be up.
globalThis.fetch = () => Promise.reject(new Error('no network in component tests: stand in for this request'))

afterEach(cleanup)
