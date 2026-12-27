import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

const C = {
  navy: '#192D47',
  blue: '#0662D0',
  pale: '#E5F0FF',
  bg: '#F7FAFE',
  text: '#172B49',
  muted: '#4C6286',
  border: '#E0EAF6',
  white: '#FFFFFF',
  red: '#FF5559',
  green: '#20B477',
};

function Sidebar({ onNavigate }: { onNavigate: (page: string) => void }) {
  const items = [{ label: 'Home', icon: 'home' as const }];
  return (
    <View style={s.sidebar}>
      <View style={s.brand}>
        <MaterialCommunityIcons name="shield-check" size={39} color={C.blue} />
        <Text style={s.brandText}>
          Zero<Text style={{ color: '#8EC5FF' }}>Deck</Text>
        </Text>
      </View>
      <View style={s.navList}>
        {items.map((item) => (
          <Pressable
            accessibilityRole="button"
            key={item.label}
            onPress={() => onNavigate(item.label)}
            style={s.navItem}
          >
            <Feather name={item.icon} size={21} color="#D4E0F0" />
            <Text style={s.navText}>{item.label}</Text>
          </Pressable>
        ))}
      </View>
      <View style={s.privacy}>
        <MaterialCommunityIcons name="shield-check-outline" size={26} color="#75B8FF" />
        <View style={{ flex: 1 }}>
          <Text style={s.privacyTitle}>Files stay on your device.</Text>
          <Text style={s.privacyCopy}>We don't upload your files without your permission.</Text>
        </View>
      </View>
    </View>
  );
}

type SelectedFileMetadata = { name: string; sizeBytes: number; declaredType: string };
type Props = {
  onBrowse?: () => Promise<SelectedFileMetadata | null>;
  onContinue?: (file: SelectedFileMetadata) => void;
  onBackHome?: () => void;
  onOpenAccount?: (() => void) | undefined;
};

