import React from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';

const C = {
  navy: '#192D47',
  blue: '#0662D0',
  pale: '#E8F2FF',
  bg: '#F7FAFE',
  text: '#172B49',
  muted: '#4C6286',
  border: '#E0EAF6',
  white: '#FFFFFF',
  red: '#FF5559',
};

type Props = {
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  progress?: number;
  onCancel?: () => void;
  onBackHome?: () => void;
  onOpenAccount?: (() => void) | undefined;
};

export default function SecurityScannerScanProgressScreen({
  fileName = 'Selected file',
  fileType = 'File type not reported',
  fileSize = 'Size not reported',
  onCancel,
  onBackHome,
  progress = 0,
  onOpenAccount,
}: Props) {
  const { width } = useWindowDimensions();
  const desktop = width >= 1000;

  const navItems = [{ label: 'Home', icon: 'home' as const }];

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <View style={s.app}>
        {desktop && (
          <View style={s.sidebar}>
            <View style={s.brand}>
              <MaterialCommunityIcons name="shield-check" size={39} color={C.blue} />
              <Text style={s.brandText}>
                Zero<Text style={s.brandAccent}>Deck</Text>
              </Text>
            </View>
            {navItems.map((item) => (
              <Pressable
                accessibilityRole="button"
                key={item.label}
                onPress={() => item.label === 'Home' && onBackHome?.()}
                style={s.navItem}
              >
                <Feather name={item.icon} size={21} color="#D4E0F0" />
                <Text style={s.navText}>{item.label}</Text>
                {}
              </Pressable>
            ))}
            <View style={s.privacy}>
              <MaterialCommunityIcons name="shield-check-outline" size={26} color="#75B8FF" />
              <View style={{ flex: 1 }}>
                <Text style={s.privacyTitle}>Files stay on your device.</Text>
                <Text style={s.privacyCopy}>
                  We don't upload your files without your permission.
                </Text>
              </View>
            </View>
          </View>
        )}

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

            <View style={s.fileHeader}>
              <View style={s.pdfBox}>
                <MaterialCommunityIcons name="file-outline" size={44} color="#0662D0" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={s.fileName}>{fileName}</Text>
                <Text style={s.fileDetails}>
                  {fileType} • {fileSize}
                </Text>
              </View>
            </View>

            <View style={s.card}>
              <View style={s.progressCircle}>
                <View style={s.circleInner}>
                  <MaterialCommunityIcons name="shield-search" size={65} color={C.blue} />
                </View>
              </View>
              <Text accessibilityRole="header" style={s.title}>
                Scanning on this device
              </Text>
              <Text style={s.description}>
                Comparing this file with known malware. The file is not uploaded.
              </Text>
              <View
                style={s.track}
                accessibilityRole="progressbar"
                accessibilityLabel="Scan progress"
                accessibilityValue={{ min: 0, max: 100, now: progress }}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={progress}
              >
                <View style={[s.fill, { width: `${progress}%` }]} />
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Cancel scan"
                onPress={onCancel}
                style={s.cancelButton}
              >
                <Text style={s.cancelText}>Cancel scan</Text>
              </Pressable>
            </View>

            <View style={s.info}>
              <View style={s.infoIcon}>
                <Feather name="info" size={21} color={C.white} />
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <Text style={s.infoTitle}>Your file stays private.</Text>
                <Text style={s.infoText}>The selected file remains on this device.</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </View>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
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
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#263D58',
  },
  brandText: { color: C.white, fontSize: 21, fontWeight: '800' },
  brandAccent: { color: '#8EC5FF' },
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
  backText: { color: C.blue, fontSize: 13, fontWeight: '500' },
  fileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
    marginTop: 26,
    marginBottom: 32,
    paddingHorizontal: 16,
  },
  pdfBox: {
    width: 70,
    height: 74,
    borderRadius: 15,
    backgroundColor: C.pale,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: { color: C.text, fontSize: 25, lineHeight: 31, fontWeight: '800' },
  fileDetails: { color: C.muted, fontSize: 18, marginTop: 3 },
  card: {
    minHeight: 504,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 11,
    alignItems: 'center',
    paddingHorizontal: 28,
    paddingTop: 46,
    paddingBottom: 42,
  },
  progressCircle: {
    width: 128,
    height: 128,
    borderRadius: 64,
    borderWidth: 4,
    borderColor: '#DDEBFF',
    borderTopColor: '#DDEBFF',
    borderRightColor: '#DDEBFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 29,
  },
  circleInner: {
    width: 108,
    height: 108,
    borderRadius: 54,
    backgroundColor: '#F0F6FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: { color: C.text, fontSize: 29, lineHeight: 36, fontWeight: '800', textAlign: 'center' },
  description: { color: C.muted, fontSize: 18, lineHeight: 28, textAlign: 'center', marginTop: 10 },
  track: {
    width: '64%',
    maxWidth: 680,
    minWidth: 230,
    height: 9,
    borderRadius: 6,
    backgroundColor: '#E0E9F7',
    overflow: 'hidden',
    marginTop: 37,
  },
  fill: { height: '100%', backgroundColor: C.blue, borderRadius: 6 },
  cancelButton: {
    marginTop: 59,
    width: 192,
    minHeight: 46,
    borderRadius: 9,
    borderWidth: 1.5,
    borderColor: '#80B5FF',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.white,
  },
  cancelText: { color: C.blue, fontSize: 15, fontWeight: '600' },
  info: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 26,
    marginTop: 26,
    paddingVertical: 20,
    paddingHorizontal: 26,
    borderWidth: 1,
    borderColor: '#D9E9FF',
    borderRadius: 10,
    backgroundColor: '#EFF6FF',
  },
  infoIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#6595D8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoTitle: { color: '#4C6286', fontSize: 14, fontWeight: '700' },
  infoText: { color: '#4C6286', fontSize: 14 },
});
