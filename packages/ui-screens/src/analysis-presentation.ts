import type {
  AnalysisLifecycle,
  FileAnalysisOutcome,
  FileAnalysisResult,
} from '@zerodeck/domain';

export type { AnalysisLifecycle, FileAnalysisOutcome };
export type FileAnalysisPresentationInput = FileAnalysisResult;

export interface FileAnalysisPresentation {
  outcomeLabel: string;
  lifecycleLabel: string;
  explanation: string;
  isThreatPositive: boolean;
  isNoKnownThreat: boolean;
  isCompleted: boolean;
}

const OUTCOME_LABELS: Record<FileAnalysisOutcome, string> = {
  confirmed_threat: 'Threat confirmed',
  suspicious: 'Suspicious',
  no_known_threat_found: 'No known threat found',
  could_not_decide: 'Could not decide',
};

const LIFECYCLE_LABELS: Record<AnalysisLifecycle, string> = {
  queued: 'Queued',
  analyzing: 'Analyzing',
  completed: 'Completed',
  cancelled: 'Cancelled',
  interrupted: 'Interrupted',
  failed: 'Failed',
};

export function presentFileAnalysisResult(
  result: FileAnalysisPresentationInput,
): FileAnalysisPresentation {
  const isThreatPositive =
    result.outcome === 'confirmed_threat' || result.outcome === 'suspicious';
  const isNoKnownThreat = result.outcome === 'no_known_threat_found';

  return {
    outcomeLabel: OUTCOME_LABELS[result.outcome],
    lifecycleLabel: LIFECYCLE_LABELS[result.lifecycle],
    explanation: isNoKnownThreat
      ? 'No known threat was found. This is not a guarantee that the file is safe.'
      : result.explanation,
    isThreatPositive,
    isNoKnownThreat,
    isCompleted: result.lifecycle === 'completed',
  };
}
