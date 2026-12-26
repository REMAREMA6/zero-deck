import { useRef, useState } from 'react';
import { createAnalysisFailureResult, type QuarantineRecord } from '@zerodeck/domain';
import type { FileAnalysisPresentationInput } from './analysis-presentation';
import SecurityScannerDashboard from './SecurityScannerDashboard';
import SecurityScannerFileSelectionScreen from './SecurityScannerFileSelectionScreen';
import SecurityScannerScanProgressScreen from './SecurityScannerScanProgressScreen';
import SecurityScannerResultScreen from './SecurityScannerResultScreen';
import WebsiteLinkScreen from './WebsiteLinkScreen';
import LinkScanResultScreen from './LinkScanResultScreen';
import QuarantineScreen from './QuarantineScreen';
import QuarantineDetailsScreen from './QuarantineDetailsScreen';

export interface SelectedFileForScreen {
  name: string;
  sizeBytes: number;
  declaredType: string;
}

export type UrlCheckVerdict = 'known_threat' | 'suspicious' | 'no_match' | 'inconclusive';

export type UrlCheckUiResult =
  | { status: 'completed'; verdict: UrlCheckVerdict; explanation: string }
  | { status: 'blocked' | 'cancelled' | 'unavailable'; explanation: string };

type Screen =
  | 'dashboard'
  | 'file-selection'
  | 'scan-progress'
  | 'file-result'
  | 'website-link'
  | 'link-result'
  | 'quarantine'
  | 'quarantine-details';

/** Device storage actions. Each rejects with a message that is safe to show. */
export interface QuarantineControls {
  list(): Promise<QuarantineRecord[]>;
  /** Copies the file that was just scanned into quarantine. */
  addScannedFile(reason: string): Promise<void>;
  restore(id: string): Promise<void>;
  remove(id: string): Promise<void>;
  restoreLabel: string;
}

type Props = {
  quarantine: QuarantineControls;
  onBrowseFile: () => Promise<SelectedFileForScreen | null>;
  onCheckUrl: (url: string, consent: boolean) => Promise<UrlCheckUiResult>;
  onOpenAccount?: (() => void) | undefined;
  onAnalyzeFile: (
    signal: AbortSignal,
    onPercent: (percent: number) => void,
  ) => Promise<FileAnalysisPresentationInput>;
};

