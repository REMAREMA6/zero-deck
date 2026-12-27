'use client';

import '../../src/rn-web/native-globals';

import { useCallback, useEffect, useRef, useState, type ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import type {
  FileAnalysisPresentationInput,
  QuarantineControls,
  SelectedFileForScreen,
  UrlCheckUiResult,
} from '@zerodeck/ui-screens';
import {
  analyzeSelectedFile,
  createAnalysisFailureResult,
  createQuarantine,
  createSignatureEngine,
  MAX_SCAN_BYTES,
} from '@zerodeck/domain';
import ScreenLoader from '../../src/rn-web/ScreenLoader';
import { createWebFileAccessHandle, type SelectedWebFile } from '../../lib/file-selection';
import { downloadFile, webQuarantineKey, webQuarantineStore } from '../../lib/quarantine-store';

const signatureEngine = createSignatureEngine({
  baseUrl:
    process.env.NEXT_PUBLIC_SIGNATURES_URL ??
    'https://raw.githubusercontent.com/REMAREMA6/zero-deck/signature-data',
});

const quarantine = createQuarantine({
  store: webQuarantineStore,
  key: webQuarantineKey,
  engine: signatureEngine,
  randomBytes: (length) => crypto.getRandomValues(new Uint8Array(length)),
});

type FlowProps = {
  quarantine: QuarantineControls;
  onBrowseFile: () => Promise<SelectedFileForScreen | null>;
  onCheckUrl: (url: string, consent: boolean) => Promise<UrlCheckUiResult>;
  onAnalyzeFile: (
    signal: AbortSignal,
    onPercent: (percent: number) => void,
  ) => Promise<FileAnalysisPresentationInput>;
  onOpenAccount: () => void;
};

const URL_VERDICTS = ['known_threat', 'suspicious', 'no_match', 'inconclusive'] as const;

export default function SecurityWorkspacePage() {
  const router = useRouter();
  const fileInput = useRef<HTMLInputElement>(null);
  const pendingBrowse = useRef<((file: SelectedFileForScreen | null) => void) | null>(null);
  const selected = useRef<SelectedWebFile | null>(null);
  const [access, setAccess] = useState<'checking' | 'ready' | 'unavailable'>('checking');
  const [accessMessage, setAccessMessage] = useState('Checking your ZeroDeck session…');

  const loadScreen = useCallback(async () => {
    const screens = await import('@zerodeck/ui-screens');
    return { default: screens.SecurityScannerFlow };
  }, []);

  useEffect(() => {
    let active = true;
    async function verifySession() {
      try {
        const response = await fetch('/api/session', { cache: 'no-store' });
        if (response.status === 401) {
          router.replace('/login');
          return;
        }
        if (!response.ok) {
          if (active) {
            setAccess('unavailable');
            setAccessMessage(
              'Your session could not be verified. No security action is available.',
            );
          }
          return;
        }
        if (active) setAccess('ready');
      } catch {
        if (active) {
          setAccess('unavailable');
          setAccessMessage(
            'The account service could not be reached. No security action is available.',
          );
        }
      }
    }
    void verifySession();
    return () => {
      active = false;
    };
  }, [router]);

  useEffect(() => {
    const input = fileInput.current;
    if (!input) return;
    const handleCancel = () => {
      pendingBrowse.current?.(null);
      pendingBrowse.current = null;
    };
    input.addEventListener('cancel', handleCancel);
    return () => input.removeEventListener('cancel', handleCancel);
  }, []);

  const browseFile = useCallback(
    () =>
      new Promise<SelectedFileForScreen | null>((resolve) => {
        const input = fileInput.current;
        if (!input) {
          resolve(null);
          return;
        }
        pendingBrowse.current = resolve;
        input.value = '';
        input.click();
      }),
    [],
  );

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.item(0) ?? null;
    const metadata = file ? createWebFileAccessHandle(file) : null;
    selected.current = metadata;
    pendingBrowse.current?.(metadata);
    pendingBrowse.current = null;
  }

  const analyzeFile = useCallback(
    async (signal: AbortSignal, onPercent: (percent: number) => void) =>
      selected.current
        ? analyzeSelectedFile(selected.current, signatureEngine, signal, onPercent)
        : createAnalysisFailureResult(),
    [],
  );

  const checkUrl = useCallback(async (url: string, consent: boolean): Promise<UrlCheckUiResult> => {
    if (!consent) {
      return {
        status: 'blocked',
        explanation: 'No request was sent because explicit URL-sharing consent was not granted.',
      };
    }
    try {
      const response = await fetch('/api/url-checks', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ url, consent }),
      });
      const payload = await response.json().catch(() => null);
      if (response.status === 401) {
        return {
          status: 'blocked',
          explanation:
            'Your session is no longer authorized. Sign in again before checking a website.',
        };
      }
      if (response.status === 403) {
        return {
          status: 'blocked',
          explanation: payload?.error?.message ?? 'This account is not eligible to check websites.',
        };
      }
      if (response.status === 409) {
        return {
          status: 'cancelled',
          explanation:
            payload?.error?.message ?? 'The check was cancelled after authorization changed.',
        };
      }
      if (
        response.ok &&
        URL_VERDICTS.includes(payload?.verdict) &&
        typeof payload?.explanation === 'string'
      ) {
        return {
          status: 'completed',
          verdict: payload.verdict,
          explanation: payload.explanation,
        };
      }
      return {
        status: 'unavailable',
        explanation:
          typeof payload?.error?.message === 'string'
            ? payload.error.message
            : 'The website-check service did not return an available result.',
      };
    } catch {
      return {
        status: 'unavailable',
        explanation:
          'The website-check service could not be reached. No completed result is available.',
      };
    }
  }, []);

  const quarantineControls: QuarantineControls = {
    list: () => quarantine.list(),
    restoreLabel: 'Restore to downloads',
    async addScannedFile(reason) {
      const file = selected.current;
      if (!file || file.sizeBytes > MAX_SCAN_BYTES) throw new Error('Choose the file again.');
      const bytes = await file.readBytes();
      await quarantine.add({ name: file.name, declaredType: file.declaredType, bytes }, reason);
    },
    restore: (id) =>
      quarantine.restore(id, async (record, bytes) => downloadFile(record.name, bytes)),
    remove: (id) => quarantine.remove(id),
  };

  const screenProps: FlowProps = {
    quarantine: quarantineControls,
    onBrowseFile: browseFile,
    onCheckUrl: checkUrl,
    onAnalyzeFile: analyzeFile,
    onOpenAccount: () => router.push('/account'),
  };

  if (access !== 'ready') {
    return (
      <main className="shell auth-shell">
        <section className="auth-card" role={access === 'unavailable' ? 'alert' : 'status'}>
          <p className="eyebrow">ZERO DECK · SECURITY WORKSPACE</p>
          <h1>{access === 'checking' ? 'One moment.' : 'Workspace unavailable.'}</h1>
          <p className="auth-copy">{accessMessage}</p>
          {access === 'unavailable' ? (
            <button className="auth-submit" type="button" onClick={() => router.replace('/login')}>
              Return to sign in
            </button>
          ) : null}
        </section>
      </main>
    );
  }

  return (
    <main className="security-workspace-canvas">
      <input
        ref={fileInput}
        type="file"
        aria-label="Choose one file for local review"
        style={{ display: 'none' }}
        onChange={handleFileChange}
      />
      <div className="security-workspace-frame" data-testid="security-workspace-frame">
        <ScreenLoader<FlowProps> load={loadScreen} screenProps={screenProps} />
      </div>
    </main>
  );
}
