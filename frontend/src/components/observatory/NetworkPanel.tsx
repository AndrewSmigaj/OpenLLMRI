// The network of latent space (DESIGN.md C7, E8), beside the expert network in the Pipes and hubs
// tab: the lens's cluster pipelines, each with the expert pipeline its members keep most; every
// cluster pipeline against every expert pipeline; the meetings, where cluster pipelines run into one
// node from two or more; and the cluster hubs. Choosing a cluster pipeline lights its members in
// both charts and the 3-D view; a meeting or a hub selects its node; an expert pipeline's name
// selects it. Generic: the axis shown and its colours come from the page.
import type { ReactNode } from 'react'
import type { GradientScheme } from '../../color/scheme'
import { valueColor } from '../../color/scheme'
import type { NetworkState } from '../../hooks/useLensNetwork'
import type { Arriving, ClusterPipeline } from '../../types/network'
import { CROSS_GAP, chainNodes, keptBy, keptMost } from '../../utils/network'

interface NetworkPanelProps {
  state: NetworkState
  axis: string // the axis whose shares the pipelines show (the colour axis)
  axisValues: Record<string, string[]>
  gradient: GradientScheme
  selected: string // the page's selection
  onSelect: (selection: string) => void // a pipeline ("pipe:CP1", "pipe:P1") or a node ("L6C0")
  report?: ReactNode // the link to the report on the network of latent space
}

const pct = (x: number) => `${Math.round(100 * x)}%`
const chainText = (pipeline: ClusterPipeline) => {
  const steps = chainNodes(pipeline)
  return steps.length <= 6 ? steps.join(' › ') : `${steps.slice(0, 3).join(' › ')} › … › ${steps.slice(-2).join(' › ')}`
}
const streams = (layer: number, arriving: Arriving[]) =>
  arriving.map(stream => `${stream.id} ${stream.items} from L${layer - 1}C${stream.from}`).join(' · ')

const HEAD = 'pr-3 text-left font-normal text-ink-muted'
const ROW = 'cursor-pointer border-t border-line-soft hover:bg-accent-soft'

