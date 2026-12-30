// Markdown drawn with its tables, in plain styles from the design tokens: a study's note in the
// studies room, and a piece's digest or a piece kept as markdown in the library. A link opens in a
// tab of its own.
import type { ComponentProps } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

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

export default function Markdown({ text }: { text: string }) {
  return (
    <div className="max-w-3xl leading-relaxed">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={PARTS}>{text}</ReactMarkdown>
    </div>
  )
}
