// One of a study's notes (a findings note, or a ledger line's evidence), read inside the studies room:
// the backend serves only the notes the study names (GET /api/studies/<id>/notes), and they are drawn
// here with their tables.
import { useEffect, useState, type ComponentProps } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { apiClient } from '../../api/client'
import { Button } from '../controls'

// Plain styles for the note's parts, from the design tokens
const PARTS: ComponentProps<typeof ReactMarkdown>['components'] = {
  h1: props => <h1 className="mt-4 text-lg font-semibold text-ink" {...props} />,
  h2: props => <h2 className="mt-4 text-base font-semibold text-ink" {...props} />,
  h3: props => <h3 className="mt-3 text-sm font-semibold text-ink" {...props} />,
  p: props => <p className="my-2" {...props} />,
  ul: props => <ul className="my-2 list-disc pl-5" {...props} />,
  ol: props => <ol className="my-2 list-decimal pl-5" {...props} />,
  a: props => <a className="text-focus underline" target="_blank" rel="noreferrer" {...props} />,
  code: props => <code className="rounded bg-panel px-1 font-mono text-[0.85em]" {...props} />,
  pre: props => <pre className="my-2 overflow-x-auto rounded-control border border-line bg-panel p-2 text-xs" {...props} />,
  table: props => <div className="my-2 overflow-x-auto"><table className="border-collapse text-xs" {...props} /></div>,
  th: props => <th className="border border-line bg-panel px-2 py-1 text-left font-semibold" {...props} />,
  td: props => <td className="border border-line px-2 py-1 align-top" {...props} />,
}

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
      {note && 'text' in note && (
        <div className="max-w-3xl leading-relaxed">
          <ReactMarkdown remarkPlugins={[remarkGfm]} components={PARTS}>{note.text}</ReactMarkdown>
        </div>
      )}
    </article>
  )
}
