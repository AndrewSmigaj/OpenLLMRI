// One reply of the backend, asked for whenever `key` changes (null: nothing is asked) or `again`
// does. A reply that comes after the key has moved on is dropped, and the old key's reply is not
// shown under the new one.
import { useEffect, useRef, useState } from 'react'

export interface Reply<T> {
  value: T | null // null until it has come, and when it failed
  failed: string // why it didn't come; '' otherwise
  pending: boolean
}

export function useReply<T>(key: string | null, ask: () => Promise<T>, again: unknown = 0): Reply<T> {
  const [held, setHeld] = useState<{ key: string | null; value: T | null; failed: string }>({ key: null, value: null, failed: '' })
  const asking = useRef(ask)
  asking.current = ask
  useEffect(() => {
    if (key === null) return
    let current = true
    asking.current().then(
      value => { if (current) setHeld({ key, value, failed: '' }) },
      error => { if (current) setHeld({ key, value: null, failed: String(error) }) },
    )
    return () => { current = false }
  }, [key, again])
  const mine = key !== null && held.key === key
  return { value: mine ? held.value : null, failed: mine ? held.failed : '', pending: key !== null && !mine }
}
