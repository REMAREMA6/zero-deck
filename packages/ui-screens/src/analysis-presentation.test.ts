import { describe, expect, it } from 'vitest';
import {
  presentFileAnalysisResult,
  type AnalysisLifecycle,
  type FileAnalysisOutcome,
} from './analysis-presentation';

describe('file analysis screen presentation', () => {
  it.each<[FileAnalysisOutcome, string, boolean]>([
    ['confirmed_threat', 'Threat confirmed', true],
    ['suspicious', 'Suspicious', true],
    ['no_known_threat_found', 'No known threat found', false],
    ['could_not_decide', 'Could not decide', false],
  ])('preserves the %s canonical outcome', (outcome, outcomeLabel, threatPositive) => {
    const result = presentFileAnalysisResult({
      outcome,
      lifecycle: 'completed',
      explanation: 'Provider explanation.',
      completedAt: '2026-11-29T10:00:00.000Z',
      engineId: 'approved-local-engine',
      engineVersion: '1.0',
    });

    expect(result.outcomeLabel).toBe(outcomeLabel);
    expect(result.isThreatPositive).toBe(threatPositive);
    expect(result.isCompleted).toBe(true);
  });

  it('never presents no-known-threat as proof of safety', () => {
    const result = presentFileAnalysisResult({
      outcome: 'no_known_threat_found',
      lifecycle: 'completed',
      explanation: 'The file is safe.',
      completedAt: '2026-11-29T10:00:00.000Z',
      engineId: null,
      engineVersion: null,
    });

    expect(result.explanation).toBe(
      'No known threat was found. This is not a guarantee that the file is safe.',
    );
  });

  it.each<AnalysisLifecycle>([
    'queued',
    'analyzing',
    'completed',
    'cancelled',
    'interrupted',
    'failed',
  ])('keeps the %s lifecycle distinct', (lifecycle) => {
    const result = presentFileAnalysisResult({
      outcome: 'could_not_decide',
      lifecycle,
      explanation: 'No reliable verdict is available.',
      completedAt: null,
      engineId: null,
      engineVersion: null,
    });

    expect(result.lifecycleLabel.toLowerCase()).toBe(lifecycle);
    expect(result.isCompleted).toBe(lifecycle === 'completed');
  });
});
