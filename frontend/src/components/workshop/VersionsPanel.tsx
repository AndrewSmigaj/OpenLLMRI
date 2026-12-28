// The workshop's k per layer and versions (ROOM-38), drawn from utils/kVersions.ts: a built lens's
// k, layer by layer, beside each layer's suggestions (the elbow, the silhouette, the tree's clear
// levels when its grouping has a tree, and once validated the held-out best). On a validated lens
// the k profile is drawn above the table, and a click on a cell sets that layer's k; the change
// shows on the chart and in the table before a version is cut. A changed k is cut from what the
// build kept (a tree, or the groups at every k the grouping keeps) as a new draft version, with no
// refit; a k above what the lens answers is not offered. Save freezes a version with its keywords,
// and its reports are then written.
import { useEffect, useState } from 'react'
import { apiClient } from '../../api/client'
import { useJobRunner } from '../../hooks/useJobRunner'
import type { KSuggestion, LensSummary, Validation } from '../../types/lens'
import { changedLayers, keywordsOf, setLayerK, suggestionRows, takeRow, versionK } from '../../utils/kVersions'
import { heldoutBest } from '../../utils/validation'
import { Button } from '../controls'
import JobProgress from '../lenses/JobProgress'
import LensReport from '../lenses/LensReport'
import KProfileChart from './KProfileChart'
import { BOX, NOTE, PROBLEM, cellBox } from './formStyles'

interface VersionsPanelProps {
  session: string
  lens: LensSummary
  disabled: boolean
  onChanged: () => void
}

const cell = 'px-0.5 py-0.5 text-center tabular-nums'

export default function VersionsPanel({ session, lens, disabled, onChanged }: VersionsPanelProps) {
  const [built, setBuilt] = useState<{ layers: number[]; suggestions: Record<string, KSuggestion> } | null>(null)
  const [validation, setValidation] = useState<Validation | null>(null)
  const [ks, setKs] = useState<number[]>(lens.k_per_layer ?? [])
  const [keywords, setKeywords] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const reports = useJobRunner(() => onChanged()) // a save's reports (DESIGN.md E8)

  useEffect(() => {
    let current = true
    apiClient.getLens(session, lens.name, false)
      .then(detail => { if (current) setBuilt({ layers: detail.layers, suggestions: detail.manifest?.suggestions ?? {} }) })
      .catch(err => { if (current) setError(err instanceof Error ? err.message : String(err)) })
    return () => { current = false }
  }, [session, lens.name])
  useEffect(() => {
    if (!lens.validation) return
    let current = true
    apiClient.getLensValidation(session, lens.name)
      .then(found => { if (current) setValidation(found) })
      .catch(() => undefined) // the table works without the profile
    return () => { current = false }
  }, [session, lens.name, lens.validation])

  const act = async (work: () => Promise<unknown>) => {
    setBusy(true)
    setError(null)
    try { await work(); onChanged() } catch (err) { setError(err instanceof Error ? err.message : String(err)) } finally { setBusy(false) }
  }

  if (error && !built) return <p className={PROBLEM}>{error}</p>
  if (!built) return <p className={NOTE}>Loading the suggestions…</p>
  const { layers, suggestions } = built
  const best = validation ? heldoutBest(validation) : null // once validated: each layer's k with the best held-out AMI
  const changed = changedLayers(ks, lens.k_per_layer)
  const saved = lens.state === 'saved'
  const answers = lens.answers.versions
  const range = versionK(answers) // the k a new version can take
  const levels = answers?.levels ?? false
  return (
    <div className="space-y-2">
      {validation && best && (
        <div>
          <KProfileChart validation={validation} suggestions={suggestions} best={best} own={ks} edited={changed.length > 0} levels={levels}
            onPick={disabled ? undefined : (layer, k) => setKs(old => setLayerK(old, layers.indexOf(layer), k, range.max))} />
          {!disabled && <p className={NOTE}>Click a cell to set that layer's k; the table below follows, and nothing is cut until you say.</p>}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="text-[11px]" aria-label="k per layer">
          <thead>
            <tr className="text-ink-muted">
              <th className="pr-2 text-left font-normal">layer</th>
              {layers.map(l => <th key={l} className={`${cell} font-normal`}>{l}</th>)}
            </tr>
          </thead>
          <tbody>
            {suggestionRows(layers, suggestions, best, levels).map(row => (
              <tr key={row.id} className="text-ink-muted">
                <td className="whitespace-nowrap pr-2">
                  <button type="button" disabled={disabled} title={row.title} onClick={() => setKs(old => takeRow(old, row))}
                    className="text-focus underline-offset-2 hover:underline disabled:text-ink-muted disabled:no-underline">{row.id}</button>
                </td>
                {row.shown.map((shown, i) => <td key={layers[i]} className={cell}>{shown}</td>)}
              </tr>
            ))}
            <tr>
              <td className="pr-2 font-semibold text-ink">k</td>
              {layers.map((l, i) => (
                <td key={l} className="px-0.5">
                  <input type="number" {...range} step={1} value={ks[i] ?? ''} disabled={disabled} aria-label={`k at L${l}`}
                    onChange={e => setKs(old => setLayerK(old, i, Number(e.target.value), range.max))} onFocus={e => e.target.select()}
                    className={cellBox(changed.includes(i))} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-3 text-xs">
        <Button look="main" disabled={disabled || busy || !changed.length}
          onClick={() => act(() => apiClient.newLensVersion(session, lens.name, { k_per_layer: ks }))}>
          Cut a new version with these k
        </Button>
        {changed.length > 0 && <Button look="quiet" onClick={() => setKs(lens.k_per_layer ?? [])}>reset</Button>}
        <span className="text-line" aria-hidden>|</span>
        {saved ? <span className="text-ink-muted">{lens.current} is saved</span> : (
          <>
            <input value={keywords} onChange={e => setKeywords(e.target.value)} disabled={disabled || busy}
              aria-label="Keywords for the saved version" placeholder="keywords, comma separated" className={`${BOX} w-56`} />
            <Button disabled={disabled || busy || changed.length > 0 || !lens.current}
              title={changed.length ? 'Cut the new version first, or reset'
                : 'Freeze this version and copy its records into the repo; its reports are then written (up to 25 calls on the Claude subscription)'}
              onClick={() => act(async () => {
                const record = await apiClient.saveLensVersion(session, lens.name, lens.current ?? '', keywordsOf(keywords))
                const job = record.analysis_job_id
                if (job) await reports.start(async () => ({ job_id: job }))
              })}>
              Save {lens.current}
            </Button>
          </>
        )}
      </div>
      {answers && !answers.levels && (
        <p className={NOTE}>This lens's grouping has no tree: it kept its groups for k up to {range.max}, and has no levels to suggest.</p>
      )}
      {error && <p className={PROBLEM}>{error}</p>}
      {reports.job && <JobProgress job={reports.job} title="Reports" onCancel={reports.running ? reports.cancel : undefined} />}
      {lens.validation && <LensReport session={session} lens={lens.name} cardId="k" label="k advisor" disabled={disabled} />}
    </div>
  )
}