export default function NetworkPanel({ state, axis, axisValues, gradient, selected, onSelect, report }: NetworkPanelProps) {
  const { network } = state
  if (state.error) return <p className="text-xs text-danger">Could not work out the network of latent space: {state.error}</p>
  if (!network) return <p className="text-xs text-ink-muted">Working out the network of latent space…</p>
  const base = network.base[axis] ?? {}
  const total = Object.values(base).reduce((sum, n) => sum + n, 0) || 1
  const values = axisValues[axis] ?? Object.keys(base).sort()
  const experts = network.expert_pipelines
  const pick = (selection: string) => onSelect(selected === selection ? '' : selection)
  return (
    <div className="space-y-3 text-[11px] text-ink">
      {report}
      <section>
        <h4 className="text-xs font-medium">
          Cluster pipelines <span className="font-normal text-ink-muted">({network.pipelines.length}; chains of nodes over three layers
            or more that at least {network.min_items} items stay in)</span>
        </h4>
        {network.pipelines.length === 0 ? (
          <p className="text-ink-muted">None: no group of items stays in the same chain of nodes for three layers.</p>
        ) : (
          <table className="border-collapse">
            <thead>
              <tr>{['', 'layers', 'members', `most common ${axis}`, 'its members keep', 'found again', 'chain'].map(h => <th key={h} className={HEAD}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {network.pipelines.map(pipeline => {
                const [top, count] = Object.entries(pipeline.makeup[axis] ?? {}).sort((a, b) => b[1] - a[1])[0] ?? ['', 0]
                const most = keptMost(pipeline, network)
                return (
                  <tr key={pipeline.id} onClick={() => pick(`pipe:${pipeline.id}`)} aria-selected={selected === `pipe:${pipeline.id}`}
                    className={`${ROW} ${selected === `pipe:${pipeline.id}` ? 'bg-accent-soft' : ''}`}
                    title="Light its members in both charts and the 3-D view">
                    <td className="pr-3 font-medium">{pipeline.id}</td>
                    <td className="whitespace-nowrap pr-3">L{pipeline.layers[0]}–L{pipeline.layers[pipeline.layers.length - 1]} ({pipeline.layers.length})</td>
                    <td className="pr-3 text-right tabular-nums">{pipeline.members}</td>
                    <td className="whitespace-nowrap pr-3">
                      {top && <span className="mr-1 inline-block h-2 w-2 rounded-sm" style={{ backgroundColor: valueColor(top, values, gradient) }} />}
                      {top} {pipeline.members ? pct(count / pipeline.members) : ''} <span className="text-ink-faint">(all {pct((base[top] ?? 0) / total)})</span>
                    </td>
                    <td className="whitespace-nowrap pr-3" title={most ? `The expert pipeline its members keep most, beside the share of all items that keep it` : 'No expert pipeline that its members keep far more often than all items do'}>
                      {most ? <>{most.expert} {pct(most.share)} <span className="text-ink-faint">(all {pct(most.all)})</span></> : <span className="text-ink-faint">–</span>}
                    </td>
                    <td className="pr-3">{pipeline.replicated ? 'yes' : 'no'}</td>
                    <td className="whitespace-nowrap text-ink-muted">{chainText(pipeline)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>
      {network.pipelines.length > 0 && (
        <section>
          <h4 className="text-xs font-medium">
            Against the expert pipelines <span className="font-normal text-ink-muted">(the share of each cluster pipeline's members that keep
              each expert pipeline; bold where it is {Math.round(100 * CROSS_GAP)} points or more over all items' share)</span>
          </h4>
          {experts.length === 0 ? (
            <p className="text-ink-muted">This lens has no expert pipeline to read them against.</p>
          ) : (
            <table className="border-collapse tabular-nums" aria-label="Cluster pipelines against expert pipelines">
              <thead>
                <tr>
                  <th className={HEAD} />
                  {experts.map(expert => (
                    <th key={expert.id} className="px-1.5 text-right font-normal">
                      <button type="button" onClick={() => pick(`pipe:${expert.id}`)} title={`Select the expert pipeline ${expert.id}`}
                        className={`rounded px-0.5 hover:bg-accent-soft ${selected === `pipe:${expert.id}` ? 'bg-accent text-on-accent' : 'text-ink'}`}>
                        {expert.id}
                      </button>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-line-soft text-ink-muted">
                  <td className="pr-3">all items</td>
                  {experts.map(expert => <td key={expert.id} className="px-1.5 text-right">{pct(expert.share)}</td>)}
                </tr>
                {network.pipelines.map(pipeline => {
                  const kept = new Map(keptBy(pipeline, network).map(k => [k.expert, k]))
                  return (
                    <tr key={pipeline.id} onClick={() => pick(`pipe:${pipeline.id}`)} className={`${ROW} ${selected === `pipe:${pipeline.id}` ? 'bg-accent-soft' : ''}`}>
                      <td className="pr-3 font-medium">{pipeline.id}</td>
                      {experts.map(expert => {
                        const k = kept.get(expert.id)
                        const over = !!k && k.share - k.all >= CROSS_GAP
                        const under = !!k && k.all - k.share >= CROSS_GAP
                        return (
                          <td key={expert.id} className={`px-1.5 text-right ${over ? 'font-semibold text-ink' : under ? 'text-ink-faint' : 'text-ink-muted'}`}>
                            {k ? pct(k.share) : ''}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </section>
      )}
      <section>
        <h4 className="text-xs font-medium">
          Meetings <span className="font-normal text-ink-muted">({network.meetings.length}; nodes that cluster pipelines run into from two nodes
            or more of the layer before)</span>
        </h4>
        {network.meetings.length === 0 ? (
          <p className="text-ink-muted">None: no node takes cluster pipelines from two nodes of the layer before.</p>
        ) : (
          <table className="border-collapse">
            <tbody>
              {network.meetings.map(meeting => {
                const id = `L${meeting.layer}C${meeting.node}`
                return (
                  <tr key={meeting.id} onClick={() => pick(id)} className={`${ROW} ${selected === id ? 'bg-accent-soft' : ''}`} title="Select this node">
                    <td className="pr-3 font-medium">{meeting.id}</td>
                    <td className="pr-3">{id}</td>
                    <td className="pr-3 text-right tabular-nums">{meeting.items} items</td>
                    <td className="whitespace-nowrap pr-3">{streams(meeting.layer, meeting.pipelines)}</td>
                    <td className="whitespace-nowrap text-ink-muted">{meeting.hub ? `also the hub ${meeting.hub}` : 'not among the hubs'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>
      <section>
        <h4 className="text-xs font-medium">
          Cluster hubs <span className="font-normal text-ink-muted">({network.hubs.length}; the nodes whose items arrive from the most nodes,
            two at least, counted between items)</span>
        </h4>
        {network.hubs.length === 0 ? (
          <p className="text-ink-muted">None: at every node the items arrive from much the same node.</p>
        ) : (
          <table className="border-collapse">
            <tbody>
              {network.hubs.map(hub => {
                const id = `L${hub.layer}C${hub.node}`
                return (
                  <tr key={hub.id} onClick={() => pick(id)} className={`${ROW} ${selected === id ? 'bg-accent-soft' : ''}`} title="Select this node">
                    <td className="pr-3 font-medium">{hub.id}</td>
                    <td className="pr-3">{id}</td>
                    <td className="whitespace-nowrap pr-3 tabular-nums">{hub.sources.toFixed(2)} sources</td>
                    <td className="whitespace-nowrap pr-3 text-right tabular-nums">{hub.items} items</td>
                    <td className="whitespace-nowrap pr-3 text-ink-muted">from {hub.from.map(f => `L${hub.layer - 1}C${f.node} ${pct(f.share)}`).join(', ')}</td>
                    <td className="whitespace-nowrap text-ink-muted">{hub.pipelines.length ? `pipelines running in: ${hub.pipelines.map(p => p.id).join(', ')}` : 'no pipeline runs in'}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </section>
    </div>
  )
}
