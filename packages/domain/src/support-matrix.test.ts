import { describe, expect, it } from 'vitest';
import {
  MAX_FILE_SIZE_BYTES,
  SUPPORTED_FILE_EXTENSIONS,
  evaluateFileSupport,
} from './support-matrix.js';

describe('evaluateFileSupport', () => {
  it.each(SUPPORTED_FILE_EXTENSIONS)('accepts .%s within the size limit', (ext) => {
    const result = evaluateFileSupport({ name: `sample.${ext}`, size: 1024 });
    expect(result.supportStatus).toBe('supported');
  });

  it('accepts a file exactly at the size limit', () => {
    const result = evaluateFileSupport({ name: 'sample.pdf', size: MAX_FILE_SIZE_BYTES });
    expect(result.supportStatus).toBe('supported');
  });

  it('refuses a file over the size limit as unsupported', () => {
    const result = evaluateFileSupport({ name: 'sample.pdf', size: MAX_FILE_SIZE_BYTES + 1 });
    expect(result.supportStatus).toBe('unsupported');
  });

  it('returns not_evaluated for an unknown extension (never clean)', () => {
    const result = evaluateFileSupport({ name: 'sample.exe', size: 2048 });
    expect(result.supportStatus).toBe('not_evaluated');
  });

  it('returns not_evaluated for a file with no extension', () => {
    const result = evaluateFileSupport({ name: 'noextension', size: 10 });
    expect(result.supportStatus).toBe('not_evaluated');
  });

  it('is case-insensitive on the extension', () => {
    expect(evaluateFileSupport({ name: 'REPORT.PDF', size: 10 }).supportStatus).toBe('supported');
  });

  it('treats a negative/NaN size as zero (still type-checked)', () => {
    expect(evaluateFileSupport({ name: 'x.pdf', size: -5 }).supportStatus).toBe('supported');
    expect(evaluateFileSupport({ name: 'x.exe', size: Number.NaN }).supportStatus).toBe(
      'not_evaluated',
    );
  });
});
