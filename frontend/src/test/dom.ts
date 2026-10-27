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

afterEach(cleanup)
