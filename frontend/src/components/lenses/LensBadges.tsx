// A lens's checks at a glance: the build's self-check, its held-out score once validated (with the
// families it was held out by), whether its settings were set by hand, and a button that validates
// it in the background. A lens fitted on the designed values (a mass-mean axis, a lens of designed
// values) is validated as it is built, so it has its held-out score and nothing to run.
import { apiClient } from '../../api/client'
import type { Folding, LensSummary } from '../../types/lens'
import { useJobRunner } from '../../hooks/useJobRunner'
import { foldsBrief, foldsLabel } from '../../utils/foldsLabel'
import JobProgress from './JobProgress'

const badge = (tone: 'good' | 'bad' | 'none') => `text-[10px] rounded px-1.5 py-0.5 border ${
  tone === 'good' ? 'bg-green-50 text-green-800 border-green-300'
    : tone === 'bad' ? 'bg-red-50 text-red-800 border-red-300' : 'bg-gray-50 text-gray-600 border-gray-300'}`

const foldsIn = (folds: Folding | undefined) => !folds ? '' : folds.weaker ? ' · weaker folds' : ` · ${foldsBrief(folds)}`

interface LensBadgesProps {
  session: string
  lens: LensSummary
  disabled: boolean
  onValidated: () => void
}

export default function LensBadges({ session, lens, disabled, onValidated }: LensBadgesProps) {
  const runner = useJobRunner(() => onValidated())
  const check = lens.self_check
  const headline = lens.validation
  const best = headline?.best

  const fitted = lens.answers.values
  if (fitted) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {best ? (
          <span className={badge(best.kappa >= 0.6 ? 'good' : 'none')}
            title={`${headline ? foldsLabel(headline.folds) : ''}; accuracy ${best.accuracy}, worst fold ${best.worst_fold}; `
              + 'each item placed by the fit of the folds that did not hold it'}>
            held out on {fitted.axis}: κ {best.kappa.toFixed(2)} at L{best.layer}
            {foldsIn(headline?.folds)}
          </span>
        ) : <span className={badge('none')}>no held-out scores</span>}
        <span className={badge('none')} title="Its directions were fitted on the designed values, so it is validated as it is built: there is nothing to validate again, tune or check against the design">
          fitted on the design
        </span>
      </div>
    )
  }
  if (lens.answers.position) {
    return (
      <div className="flex flex-wrap items-center gap-2">
        {best ? (
          <span className={badge(best.accuracy >= 0.8 ? 'good' : 'none')}
            title={`${headline ? foldsLabel(headline.folds) : ''}; κ ${best.kappa}, worst fold ${best.worst_fold}`}>
            held out: accuracy {best.accuracy.toFixed(3)} at L{best.layer}
            {foldsIn(headline?.folds)}
          </span>
        ) : <span className={badge('none')}>no held-out scores</span>}
      </div>
    )
  }
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap items-center gap-2">
        {check ? (
          <span className={badge(check.passed ? 'good' : 'bad')}
            title={`Planted classes found: ARI ${check.planted.ari_k5} (needs ${check.thresholds.planted_ari}); `
              + `structure found in noise: AMI ${check.null.ami_k5} (must stay under ${check.thresholds.null_ami}); `
              + `${check.items} items × ${check.dims} dimensions`}>
            self-check {check.passed ? 'passed' : 'failed'}
          </span>
        ) : <span className={badge('none')} title="Built before the self-check existed">no self-check</span>}
        {headline ? (
          <span className={badge(best && best.kappa >= 0.6 ? 'good' : 'none')}
            title={foldsLabel(headline.folds)}>
            held out: {best ? `κ ${best.kappa.toFixed(2)} at L${best.layer} (k ${best.k})` : 'no label scores'}
            {foldsIn(headline.folds)}
          </span>
        ) : <span className={badge('none')}>not validated</span>}
        {lens.settings_origin === 'by hand' && (
          <span className={badge('none')}
            title={lens.selection_biased
              ? 'Some layers\' settings were chosen on held-out scores of these items (a held-out preview or a search), so the '
                + 'held-out scores above are optimistic. Tune from this lens for an honest test score of its own settings.'
              : 'Settings set per layer by hand, not chosen on held-out scores.'}>
            settings by hand{lens.selection_biased ? ' · chosen on held-out scores' : ''}
          </span>
        )}
        {lens.tuning && (
          <span className={badge(lens.tuning.test && (lens.tuning.test.ami ?? 0) >= 0.5 ? 'good' : 'none')}
            title={`Tuned from ${lens.tuning.source.name} on ${lens.tuning.target_axis}: settings and k per layer chosen by held-out AMI; `
              + `the test portion (${lens.tuning.test_items} items) never entered the choice. The layer shown was picked on the selection folds.`}>
            tuned: test AMI {lens.tuning.test?.ami?.toFixed(2) ?? '?'}
            {lens.tuning.test_spread?.ami && (lens.tuning.draws ?? 1) > 1
              ? ` (${lens.tuning.test_spread.ami.min.toFixed(2)}–${lens.tuning.test_spread.ami.max.toFixed(2)} over ${lens.tuning.draws} draws)`
              : ''}
            {' '}at L{lens.tuning.layer} (k {lens.tuning.k})
            {' '}· {lens.tuning.test_items} test items{lens.tuning.weaker ? ' (weaker)' : ''}
          </span>
        )}
        <button onClick={() => runner.start(() => apiClient.validateLens(session, lens.name))}
          disabled={disabled || runner.running || runner.starting}
          className="px-2 py-0.5 text-[11px] rounded border border-blue-500 text-blue-700 hover:bg-blue-50 disabled:border-gray-300 disabled:text-gray-400">
          {headline ? 'Validate again' : 'Validate'}
        </button>
      </div>
      {runner.error && <p className="text-xs text-red-600">{runner.error}</p>}
      {runner.job && <JobProgress job={runner.job} title="Validation" onCancel={runner.running ? runner.cancel : undefined} />}
    </div>
  )
}
