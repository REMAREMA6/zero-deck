import { describe, expect, it } from 'vitest';
import {
  MAX_FILE_SIZE_BYTES,
  SUPPORTED_FILE_EXTENSIONS,
  SUPPORTED_FILE_MIME_TYPES,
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

  it('returns not_evaluated for a file with no extension and no MIME type', () => {
    const result = evaluateFileSupport({ name: 'noextension', size: 10 });
    expect(result.supportStatus).toBe('not_evaluated');
  });

  it.each(SUPPORTED_FILE_MIME_TYPES)('accepts an extensionless file with MIME type %s', (type) => {
    const result = evaluateFileSupport({ name: 'msf:1000000018', size: 6487, type });
    expect(result.supportStatus).toBe('supported');
  });

  it('normalizes MIME case and parameters for an extensionless file', () => {
    expect(
      evaluateFileSupport({
        name: 'provider-document',
        size: 6487,
        type: 'Application/PDF; charset=binary',
      }).supportStatus,
    ).toBe('supported');
  });

  it('does not let a MIME type override an explicit unknown extension', () => {
    const result = evaluateFileSupport({
      name: 'sample.exe',
      size: 6487,
      type: 'application/pdf',
    });
    expect(result.supportStatus).toBe('not_evaluated');
  });

  it('returns not_evaluated for an extensionless file with an unknown MIME type', () => {
    const result = evaluateFileSupport({
      name: 'provider-document',
      size: 6487,
      type: 'application/octet-stream',
    });
    expect(result.supportStatus).toBe('not_evaluated');
  });

  it('still enforces the size limit when MIME fallback applies', () => {
    const result = evaluateFileSupport({
      name: 'provider-document',
      size: MAX_FILE_SIZE_BYTES + 1,
      type: 'application/pdf',
    });
    expect(result.supportStatus).toBe('unsupported');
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