function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes < 0) return 'Size not reported';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function SecurityScannerFlow({
  quarantine,
  onBrowseFile,
  onCheckUrl,
  onOpenAccount,
  onAnalyzeFile,
}: Props) {
  const [screen, setScreen] = useState<Screen>('dashboard');
  const [analysisResult, setAnalysisResult] = useState(createAnalysisFailureResult);
  const [percent, setPercent] = useState(0);
  const running = useRef<AbortController | null>(null);
  const [selectedFile, setSelectedFile] = useState<SelectedFileForScreen | null>(null);
  const [url, setUrl] = useState('');
  const [urlResult, setUrlResult] = useState<UrlCheckUiResult>({
    status: 'unavailable',
    explanation: 'No website check has been completed.',
  });
  const [checkedAt, setCheckedAt] = useState('Not available');

  const [files, setFiles] = useState<QuarantineRecord[] | null>(null);
  const [viewing, setViewing] = useState<QuarantineRecord | null>(null);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  const explain = (error: unknown) =>
    error instanceof Error ? error.message : 'Quarantine is not available.';

  async function openQuarantine(): Promise<void> {
    setScreen('quarantine');
    setMessage('');
    try {
      setFiles(await quarantine.list());
    } catch (error) {
      setMessage(explain(error));
    }
  }

  async function change(action: () => Promise<void>, done: string): Promise<void> {
    setBusy(true);
    setMessage('Working…');
    try {
      await action();
      setFiles(await quarantine.list());
      setMessage(done);
      setScreen('quarantine');
    } catch (error) {
      setMessage(explain(error));
    }
    setBusy(false);
  }

  const restoreFile = (file: QuarantineRecord) =>
    void change(() => quarantine.restore(file.id), `${file.name} was restored.`);
  const deleteFile = (file: QuarantineRecord) =>
    void change(() => quarantine.remove(file.id), `${file.name} was deleted from quarantine.`);

  async function browseFile(): Promise<SelectedFileForScreen | null> {
    const selected = await onBrowseFile();
    setSelectedFile(selected);
    return selected;
  }

  async function startScan(): Promise<void> {
    running.current?.abort();
    const controller = new AbortController();
    running.current = controller;
    setPercent(0);
    setScreen('scan-progress');
    const result = await onAnalyzeFile(controller.signal, setPercent).catch(
      createAnalysisFailureResult,
    );
    if (controller.signal.aborted) return;
    setAnalysisResult(result);
    setScreen('file-result');
  }

  function stopScan(next: Screen): void {
    running.current?.abort();
    setScreen(next);
  }

  async function checkLink(value: string, consent: boolean): Promise<void> {
    setUrl(value);
    setScreen('link-result');
    if (!consent) {
      setUrlResult({
        status: 'blocked',
        explanation: 'No request was sent because explicit URL-sharing consent was not granted.',
      });
      return;
    }
    setUrlResult({
      status: 'unavailable',
      explanation: 'Submitting the consented URL to the ZeroDeck website-check service.',
    });
    try {
      const result = await onCheckUrl(value, consent);
      setUrlResult(result);
      setCheckedAt(new Date().toLocaleString());
    } catch {
      setUrlResult({
        status: 'unavailable',
        explanation:
          'The website-check service could not be reached. No completed result is available.',
      });
      setCheckedAt(new Date().toLocaleString());
    }
  }

  if (screen === 'file-selection') {
    return (
      <SecurityScannerFileSelectionScreen
        onOpenAccount={onOpenAccount}
        onBrowse={browseFile}
        onContinue={(file) => {
          setSelectedFile(file);
          void startScan();
        }}
        onBackHome={() => setScreen('dashboard')}
      />
    );
  }

  if (screen === 'scan-progress') {
    return (
      <SecurityScannerScanProgressScreen
        onOpenAccount={onOpenAccount}
        fileName={selectedFile?.name ?? 'Selected file'}
        fileType={selectedFile?.declaredType ?? 'File type not reported'}
        fileSize={selectedFile ? formatFileSize(selectedFile.sizeBytes) : 'Size not reported'}
        progress={percent}
        onCancel={() => stopScan('file-selection')}
        onBackHome={() => stopScan('dashboard')}
      />
    );
  }

  if (screen === 'file-result') {
    return (
      <SecurityScannerResultScreen
        onOpenAccount={onOpenAccount}
        fileName={selectedFile?.name ?? 'Selected file'}
        fileType={selectedFile?.declaredType ?? 'File type not reported'}
        fileSize={selectedFile ? formatFileSize(selectedFile.sizeBytes) : 'Size not reported'}
        outcome={analysisResult.outcome}
        lifecycle={analysisResult.lifecycle}
        explanation={analysisResult.explanation}
        completedAt={analysisResult.completedAt}
        engineId={analysisResult.engineId}
        engineVersion={analysisResult.engineVersion}
        onBackHome={() => setScreen('dashboard')}
        onViewQuarantine={() => void openQuarantine()}
        onQuarantine={() => quarantine.addScannedFile(analysisResult.explanation)}
        onScanAnother={() => setScreen('file-selection')}
      />
    );
  }

  if (screen === 'website-link') {
    return (
      <WebsiteLinkScreen
        onOpenAccount={onOpenAccount}
        initialUrl={url}
        onBackHome={() => setScreen('dashboard')}
        onCheckLink={(value, consent) => void checkLink(value, consent)}
      />
    );
  }

  if (screen === 'link-result') {
    return (
      <LinkScanResultScreen
        onOpenAccount={onOpenAccount}
        url={url}
        checkedAt={checkedAt}
        verdict={urlResult.status === 'completed' ? urlResult.verdict : urlResult.status}
        explanation={urlResult.explanation}
        onBackHome={() => setScreen('dashboard')}
        onCheckAnotherLink={() => {
          setUrl('');
          setScreen('website-link');
        }}
      />
    );
  }

  if (screen === 'quarantine') {
    return (
      <QuarantineScreen
        onOpenAccount={onOpenAccount}
        files={files}
        message={message}
        busy={busy}
        restoreLabel={quarantine.restoreLabel}
        onBackHome={() => setScreen('dashboard')}
        onScanFile={() => setScreen('file-selection')}
        onViewDetails={(file) => {
          setViewing(file);
          setMessage('');
          setScreen('quarantine-details');
        }}
        onRestore={restoreFile}
        onDelete={deleteFile}
      />
    );
  }

  if (screen === 'quarantine-details' && viewing) {
    return (
      <QuarantineDetailsScreen
        file={viewing}
        message={message}
        busy={busy}
        restoreLabel={quarantine.restoreLabel}
        onBack={() => setScreen('quarantine')}
        onRestore={restoreFile}
        onDelete={deleteFile}
      />
    );
  }

  return (
    <SecurityScannerDashboard
      onSelectFile={() => setScreen('file-selection')}
      onCheckLink={(value) => {
        setUrl(value);
        setScreen('website-link');
      }}
      onOpenQuarantine={() => void openQuarantine()}
      onOpenAccount={onOpenAccount}
    />
  );
}
