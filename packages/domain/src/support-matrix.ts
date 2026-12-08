// ZeroDeck MVP-01 file support matrix (Outcome 4.6).
// Single source of truth for which files the product accepts for local analysis.
// Nothing here is a safety verdict: an accepted file is only *eligible* for analysis;
// an unaccepted file is refused (fail-closed) and is never treated as clean.

export type FileSupportStatus = 'supported' | 'not_evaluated' | 'unsupported';

/** Maximum accepted file size: 25 MB. */
export const MAX_FILE_SIZE_BYTES = 25 * 1024 * 1024;

/**
 * Accepted extensions and the MIME types that may stand in for them when a
 * content provider reports a display name without an extension.
 *
 * Keeping one map prevents the extension list and the MIME fallback from drifting.
 * The extension remains the primary signal; MIME is only a fallback for a name
 * with no extension at all (see evaluateFileSupport).
 */
const MIME_TYPES_BY_EXTENSION = {
  // Documents
  pdf: ['application/pdf'],
  docx: ['application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
  xlsx: ['application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'],
  pptx: ['application/vnd.openxmlformats-officedocument.presentationml.presentation'],
  txt: ['text/plain'],
  csv: ['text/csv', 'application/csv'],
  // Images
  png: ['image/png'],
  jpg: ['image/jpeg'],
  jpeg: ['image/jpeg'],
  gif: ['image/gif'],
  webp: ['image/webp'],
  // Archives
  zip: ['application/zip'],
} as const satisfies Record<string, readonly string[]>;

/** MVP-accepted file extensions (lowercase, no leading dot). */
export const SUPPORTED_FILE_EXTENSIONS: readonly string[] = Object.freeze(
  Object.keys(MIME_TYPES_BY_EXTENSION),
);

/** MIME types accepted as a fallback when a file name has no extension. */
export const SUPPORTED_FILE_MIME_TYPES: readonly string[] = Object.freeze(
  Array.from(new Set(Object.values(MIME_TYPES_BY_EXTENSION).flat())),
);

const supportedExtensions = new Set(SUPPORTED_FILE_EXTENSIONS);
const supportedMimeTypes = new Set(SUPPORTED_FILE_MIME_TYPES);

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

function normalizedMimeType(type: string | undefined): string {
  if (!type) return '';
  return type.split(';')[0]?.trim().toLowerCase() ?? '';
}

/**
 * Decide whether a selected file is eligible for local analysis.
 * - supported: accepted type and within the size limit.
 * - unsupported: explicitly refused (over the size limit).
 * - not_evaluated: no assessment for this type; refused, never treated as clean.
 *
 * The extension is authoritative. A MIME type is used only when the selected
 * name has no extension, because Android content providers can return a display
 * name without one. An explicit unknown extension (for example `.exe`) stays
 * refused even if a provider reports a supported MIME type.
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

  const mimeType = normalizedMimeType(input.type);
  if (ext === '' && supportedMimeTypes.has(mimeType)) {
    return {
      supportStatus: 'supported',
      reason: `File type ${mimeType} is supported for local analysis.`,
    };
  }

  return {
    supportStatus: 'not_evaluated',
    reason:
      'No assessment is available for this file type; it cannot be analysed and is not treated as clean.',
  };
}
