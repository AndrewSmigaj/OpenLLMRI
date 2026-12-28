// The workshop's bench (ROOM-38): the new-lens panel and the comparison at the top, the analysts'
// line, then the chosen lens with what it is, its badges and its sections, each a folding panel whose
// title line says where the lens stands while folded. Results are drawn by the components Build
// draws them with, so they look and behave as they do there; the forms (a new lens, k per layer,
// tuning) are the room's own. Which panels are open belongs to the page (its address).
import type { ReactNode, RefObject } from 'react'
import { Button, FoldingPanel } from '../controls'
import SchemaSummary from '../analysis/SchemaSummary'
import AnalystStatus from '../lenses/AnalystStatus'
import LensAxes from '../lenses/LensAxes'
import LensBadges from '../lenses/LensBadges'
import LensCompare from '../lenses/LensCompare'
import LensReport from '../lenses/LensReport'
import LensTuning from '../lenses/LensTuning'
import LensValidation from '../lenses/LensValidation'
import MassMeanDetails from '../lenses/MassMeanDetails'
import MassMeanReadings from '../lenses/MassMeanReadings'
import MassMeanResults from '../lenses/MassMeanResults'
import ValuesReadings from '../lenses/ValuesReadings'
import ValuesResults from '../lenses/ValuesResults'
import GlancePanel from './GlancePanel'
import NewLensPanel, { type NewLensApproach } from './NewLensPanel'
import TunePanel from './TunePanel'
import VersionsPanel from './VersionsPanel'
import type { CaptureLenses } from '../../hooks/useCaptureLenses'
import type { OpenPanel, UpdateView, ViewState } from '../../hooks/useViewState'
import type { LensSummary } from '../../types/lens'
import type { GlancePick } from '../../utils/layerGlance'
import { lensAsSchema } from '../../utils/lensAsSchema'
import { PANEL_TITLES, approachOf, formOf, lensPanels, newLensApproach, panelState, type LensPanel } from '../../utils/workshopPanels'

interface LensBenchProps {
  session: string
  capture: CaptureLenses
  chosen: LensSummary | null
  named: string // the lens the address names, to say so when the capture has none of that name
  open: OpenPanel[]
  onOpen: (panel: OpenPanel, on: boolean) => void
  view: ViewState // the address: the layers at a glance take their colour axis from it
  update: UpdateView
  visitor: boolean // visitors only look
  rebuildFrom: LensSummary | null
  onRebuild: (lens: LensSummary | null) => void
  onObserve: (lens: LensSummary, at?: GlancePick) => void // read the lens in the observatory, at a node when one is named
  onBuilt: (name: string) => void
  onFittedBuilt: (name: string) => void // a lens fitted on the designed values: it goes on the bench with its results
  onTuned: (name: string) => void
  scroller: RefObject<HTMLDivElement | null>
}

const stateOf = (text: string) => text && <span className="font-normal text-ink-muted">{text}</span>

// What a lens is, in one block: as Build's card says it
function LensHeader({ session, lens, visitor, onValidated, onRebuild, onObserve }: {
  session: string; lens: LensSummary; visitor: boolean; onValidated: () => void; onRebuild: () => void; onObserve: () => void
}) {
  const approach = approachOf(lens)
  return (
    <header className="flex flex-wrap items-start gap-3 rounded-control border border-line bg-panel p-2">
      <div className="min-w-0 flex-1">
        {approach === 'legacy' && (
          <div className="text-xs"><span className="font-mono">{lens.name}</span>
            <span className="ml-2 text-[10px] text-ink-muted">legacy schema · {lens.n_items ?? '?'} items</span></div>
        )}
        {approach === 'axis' && (
          <div className="text-xs"><span className="font-mono">{lens.name}</span>
            <span className="ml-2 text-[10px] text-ink-muted">mass-mean: {lens.contrast?.label_a} at −1, {lens.contrast?.label_b} at +1 ·
              {' '}{lens.n_items ?? '?'} items · token position {lens.site?.token_position}</span></div>
        )}
        {(approach === 'nodes' || approach === 'values') && <SchemaSummary schema={lensAsSchema(lens)} />}
        {approach === 'nodes' && (
          <div className="mt-0.5 text-[10px] text-ink-muted">
            {lens.current} {lens.state ?? 'draft'} · {lens.versions?.length ?? 1} version(s) · built{' '}
            {lens.created_at?.slice(0, 16).replace('T', ' ')} by {lens.created_by}
          </div>
        )}
        {approach === 'values' && (
          <div className="mt-0.5 text-[10px] text-ink-muted">
            {lens.answers.values?.values.join(', ')} · token position {lens.site?.token_position} · {lens.state ?? 'draft'} · built{' '}
            {lens.created_at?.slice(0, 16).replace('T', ' ')} by {lens.created_by}
          </div>
        )}
        {approach !== 'legacy' && (
          <div className="mt-1"><LensBadges session={session} lens={lens} disabled={visitor} onValidated={onValidated} /></div>
        )}
        {approach === 'legacy' && (
          <p className="mt-1 text-[11px] text-ink-muted">
            Built before lenses: it is read in the observatory as it is, and has no validation, versions or tuning.
          </p>
        )}
      </div>
      {approach === 'nodes' && (
        <Button onClick={onRebuild} disabled={visitor}
          title="Open the build form filled in from this lens: its settings, k, site, filters and held-out families">
          Rebuild with…
        </Button>
      )}
      {approach !== 'axis' && <Button look="main" onClick={onObserve} disabled={visitor}>Open in the observatory</Button>}
    </header>
  )
}

