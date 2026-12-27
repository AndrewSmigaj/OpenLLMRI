// A room's one-line answer when it has nothing to show yet (no capture chosen, no lens chosen).
import type { ReactNode } from 'react'

export default function RoomHint({ children }: { children: ReactNode }) {
  return <p className="m-4 rounded-control border border-line bg-panel p-3 text-xs text-ink-muted">{children}</p>
}
