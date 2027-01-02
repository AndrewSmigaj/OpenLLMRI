// A lens's report (DESIGN.md C7) or its k advisor in the lens workshop: the analysis panel's report,
// with the lens's own card list. The panel is given the lens's name alone, so it cannot ask the lens
// what it answers: a lens the backend writes no cards on is known by the list's refusal, shown in
// the report's place.
import { useCardList } from '../../hooks/useCard'
import AnalysisReport from '../analysis/AnalysisReport'

interface LensReportProps {
  session: string
  lens: string
  cardId: 'lens' | 'k'
  label: string
  disabled: boolean
}

export default function LensReport({ session, lens, cardId, label, disabled }: LensReportProps) {
  const cards = useCardList(session, lens, true)
  return (
    <AnalysisReport session={session} lens={lens} cardId={cardId} label={label}
      listed={cards.ids ? cards.ids.has(cardId) : undefined} onWritten={cards.reload} disabled={disabled} refused={cards.refused} />
  )
}