export default function LensBench({ session, capture, chosen, named, open, onOpen, view, update, visitor, rebuildFrom, onRebuild,
                                    onObserve, onBuilt, onFittedBuilt, onTuned, scroller }: LensBenchProps) {
  const { lenses, methods, reload } = capture
  const taken = (lenses ?? []).map(lens => lens.name)
  const nodes = (lenses ?? []).filter(lens => approachOf(lens) === 'nodes')
  const analysed = chosen && approachOf(chosen) === 'nodes' ? chosen : nodes[0] // the analysts' line follows a lens with nodes

  const body = (lens: LensSummary, panel: LensPanel): ReactNode => {
    switch (panel) {
      case 'layers': // a new version cuts new nodes, so the plots are read again
        return <GlancePanel key={`${lens.name}:${lens.current}`} session={session} lens={lens} view={view} update={update} disabled={visitor}
          onObserve={at => onObserve(lens, at)} />
      case 'validation':
        return lens.validation ? <LensValidation session={session} lens={lens} rawPcaNote />
          : <p className="text-xs text-ink-muted">Not validated yet. "Validate" in the lens's badges scores it on held-out items at every layer and k.</p>
      case 'results':
        if (!lens.validation) return <p className="text-xs text-ink-muted">This lens has no held-out scores.</p>
        return lens.answers.values
          ? <><ValuesResults session={session} lens={lens} />
              <ValuesReadings session={session} lens={lens} /></>
          : <><MassMeanResults session={session} lens={lens} />
              <MassMeanReadings session={session} lens={lens} />
              <MassMeanDetails session={session} lens={lens} disabled={visitor} /></>
      case 'versions':
        return <VersionsPanel key={`${lens.name}:${lens.current}`} session={session} lens={lens} disabled={visitor} onChanged={reload} />
      case 'tune':
        return methods ? <TunePanel key={lens.name} session={session} lens={lens} methods={methods} disabled={visitor} takenNames={taken} onTuned={onTuned} />
          : <p className="text-xs text-ink-muted">Reading the methods…</p>
      case 'tuning':
        return <LensTuning session={session} lens={lens} />
      case 'axes':
        return <LensAxes session={session} lens={lens} disabled={visitor} />
      case 'report':
        return <LensReport session={session} lens={lens.name} cardId="lens" label="Report on this lens" disabled={visitor} />
    }
  }

  const approach = newLensApproach(open)
  const setApproach = (next: NewLensApproach | null) =>
    (next === null ? onOpen(formOf(approach ?? 'nodes'), false) : onOpen(formOf(next), true))
  const validated = (lenses ?? []).filter(lens => !lens.legacy && lens.validation).length

  return (
    <div ref={scroller} className="h-full space-y-2 overflow-y-auto bg-surface p-2">
      <NewLensPanel session={session} capture={capture} approach={approach} onApproach={setApproach} rebuildFrom={rebuildFrom}
        onClearRebuild={() => onRebuild(null)} visitor={visitor} previewing={open.includes('preview')}
        onPreviewing={on => onOpen('preview', on)} onBuilt={onBuilt} onFittedBuilt={onFittedBuilt} />
      <FoldingPanel open={open.includes('compare')} onOpenChange={on => onOpen('compare', on)}
        title={<>{PANEL_TITLES.compare}{stateOf(lenses ? `${validated} validated` : '')}</>}>
        {lenses && <LensCompare key={session} session={session} lenses={lenses} />}
      </FoldingPanel>
      {lenses && <AnalystStatus session={session} disabled={visitor} lens={analysed?.name ?? null} />}

      {!chosen && lenses !== null && (
        <p className="rounded-control border border-line bg-panel p-3 text-xs text-ink-muted">
          {named ? `This capture has no lens called "${named}". ` : ''}
          {lenses.length ? 'Choose a lens in the list to see where it stands.' : 'This capture has no lenses yet: build the first one above.'}
        </p>
      )}
      {chosen && (
        <section aria-label={`The lens ${chosen.name}`} className="space-y-2">
          <LensHeader session={session} lens={chosen} visitor={visitor} onValidated={reload}
            onRebuild={() => onRebuild(chosen)} onObserve={() => onObserve(chosen)} />
          {lensPanels(chosen).map(panel => (
            <FoldingPanel key={panel} open={open.includes(panel)} onOpenChange={on => onOpen(panel, on)}
              title={<>{PANEL_TITLES[panel]}{stateOf(panelState(chosen, panel))}</>}>
              {body(chosen, panel)}
            </FoldingPanel>
          ))}
        </section>
      )}
    </div>
  )
}
