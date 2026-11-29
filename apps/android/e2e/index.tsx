import { registerRootComponent } from 'expo';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  SecurityScannerFlow,
  type SelectedFileForScreen,
  type UrlCheckUiResult,
} from '@zerodeck/ui-screens';
import { createElement } from 'react';

async function browseFile(): Promise<SelectedFileForScreen> {
  return {
    name: 'zerodeck-native-e2e-fixture.txt',
    sizeBytes: 42,
    declaredType: 'text/plain',
  };
}

async function checkUrl(_url: string, consent: boolean): Promise<UrlCheckUiResult> {
  if (!consent) {
    return {
      status: 'blocked',
      explanation: 'No request was sent because explicit URL-sharing consent was not granted.',
    };
  }

  return {
    status: 'unavailable',
    explanation: 'No production website reputation provider is configured in this test build.',
  };
}

function AndroidScreenFlowE2E() {
  return createElement(
    SafeAreaProvider,
    null,
    createElement(SecurityScannerFlow, {
      onBrowseFile: browseFile,
      onCheckUrl: checkUrl,
    }),
  );
}

registerRootComponent(AndroidScreenFlowE2E);
