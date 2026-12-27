import { md5 } from '@noble/hashes/legacy.js';
import { sha256 } from '@noble/hashes/sha2.js';
import { bytesToHex } from '@noble/hashes/utils.js';
import {
  createAnalysisFailureResult,
  runLocalFileAnalysis,
  type FileAnalysisResult,
  type LocalAnalysisEnginePort,
} from './index.js';

/** Largest file the on-device engine reads into memory. */
export const MAX_SCAN_BYTES = 100 * 1024 * 1024;

export interface SignatureManifest {
  builtAt: string;
  count: number;
  /** SHA-256 of each shard file, keyed by "<algorithm>/<two hex characters>". */
  shards: Record<string, string>;
}

/** The industry-standard antivirus test file (EICAR), so anyone can prove detection safely. */
const EICAR_SHA256 = '275a021bbfb6489e54d471899f7db9d1663fc695ec2fe2a2c4538aabf651fd0f';

/**
 * Matches a file's fingerprints against known-malware hash signatures.
 * Only the first two characters of a fingerprint decide what is downloaded,
 * so neither the file nor its full fingerprint leaves the device.
 */
export function createSignatureEngine(options: {
  baseUrl: string;
  fetch?: typeof fetch;
}): LocalAnalysisEnginePort {
  const request = options.fetch ?? ((input, init) => fetch(input, init));
  const base = options.baseUrl.replace(/\/+$/, '');

  async function text(path: string, signal: AbortSignal | undefined): Promise<string> {
    const response = await request(`${base}/${path}`, signal ? { signal } : {});
    if (!response.ok) throw new Error(`Signature download failed (${response.status})`);
    return response.text();
  }

  return {
    supportsCancellation: true,
    supportsProgress: true,
    async analyze({ bytes, signal, onProgress }) {
      const step = (completed: number) => onProgress?.({ completed, total: 4, unit: 'step' });
      step(0);
      const manifest = JSON.parse(await text('manifest.json', signal)) as SignatureManifest;
      if (!manifest.builtAt || !(manifest.count > 0) || !manifest.shards) {
        throw new Error('The signature list is not usable.');
      }
      step(1);
      const digests = { sha256: bytesToHex(sha256(bytes)), md5: bytesToHex(md5(bytes)) };
      step(2);

      let match: string | null = digests.sha256 === EICAR_SHA256 ? 'EICAR-Test-File' : null;
      for (const algorithm of ['sha256', 'md5'] as const) {
        if (match) break;
        const digest = digests[algorithm];
        const key = `${algorithm}/${digest.slice(0, 2)}`;
        const expected = manifest.shards[key];
        if (!expected) continue;
        const shard = await text(`${key}.txt`, signal);
        if (bytesToHex(sha256(new TextEncoder().encode(shard))) !== expected) {
          throw new Error('The signature list failed its integrity check.');
        }
        for (const line of shard.split('\n')) {
          const [hash, size, name] = line.split(':');
          if (hash === digest && (size === '*' || Number(size) === bytes.byteLength)) {
            match = name ?? 'Known malware';
            break;
          }
        }
        step(algorithm === 'sha256' ? 3 : 4);
      }
      step(4);

      const engineVersion = `signatures ${manifest.builtAt.slice(0, 10)}`;
      return match
        ? {
            outcome: 'confirmed_threat',
            explanation: `This file matches a known threat: ${match}.`,
            engineId: 'ZeroDeck signature match',
            engineVersion,
          }
        : {
            outcome: 'no_known_threat_found',
            explanation: 'No known threat was found.',
            engineId: 'ZeroDeck signature match',
            engineVersion,
          };
    },
  };
}

/** Reads a user-selected file and analyses it on this device. */
export async function analyzeSelectedFile(
  file: { sizeBytes: number; readBytes(): Promise<Uint8Array> },
  engine: LocalAnalysisEnginePort,
  signal?: AbortSignal,
  onPercent?: (percent: number) => void,
): Promise<FileAnalysisResult> {
  if (file.sizeBytes > MAX_SCAN_BYTES) {
    return {
      ...createAnalysisFailureResult(),
      explanation: 'This file is larger than 100 MB, so it was not scanned.',
    };
  }
  let bytes: Uint8Array;
  try {
    bytes = await file.readBytes();
  } catch {
    return {
      ...createAnalysisFailureResult(),
      explanation: 'The file could not be read. Select it again.',
    };
  }
  try {
    return await runLocalFileAnalysis(engine, bytes, undefined, signal, {
      onProgress: ({ completed, total }) => onPercent?.(Math.round((completed / total) * 100)),
    });
  } finally {
    bytes.fill(0);
  }
}
