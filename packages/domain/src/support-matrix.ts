// ZeroDeck MVP-01 file support matrix (Outcome 4.6).
// Single source of truth for which files the product accepts for local analysis.
// Nothing here is a safety verdict: an accepted file is only *eligible* for analysis;
// an unaccepted file is refused (fail-closed) and is never treated as clean.

export type FileSupportStatus = 'supported' | 'not_evaluated' | 'unsupported';

/** Maximum accepted file size: 25 MB. */
export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

/** MVP-accepted file extensions (lowercase, no leading dot). */
export const SUPPORTED_FILE_EXTENSIONS: readonly string[] = [
  // Documents
  'pdf',
  'docx',
  'xlsx',
  'pptx',
  'txt',
  'csv',
  // Images
  'png',
  'jpg',
  'jpeg',
  'gif',
  'webp',
  // Archives
  'zip',
];

const supportedExtensions = new Set(SUPPORTED_FILE_EXTENSIONS);

export interface FileSupportInput {
  name: string;
  size: number;
  type?: string;
}

export interface FileSupportResult {
  supportStatus: FileSupportStatus;
  reason: string;
}

function extensionOf(name: string): string {
  const dot = name.lastIndexOf('.');
  if (dot < 0 || dot === name.length - 1) return '';
  return name.slice(dot + 1).toLowerCase();
}

/**
 * Decide whether a selected file is eligible for local analysis.
 * - supported: accepted type and within the size limit.
 * - unsupported: explicitly refused (over the size limit).
 * - not_evaluated: no assessment for this type; refused, never treated as clean.
 */
export function evaluateFileSupport(input: FileSupportInput): FileSupportResult {
  const size = Number.isFinite(input.size) && input.size >= 0 ? input.size : 0;

  if (size > MAX_FILE_SIZE_BYTES) {
    return {
      supportStatus: 'unsupported',
      reason: `File exceeds the ${MAX_FILE_SIZE_BYTES} byte (25 MB) limit.`,
    };
  }

  const ext = extensionOf(input.name);
  if (supportedExtensions.has(ext)) {
    return {
      supportStatus: 'supported',
      reason: `File type .${ext} is supported for local analysis.`,
    };
  }

  return {
    supportStatus: 'not_evaluated',
    reason:
      'No assessment is available for this file type; it cannot be analysed and is not treated as clean.',
  };
}
