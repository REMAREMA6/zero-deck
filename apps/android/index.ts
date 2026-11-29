import { registerRootComponent } from 'expo';
import App from './App';

if (process.env.EXPO_PUBLIC_ZD_ANDROID_E2E === '1') {
  const AndroidScreenFlowE2E = require('./e2e/AndroidScreenFlowE2E').default;
  registerRootComponent(AndroidScreenFlowE2E);
} else {
  registerRootComponent(App);
}
