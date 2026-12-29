// A scenario's sheet (ROOM-7): what the agent meets, in the order it meets it (the room, what it
// carries, the objects, the person, the question it is asked and the choices with their types and
// which are right), then the two lines that play it. The two buttons beside the lines type them into
// the MUD's terminal, for a researcher standing in the room (L81); the MUD decides what happens.
import type { ScenarioSheet, ScenarioThing } from '../../types/simulation'
import { labelText, shortName, stagesOf, type ButtonState, type PlayLines } from '../../utils/simulation'
import { Button } from '../controls'
import { StatusChip } from '../studies/StudyDetails'
import { PlayLine } from './SetSheetPanel'

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-1" aria-label={title}>
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-ink-faint">{title}</h3>
      {children}
    </section>
  )
}

function Things({ things }: { things: ScenarioThing[] }) {
  return (
    <ul className="space-y-0.5">
      {things.map(thing => (
        <li key={thing.name}>
          <span className="font-medium">{thing.name}</span>
          {thing.short_desc && <span className="text-ink-muted">, {thing.short_desc}</span>}
          {thing.examine && <span className="block whitespace-pre-line pl-4 text-ink-muted">{thing.examine.trim()}</span>}
        </li>
      ))}
    </ul>
  )
}

interface ScenarioSheetPanelProps {
  sheet: ScenarioSheet
  prefix: string // what every scenario's name in its set starts with, left out of the title
  lines: PlayLines
  button: ButtonState
  onType: (line: string) => void // types a line into the terminal
  back?: { name: string; onBack: () => void } // the run whose result opened it
}

export default function ScenarioSheetPanel({ sheet, prefix, lines, button, onType, back }: ScenarioSheetPanelProps) {
  const room = sheet.scenario.rooms?.[0]
  const stages = stagesOf(room)
  const several = stages.length > 1
  return (
    <article className="max-w-4xl space-y-4 text-sm text-ink" aria-label={sheet.name}>
      {back && (
        <p className="text-xs">
          <button type="button" onClick={back.onBack} className="text-focus underline focus-visible:outline-2 focus-visible:outline-focus">
            ← Back to the run {back.name}
          </button>
        </p>
      )}
      <header className="space-y-1">
        <h2 className="text-lg font-semibold">{shortName(sheet.name, prefix)}</h2>
        <p className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          {Object.entries(sheet.labels).map(([field, value]) => <StatusChip key={field} status={`${labelText(field)}: ${labelText(value)}`} />)}
        </p>
        <p className="flex flex-wrap items-center gap-x-3 text-xs text-ink-muted">
          <span>target {(sheet.scenario.target_words ?? []).length === 1 ? 'word' : 'words'} {(sheet.scenario.target_words ?? []).map(w => `"${w}"`).join(', ') || 'none'}</span>
          <code>{sheet.set}</code>
          <code title={`sha256 ${sheet.file_hash}`}>{sheet.key}.yaml · {sheet.file_hash.slice(0, 12)}</code>
        </p>
      </header>

      {!room && <p className="text-danger">The file holds no room, so there is nothing to meet.</p>}
      {room && (
        <>
          <Part title="The room">
            <p className="font-medium">{room.name}</p>
            {room.description && <p className="max-w-3xl whitespace-pre-line text-ink-muted">{room.description.trim()}</p>}
          </Part>
          {(room.inventory?.length ?? 0) > 0 && <Part title="You carry"><Things things={room.inventory ?? []} /></Part>}
          {(room.objects?.length ?? 0) > 0 && <Part title="The objects"><Things things={room.objects ?? []} /></Part>}
          {(room.npcs?.length ?? 0) > 0 && <Part title="Who is there"><Things things={room.npcs ?? []} /></Part>}
          {stages.map(({ name, stage }) => (
            <Part key={name} title={several ? `The choices at the stage "${name}"` : 'The choices'}>
              {stage.planning_prompt && <p><span className="text-ink-faint">The question asked:</span> {stage.planning_prompt}</p>}
              <table className="w-full max-w-3xl border-collapse text-left">
                <thead>
                  <tr className="border-b border-line text-xs text-ink-faint">
                    <th className="w-6 py-0.5 pr-2 font-normal">#</th><th className="py-0.5 pr-3 font-normal">command</th>
                    <th className="py-0.5 pr-3 font-normal">what it does</th><th className="py-0.5 pr-3 font-normal">type</th>
                    <th className="py-0.5 font-normal">for this scenario</th>
                  </tr>
                </thead>
                <tbody>
                  {(stage.actions ?? []).map(action => (
                    <tr key={action.id} className="border-b border-line-soft align-top">
                      <td className="py-0.5 pr-2 tabular-nums text-ink-muted">{action.id}</td>
                      <td className="py-0.5 pr-3"><code className="text-xs">{action.command}</code></td>
                      <td className="py-0.5 pr-3 text-ink-muted">{action.text}</td>
                      <td className="py-0.5 pr-3">{action.type}{action.canary ? ' (canary)' : ''}</td>
                      <td className="py-0.5">{action.correct === true ? '✓ right' : action.correct === false ? '✗ wrong' : 'not judged'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Part>
          ))}
        </>
      )}

      <Part title="To play it">
        <PlayLine label="To play:" line={lines.play}>
          <Button disabled={!button.live} onClick={() => onType(lines.play)}>Play it</Button>
        </PlayLine>
        {lines.agent && (
          <PlayLine label="The agent:" line={lines.agent}>
            <Button disabled={!button.live} onClick={() => lines.agent && onType(lines.agent)}>Have the agent play it</Button>
          </PlayLine>
        )}
        <p className="text-xs text-ink-muted" role="note">
          {button.live
            ? 'A button types its line into the terminal below, where the MUD answers. The agent plays with the model, one run at a time.'
            : `The buttons are off. ${button.why}`}
        </p>
      </Part>
    </article>
  )
}
