import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  ScrollView,
  StyleSheet,
  StatusBar,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import {
  presentFileAnalysisResult,
  type AnalysisLifecycle,
  type FileAnalysisOutcome,
} from './analysis-presentation';

const C = {
  navy: '#192D47',
  blue: '#0878F9',
  paleBlue: '#EAF3FF',
  bg: '#F7FAFE',
  text: '#172B49',
  muted: '#5E7599',
  border: '#E0EAF6',
  white: '#FFFFFF',
  red: '#F04444',
  paleRed: '#FFF5F5',
  green: '#20A36D',
  paleGreen: '#F0FBF7',
};

type Props = {
  fileName?: string;
  fileType?: string;
  fileSize?: string;
  scanDate?: string;
  scanTime?: string;
  outcome?: FileAnalysisOutcome;
  lifecycle?: AnalysisLifecycle;
  explanation?: string;
  completedAt?: string | null;
  engineId?: string | null;
  engineVersion?: string | null;
  onBackHome?: () => void;
  onViewQuarantine?: () => void;
  onQuarantine?: () => Promise<void>;
  onScanAnother?: () => void;
  onOpenAccount?: (() => void) | undefined;
};

export default function SecurityScannerResultScreen({
  fileName = 'Selected file',
  fileType = 'File type not reported',
  fileSize = 'Size not reported',
  scanDate = 'Not performed',
  scanTime = '',
  outcome = 'could_not_decide',
  lifecycle = 'failed',
  explanation = 'No analysis was performed.',
  completedAt = null,
  engineId = null,
  engineVersion = null,
  onBackHome,
  onViewQuarantine,
  onQuarantine,
  onScanAnother,
  onOpenAccount,
}: Props) {
  const { width } = useWindowDimensions();
  const desktop = width >= 1000;
  const presentation = presentFileAnalysisResult({
    outcome,
    lifecycle,
    explanation,
    completedAt,
    engineId,
    engineVersion,
  });
  const resultDate = completedAt
    ? new Date(completedAt).toLocaleString()
    : scanTime
      ? `${scanDate} • ${scanTime}`
      : scanDate;
  const engineLabel = engineId
    ? `${engineId}${engineVersion ? ` (${engineVersion})` : ''}`
    : 'Not used';

  const [quarantine, setQuarantine] = useState<'none' | 'saving' | 'saved'>('none');
  const [quarantineError, setQuarantineError] = useState('');
  const quarantineNote =
    quarantine === 'saved'
      ? 'An encrypted copy is in quarantine. Your original file was not removed, so delete it yourself.'
      : quarantineError || 'This file has not been quarantined.';

  async function moveToQuarantine(): Promise<void> {
    setQuarantine('saving');
    setQuarantineError('');
    try {
      await onQuarantine?.();
      setQuarantine('saved');
    } catch (error) {
      setQuarantine('none');
      setQuarantineError(error instanceof Error ? error.message : 'Quarantine failed.');
    }
  }

  const navItems = [
    { label: 'Home', icon: 'home' as const },
    { label: 'Quarantine', icon: 'archive' as const },
  ];

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" />
      <View style={s.app}>
        {desktop && (
          <View style={s.sidebar}>
            <View style={s.brand}>
              <MaterialCommunityIcons name="shield-check" size={39} color={C.blue} />
              <Text style={s.brandText}>
                Security <Text style={s.brandAccent}>Scanner</Text>
              </Text>
            </View>
            <View style={s.navList}>
              {navItems.map((item) => (
                <Pressable
                  key={item.label}
                  onPress={() =>
                    item.label === 'Home'
                      ? onBackHome?.()
                      : item.label === 'Quarantine'
                        ? onViewQuarantine?.()
                        : undefined
                  }
                  style={s.navItem}
                >
                  <Feather name={item.icon} size={21} color="#D4E0F0" />
                  <Text style={s.navText}>{item.label}</Text>
                  {}
                </Pressable>
              ))}
            </View>
            <View style={s.privacy}>
              <MaterialCommunityIcons name="shield-check-outline" size={26} color="#75B8FF" />
              <View style={{ flex: 1 }}>
                <Text style={s.privacyTitle}>Files stay on your phone by default.</Text>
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
                🛡 Security <Text style={s.brandAccent}>Scanner</Text>
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Account"
              onPress={onOpenAccount}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <Feather name="user" size={20} color={C.navy} />
              <Text style={s.user}>Account</Text>
              <Feather name="chevron-down" size={16} color="#8CA0BC" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={[s.page, !desktop && s.pageMobile]}>
            <Pressable onPress={onBackHome} style={s.back}>
              <Feather name="arrow-left" size={20} color={C.blue} />
              <Text style={s.backText}>Back to Home</Text>
            </Pressable>
            <Text style={s.pageTitle}>Scan result</Text>
            <Text style={s.pageSubtitle}>
              {presentation.lifecycleLabel}. {presentation.explanation}
            </Text>

            <View style={[s.columns, !desktop && s.columnsMobile]}>
              <View style={[s.mainColumn, !desktop && s.mainColumnMobile]}>
                <View style={s.resultCard}>
                  <View
                    style={[
                      s.threatBanner,
                      presentation.isNoKnownThreat && s.safeThreatBanner,
                      !presentation.isThreatPositive &&
                        !presentation.isNoKnownThreat &&
                        s.neutralThreatBanner,
                    ]}
                  >
                    <View
                      style={[
                        s.alertCircle,
                        presentation.isNoKnownThreat && s.safeAlertCircle,
                        !presentation.isThreatPositive &&
                          !presentation.isNoKnownThreat &&
                          s.neutralAlertCircle,
                      ]}
                    >
                      <Feather
                        name={
                          presentation.isThreatPositive
                            ? 'alert-circle'
                            : presentation.isNoKnownThreat
                              ? 'check-circle'
                              : 'info'
                        }
                        size={38}
                        color={C.white}
                      />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.threatTitle}>{presentation.outcomeLabel}</Text>
                      <Text style={s.threatDescription}>{presentation.explanation}</Text>
                    </View>
                  </View>

                  <View style={s.fileSummary}>
                    <View style={s.fileIconBox}>
                      <MaterialCommunityIcons name="file-outline" size={48} color={C.blue} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={s.fileName}>{fileName}</Text>
                      <Text style={s.fileMeta}>
                        {fileType} • {fileSize}
                      </Text>
                    </View>
                  </View>

                  <View style={[s.metadata, !desktop && s.metadataMobile]}>
                    <View style={s.metaItem}>
                      <Text style={s.metaLabel}>Scan date</Text>
                      <Text style={s.metaValue}>{resultDate}</Text>
                    </View>
                    <View style={s.metaItem}>
                      <Text style={s.metaLabel}>Engine</Text>
                      <Text style={s.metaValue}>{engineLabel}</Text>
                    </View>
                    <View style={s.metaItem}>
                      <Text style={s.metaLabel}>Result</Text>
                      <View style={s.resultValue}>
                        <Feather
                          name={
                            presentation.isThreatPositive
                              ? 'alert-circle'
                              : presentation.isNoKnownThreat
                                ? 'check-circle'
                                : 'info'
                          }
                          size={18}
                          color={
                            presentation.isThreatPositive
                              ? C.red
                              : presentation.isNoKnownThreat
                                ? C.green
                                : C.blue
                          }
                        />
                        <Text style={s.resultValueText}>{presentation.outcomeLabel}</Text>
                      </View>
                    </View>
                  </View>

                  <View style={s.whatHappened}>
                    <Text style={s.sectionTitle}>What happened?</Text>
                    <Text style={s.bodyText}>{presentation.explanation}</Text>
                  </View>

                  <View style={s.quarantinedBanner}>
                    <MaterialCommunityIcons name="shield-alert-outline" size={40} color={C.green} />
                    <View style={{ flex: 1 }}>
                      <Text style={s.quarantinedTitle} accessibilityRole="alert">
                        {quarantineNote}
                      </Text>
                    </View>
                  </View>

                  <View style={[s.actions, !desktop && s.actionsMobile]}>
                    {presentation.isThreatPositive && quarantine !== 'saved' && (
                      <Pressable
                        accessibilityRole="button"
                        style={s.primaryButton}
                        disabled={quarantine === 'saving'}
                        onPress={() => void moveToQuarantine()}
                      >
                        <Feather name="lock" size={19} color={C.white} />
                        <Text style={s.primaryButtonText}>
                          {quarantine === 'saving' ? 'Saving…' : 'Move to quarantine'}
                        </Text>
                      </Pressable>
                    )}
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="View quarantine"
                      style={s.outlineButton}
                      onPress={onViewQuarantine}
                    >
                      <MaterialCommunityIcons name="shield-check" size={21} color={C.blue} />
                      <Text style={s.outlineButtonText}>View quarantine</Text>
                    </Pressable>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel="Scan another file"
                      style={s.textButton}
                      onPress={onScanAnother}
                    >
                      <Text style={s.textButtonText}>Scan another file</Text>
                    </Pressable>
                  </View>
                </View>
              </View>

              <View style={[s.sideColumn, !desktop && s.sideColumnMobile]}>
                <View style={s.sideCard}>
                  <View style={s.sideHeading}>
                    <View style={s.infoBadge}>
                      <Feather name="info" size={19} color={C.white} />
                    </View>
                    <Text style={s.sideTitle}>What this means</Text>
                  </View>
                  <Text style={s.sideBody}>{presentation.explanation}</Text>
                  <View style={s.tipBox}>
                    <MaterialCommunityIcons name="shield-check" size={30} color={C.blue} />
                    <Text style={s.tipText}>
                      {presentation.isNoKnownThreat
                        ? 'No known threat was found, but this is not a guarantee that the file is safe.'
                        : quarantineNote}
                    </Text>
                  </View>
                </View>

                <View style={s.sideCard}>
                  <View style={s.sideHeading}>
                    <View style={s.nextBadge}>
                      <MaterialCommunityIcons name="shield-check" size={22} color={C.navy} />
                    </View>
                    <Text style={s.sideTitle}>Next steps</Text>
                  </View>
                  {[
                    presentation.lifecycleLabel + ': ' + presentation.outcomeLabel,
                    presentation.isThreatPositive
                      ? 'Do not open this file. Delete it from your device.'
                      : presentation.isNoKnownThreat
                        ? 'A no-known-threat result is not a guarantee that the file is safe.'
                        : 'No reliable verdict is available; do not treat this as a clean result.',
                    quarantine === 'saved'
                      ? 'A copy is quarantined. The original file remains where it was.'
                      : 'No quarantine or deletion has taken place. The original file remains where it was.',
                  ].map((item, index) => (
                    <View key={item} style={s.stepRow}>
                      <View style={s.stepNumber}>
                        <Text style={s.stepNumberText}>{index + 1}</Text>
                      </View>
                      <Text style={s.stepText}>{item}</Text>
                    </View>
                  ))}
                </View>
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
    borderBottomWidth: 1,
    borderBottomColor: '#263D58',
  },
  brandText: { color: C.white, fontSize: 21, fontWeight: '800' },
  brandAccent: { color: '#8EC5FF' },
  navList: { marginTop: 10, gap: 7 },
  navItem: {
    minHeight: 45,
    borderRadius: 10,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  navText: { color: '#F0F5FC', fontSize: 15, flex: 1 },
  badge: {
    minWidth: 23,
    height: 23,
    borderRadius: 12,
    backgroundColor: '#FF5559',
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
  page: { paddingHorizontal: 38, paddingTop: 26, paddingBottom: 40, flexGrow: 1 },
  pageMobile: { paddingHorizontal: 16, paddingTop: 20 },
  back: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 4,
  },
  backText: { color: C.blue, fontSize: 13 },
  pageTitle: { color: C.text, fontSize: 32, lineHeight: 39, fontWeight: '800', marginTop: 25 },
  pageSubtitle: { color: C.muted, fontSize: 17, marginTop: 6, marginBottom: 24 },
  columns: { flexDirection: 'row', alignItems: 'flex-start', gap: 14 },
  columnsMobile: { flexDirection: 'column' },
  mainColumn: { flex: 1, minWidth: 0 },
  mainColumnMobile: { width: '100%' },
  resultCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    padding: 26,
  },
  threatBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 23,
    padding: 18,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FFDCDD',
    backgroundColor: C.paleRed,
  },
  alertCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#FF454A',
    alignItems: 'center',
    justifyContent: 'center',
  },
  safeAlertCircle: { backgroundColor: '#248A50' },
  neutralAlertCircle: { backgroundColor: '#55789D' },
  safeThreatBanner: { backgroundColor: '#EAF8EF', borderColor: '#C4E8D0' },
  neutralThreatBanner: { backgroundColor: '#F1F5FA', borderColor: '#D7E2EF' },
  safeThreatTitle: { color: '#1E7844' },
  neutralThreatTitle: { color: C.text },
  threatTitle: { color: '#D92F2F', fontSize: 28, lineHeight: 34, fontWeight: '800' },
  threatDescription: { color: C.muted, fontSize: 15, lineHeight: 23, marginTop: 4 },
  fileSummary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 17,
    marginTop: 20,
    marginBottom: 16,
  },
  fileIconBox: {
    width: 79,
    height: 81,
    borderRadius: 16,
    backgroundColor: C.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fileName: { color: C.text, fontSize: 19, fontWeight: '700' },
  fileMeta: { color: C.muted, fontSize: 14, marginTop: 7 },
  metadata: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    paddingVertical: 17,
    paddingHorizontal: 15,
    backgroundColor: '#FBFDFF',
    gap: 12,
  },
  metadataMobile: { flexDirection: 'column', gap: 12 },
  metaItem: { flex: 1, minWidth: 0, gap: 9 },
  metaLabel: { color: C.muted, fontSize: 13, fontWeight: '500' },
  metaValue: { color: C.text, fontSize: 13 },
  resultValue: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  resultValueText: { color: '#E33232', fontSize: 13 },
  whatHappened: { marginTop: 27, paddingHorizontal: 2 },
  sectionTitle: { color: C.text, fontSize: 17, fontWeight: '800' },
  bodyText: { color: C.muted, fontSize: 14, lineHeight: 23, marginTop: 8 },
  quarantinedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 18,
    marginTop: 23,
    padding: 16,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: '#D8F3E8',
    backgroundColor: C.paleGreen,
  },
  quarantinedTitle: { color: C.text, fontSize: 12, fontWeight: '800' },
  quarantinedText: { color: C.muted, fontSize: 12, lineHeight: 19, marginTop: 4 },
  actions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginTop: 34 },
  actionsMobile: { flexDirection: 'column', alignItems: 'stretch' },
  primaryButton: {
    minHeight: 48,
    borderRadius: 8,
    backgroundColor: C.blue,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  primaryButtonText: { color: C.white, fontSize: 13, fontWeight: '700' },
  outlineButton: {
    minHeight: 48,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#8AB9FF',
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  outlineButtonText: { color: C.blue, fontSize: 13, fontWeight: '600' },
  textButton: {
    minHeight: 44,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textButtonText: { color: C.blue, fontSize: 13, fontWeight: '500' },
  sideColumn: { width: 370, gap: 20 },
  sideColumnMobile: { width: '100%', marginTop: 16 },
  sideCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    padding: 20,
  },
  sideHeading: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 13 },
  infoBadge: {
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: '#69A9FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sideTitle: { color: C.text, fontSize: 16, fontWeight: '800', flex: 1 },
  sideBody: { color: C.muted, fontSize: 14, lineHeight: 25 },
  tipBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 18,
    padding: 13,
    borderWidth: 1,
    borderColor: '#DCEBFF',
    backgroundColor: '#F1F7FF',
    borderRadius: 8,
  },
  tipText: { color: '#49658F', fontSize: 12, lineHeight: 20, flex: 1 },
  nextBadge: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: '#E5EDF8',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 13, marginTop: 13 },
  stepNumber: {
    width: 29,
    height: 29,
    borderRadius: 15,
    backgroundColor: '#E7F1FF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumberText: { color: C.text, fontSize: 14, fontWeight: '700' },
  stepText: { flex: 1, color: C.muted, fontSize: 13, lineHeight: 22, paddingTop: 1 },
  deletedState: { minHeight: 360, alignItems: 'center', justifyContent: 'center', gap: 10 },
  smallNote: { color: C.muted, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 6 },
});