export default function SecurityScannerFileSelectionScreen({
  onBrowse,
  onContinue,
  onBackHome,
  onOpenAccount,
}: Props) {
  const { width } = useWindowDimensions();
  const desktop = width >= 1000;
  const [deviceFile, setDeviceFile] = useState<SelectedFileMetadata | null>(null);
  const [message, setMessage] = useState('');
  const chosen = deviceFile?.name;

  const browse = async () => {
    try {
      const result = await onBrowse?.();
      if (result) {
        setDeviceFile(result);
        setMessage(`Selected ${result.name}. No file contents have been read.`);
      } else {
        setMessage('File selection was cancelled. No file contents were read.');
      }
    } catch (error) {
      const reason =
        typeof error === 'object' && error !== null && 'reason' in error
          ? String((error as { reason?: unknown }).reason)
          : '';
      if (reason === 'unavailable') {
        setMessage('File access is unavailable or was revoked. Select the file again.');
      } else if (reason === 'unreadable') {
        setMessage('The selected file could not be read. No file content was uploaded.');
      } else if (reason === 'changed') {
        setMessage('The selected file changed after selection. Select it again.');
      } else if (error instanceof Error) {
        setMessage(error.message);
      } else {
        setMessage('File access is unavailable. Check permissions and select the file again.');
      }
    }
  };

  const navigate = (page: string) => {
    if (page === 'Home') onBackHome?.();
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <View style={s.app}>
        {desktop && <Sidebar onNavigate={navigate} />}
        <View style={s.content}>
          <View style={s.topbar}>
            {!desktop && (
              <Text style={s.mobileBrand}>
                Zero<Text style={{ color: '#0662D0' }}>Deck</Text>
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Account"
              onPress={onOpenAccount}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 }}
            >
              <Feather name="user" size={20} color={C.navy} />
              <Text style={s.user}>Account</Text>
            </Pressable>
          </View>
          <ScrollView contentContainerStyle={[s.page, !desktop && s.pageMobile]}>
            <Pressable accessibilityRole="button" onPress={onBackHome} style={s.back}>
              <Feather name="arrow-left" size={20} color={C.blue} />
              <Text style={s.backText}>Back to Home</Text>
            </Pressable>

            <View style={s.intro}>
              <View style={s.heroIcon}>
                <MaterialCommunityIcons
                  name="file-document-check-outline"
                  size={72}
                  color={C.blue}
                />
              </View>
              <Text accessibilityRole="header" style={s.heading}>
                Choose a file to review
              </Text>
              <Text style={s.subtitle}>
                Select one file. It is checked on this device and is not uploaded.
              </Text>
            </View>

            {!!message && (
              <View style={s.message} accessibilityLiveRegion="polite">
                <Feather name="info" size={17} color={C.muted} />
                <Text style={s.messageText}>{message}</Text>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Dismiss message"
                  onPress={() => setMessage('')}
                  style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Feather name="x" size={16} color={C.muted} />
                </Pressable>
              </View>
            )}

            <View style={s.panel}>
              {!!chosen && (
                <View style={s.chosen}>
                  <Feather name="check-circle" size={16} color={C.green} />
                  <Text numberOfLines={1} style={s.chosenText}>
                    Selected: {chosen}
                  </Text>
                </View>
              )}
              {deviceFile ? (
                <Text style={s.fileMeta}>
                  {deviceFile.sizeBytes} bytes · {deviceFile.declaredType}
                </Text>
              ) : null}

              <View style={s.actions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Scan this file"
                  style={[s.scanButton, !deviceFile && { opacity: 0.55 }]}
                  disabled={!deviceFile}
                  onPress={() =>
                    deviceFile
                      ? onContinue?.(deviceFile)
                      : setMessage('Select a file from your device first.')
                  }
                >
                  <Text style={s.scanText}>Scan this file</Text>
                  <Feather name="arrow-right" size={19} color={C.white} />
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Browse device"
                  style={s.browseButton}
                  onPress={browse}
                >
                  <Feather name="folder" size={17} color={C.blue} />
                  <Text style={s.browseText}>Browse device</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Cancel"
                  style={s.cancelButton}
                  onPress={() => navigate('Home')}
                >
                  <Text style={s.cancelText}>Cancel</Text>
                </Pressable>
              </View>
            </View>

            <View style={s.info}>
              <Feather name="info" size={17} color="#6688B8" />
              <Text style={s.infoText}>
                If you can’t find your file, make sure you have the right permission to access it.
                If the file can’t be read, you’ll see an error message.
              </Text>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  fileMeta: { color: C.muted, fontSize: 12, paddingHorizontal: 18, paddingBottom: 10 },
  safe: { flex: 1, backgroundColor: C.bg },
  app: { flex: 1, flexDirection: 'row', backgroundColor: C.bg },
  sidebar: {
    width: 280,
    backgroundColor: C.navy,
    paddingHorizontal: 16,
    paddingTop: 15,
    paddingBottom: 22,
  },
  brand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 8,
    paddingBottom: 22,
    borderBottomWidth: 1,
    borderBottomColor: '#263D58',
  },
  brandText: { color: C.white, fontSize: 21, fontWeight: '800' },
  navList: { marginTop: 10, gap: 7 },
  navItem: {
    minHeight: 45,
    borderRadius: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  navText: { color: '#F0F5FC', fontSize: 15, flex: 1 },
  badge: {
    minWidth: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: C.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeText: { color: C.white, fontSize: 12, fontWeight: '700' },
  privacy: {
    marginTop: 'auto',
    borderTopWidth: 1,
    borderTopColor: '#314660',
    paddingTop: 18,
    flexDirection: 'row',
    gap: 12,
  },
  privacyTitle: { color: C.white, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  privacyCopy: { color: '#CBD7E8', fontSize: 11, lineHeight: 17, marginTop: 5 },
  content: { flex: 1, minWidth: 0 },
  topbar: {
    height: 62,
    backgroundColor: C.white,
    borderBottomWidth: 1,
    borderBottomColor: '#E8EEF6',
    paddingHorizontal: 28,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    gap: 10,
  },
  mobileBrand: { color: C.text, fontSize: 14, fontWeight: '800', marginRight: 'auto' },
  user: { color: C.text, fontSize: 14 },
  page: { paddingHorizontal: 44, paddingTop: 26, paddingBottom: 40, flexGrow: 1 },
  pageMobile: { paddingHorizontal: 16, paddingTop: 20 },
  back: {
    minHeight: 48,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  backText: { color: C.blue, fontSize: 13 },
  intro: { alignItems: 'center', marginBottom: 26 },
  heroIcon: {
    width: 102,
    height: 102,
    borderRadius: 30,
    backgroundColor: '#E6F1FF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  heading: { color: C.text, fontSize: 33, lineHeight: 40, fontWeight: '800', textAlign: 'center' },
  subtitle: { color: C.muted, fontSize: 15, lineHeight: 25, textAlign: 'center', marginTop: 7 },
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 12,
    backgroundColor: '#EFF6FF',
    borderColor: '#D9E9FF',
    borderWidth: 1,
    borderRadius: 9,
    marginBottom: 12,
  },
  messageText: { flex: 1, color: C.text, fontSize: 12, lineHeight: 18 },
  panel: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 11,
    paddingBottom: 14,
    overflow: 'hidden',
  },
  chosen: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    marginHorizontal: 24,
    marginTop: 12,
  },
  chosenText: { flex: 1, color: C.muted, fontSize: 12 },
  actions: { paddingHorizontal: 22, paddingTop: 16, alignItems: 'stretch' },
  scanButton: {
    minHeight: 47,
    borderRadius: 9,
    backgroundColor: C.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  scanText: { color: C.white, fontSize: 14, fontWeight: '700' },
  browseButton: {
    marginTop: 8,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  browseText: { color: C.blue, fontSize: 13, fontWeight: '600' },
  cancelButton: { minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: C.blue, fontSize: 13 },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 22,
    paddingVertical: 15,
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: '#D9E9FF',
    borderRadius: 9,
    backgroundColor: '#EFF6FF',
  },
  infoText: { flex: 1, color: '#4C6286', fontSize: 12, lineHeight: 19 },
});
