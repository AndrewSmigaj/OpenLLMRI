// One of a study's notes (a findings note, or a ledger line's evidence), read inside the studies room:
// the backend serves only the notes the study names (GET /api/studies/<id>/notes), and they are drawn
// with their tables by the reader the library shares (components/reading/Markdown.tsx).
import { useEffect, useState } from 'react'
import { apiClient } from '../../api/client'
import { Button } from '../controls'
import Markdown from '../reading/Markdown'

interface NoteReaderProps {
  studyId: string
  path: string
  back: () => void
}

export default function NoteReader({ studyId, path, back }: NoteReaderProps) {
  const [note, setNote] = useState<{ text: string } | { failed: string } | null>(null)
  useEffect(() => {
    let current = true
    setNote(null)
    apiClient.getStudyNote(studyId, path)
      .then(found => { if (current) setNote({ text: found.text }) })
      .catch(error => { if (current) setNote({ failed: String(error) }) })
    return () => { current = false }
  }, [studyId, path])
  return (
    <article className="space-y-2 text-sm text-ink" aria-label={`The note ${path}`}>
      <div className="flex flex-wrap items-center gap-2">
        <Button size="sm" onClick={back}>Back to the study</Button>
        <code className="text-xs text-ink-muted">{path}</code>
      </div>
      {note === null && <p className="text-ink-muted">Loading the note…</p>}
      {note && 'failed' in note && <p className="text-danger">The note didn't load: {note.failed}</p>}
      {note && 'text' in note && <Markdown text={note.text} />}
    </article>
  )
}
