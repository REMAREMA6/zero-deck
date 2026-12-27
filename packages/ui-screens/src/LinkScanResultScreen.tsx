import React, { useState } from 'react';
import {
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';

const C = {
  navy: '#192D47',
  text: '#172B49',
  blue: '#0662D0',
  paleBlue: '#EAF3FF',
  bg: '#F6FAFF',
  white: '#FFFFFF',
  muted: '#4C6286',
  border: '#DFEAF9',
  red: '#F83F43',
  paleRed: '#FFF6F6',
  green: '#1EB578',
};

type Props = {
  url?: string;
  checkedAt?: string;
  verdict?:
    | 'known_threat'
    | 'suspicious'
    | 'no_match'
    | 'inconclusive'
    | 'blocked'
    | 'cancelled'
    | 'unavailable';
  explanation?: string;
  onBackHome?: () => void;
  onCheckAnotherLink?: () => void;
  onOpenAccount?: (() => void) | undefined;
};

export default function LinkScanResultScreen({
  url = '',
  checkedAt = 'Not available',
  verdict = 'unavailable',
  explanation = 'No approved website reputation provider is configured. No destination was opened or crawled.',
  onBackHome,
  onCheckAnotherLink,
  onOpenAccount,
}: Props) {
  const { width } = useWindowDimensions();
  const desktop = width >= 900;
  const resultTitle =
    verdict === 'known_threat'
      ? 'Known threat'
      : verdict === 'suspicious'
        ? 'Suspicious'
        : verdict === 'no_match'
          ? 'No known match'
          : verdict === 'inconclusive'
            ? 'Could not decide'
            : verdict === 'blocked'
              ? 'Check not authorized'
              : verdict === 'cancelled'
                ? 'Check cancelled'
                : 'Check unavailable';
  const tone =
    verdict === 'known_threat'
      ? { main: '#B3261E', pale: '#FFF6F6', edge: '#F2C4C2', icon: 'alert-circle' as const }
      : verdict === 'suspicious'
        ? { main: '#8A5300', pale: '#FFF8EC', edge: '#F0D9AE', icon: 'alert-triangle' as const }
        : { main: '#2F4A73', pale: '#F4F7FB', edge: '#DFEAF9', icon: 'info' as const };
  const [copied, setCopied] = useState(false);

  const hostname = (() => {
    try {
      return new URL(url).hostname;
    } catch {
      return url.replace(/^https?:\/\//i, '').split('/')[0] || url;
    }
  })();

  const copyUrl = async () => {
    await Clipboard.setStringAsync(url);
    setCopied(true);
  };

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
            <View style={s.navList}>
              <Pressable accessibilityRole="button" style={s.navItem} onPress={onBackHome}>
                <Feather name="home" size={21} color="#E1EAF6" />
                <Text style={s.navText}>Home</Text>
              </Pressable>
            </View>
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

        <View style={s.main}>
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
              <View style={s.userIcon}>
                <Feather name="user" size={17} color={C.navy} />
              </View>
              <Text style={s.userText}>Account</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={[s.page, !desktop && s.pageMobile]}>
            <Pressable accessibilityRole="button" style={s.backLink} onPress={onBackHome}>
              <Feather name="arrow-left" size={18} color={C.blue} />
              <Text style={s.backText}>Back to Home</Text>
            </Pressable>

            <View style={s.heading}>
              <View style={s.headingIcon}>
                <Feather name="link" size={39} color={C.blue} />
              </View>
              <View style={s.headingText}>
                <Text accessibilityRole="header" style={s.pageTitle}>
                  Link scan result
                </Text>
                <Text style={s.subtitle}>Here's what we found for the link you checked.</Text>
              </View>
            </View>

            <View style={s.resultCard}>
              <View
                style={[s.dangerBanner, { backgroundColor: tone.pale, borderColor: tone.edge }]}
                accessibilityLiveRegion="polite"
              >
                <View style={[s.dangerIcon, { backgroundColor: tone.main }]}>
                  <Feather name={tone.icon} size={38} color={C.white} />
                </View>
                <View style={s.dangerCopy}>
                  <Text style={[s.dangerTitle, { color: tone.main }]}>{resultTitle}</Text>
                  <Text style={s.dangerSubtitle}>{explanation}</Text>
                </View>
              </View>

              <View style={s.topGrid}>
                <View style={s.linkColumn}>
                  <Text style={s.fieldLabel}>Link checked</Text>
                  <View style={s.urlRow}>
                    <Text numberOfLines={1} style={s.urlText}>
                      {url}
                    </Text>
                    <Pressable accessibilityRole="button" style={s.copyButton} onPress={copyUrl}>
                      <Feather name="copy" size={18} color={C.blue} />
                      <Text style={s.copyText}>{copied ? 'Copied' : 'Copy'}</Text>
                    </Pressable>
                  </View>
                  <View style={s.domainRow}>
                    <Feather name="link" size={15} color={C.muted} />
                    <Text style={s.domainText}>{hostname}</Text>
                  </View>
                  <View
                    style={[s.warningBox, { backgroundColor: tone.pale, borderColor: tone.edge }]}
                  >
                    <Feather name={tone.icon} size={19} color={tone.main} />
                    <View style={s.warningCopy}>
                      <Text style={[s.warningTitle, { color: tone.main }]}>
                        {verdict === 'known_threat'
                          ? 'Do not open this link.'
                          : verdict === 'suspicious'
                            ? 'Treat this link with caution.'
                            : verdict === 'no_match'
                              ? 'No known match is not a safety guarantee.'
                              : verdict === 'blocked'
                                ? 'No check was performed.'
                                : verdict === 'cancelled'
                                  ? 'The check was cancelled.'
                                  : verdict === 'inconclusive'
                                    ? 'The check could not decide.'
                                    : 'There is no result for this link.'}
                      </Text>
                      <Text style={s.warningText}>
                        {verdict === 'known_threat' || verdict === 'suspicious'
                          ? explanation
                          : verdict === 'no_match'
                            ? 'New or unreported threats may still exist.'
                            : verdict === 'blocked'
                              ? 'Nothing was sent to Cloudflare.'
                              : verdict === 'cancelled'
                                ? 'Your account access changed while it was running, so there is no result.'
                                : verdict === 'inconclusive'
                                  ? explanation
                                  : 'Do not treat this as a safe result.'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              <View style={s.detailsCard}>
                <Text style={s.detailsTitle} accessibilityRole="header" aria-level={2}>
                  Details
                </Text>
                <View style={s.detailsLeft}>
                  <View style={s.detailRow}>
                    <Text style={s.detailLabel}>Checked at</Text>
                    <Text style={s.detailValue}>{checkedAt}</Text>
                  </View>
                  <Text style={s.description}>
                    Only the site name is looked up, using Cloudflare's security filter. ZeroDeck
                    does not open the page.
                  </Text>
                </View>
              </View>

              <View style={[s.actions, !desktop && s.actionsMobile]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Check another link"
                  style={s.primaryButton}
                  onPress={onCheckAnotherLink}
                >
                  <Feather name="rotate-cw" size={17} color={C.white} />
                  <Text style={s.primaryButtonText}>Check another link</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  style={s.secondaryButton}
                  onPress={onBackHome}
                >
                  <Feather name="home" size={17} color={C.blue} />
                  <Text style={s.secondaryButtonText}>Back to Home</Text>
                </Pressable>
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
  main: { flex: 1, minWidth: 0 },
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
  userIcon: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#EDF3FC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userText: { color: C.text, fontSize: 14 },
  page: { paddingHorizontal: 35, paddingTop: 24, paddingBottom: 40, flexGrow: 1 },
  pageMobile: { paddingHorizontal: 15, paddingTop: 18 },
  backLink: {
    minHeight: 48,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backText: { color: C.blue, fontSize: 13, fontWeight: '500' },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 23, marginTop: 27, marginBottom: 18 },
  headingIcon: {
    width: 70,
    height: 70,
    borderRadius: 16,
    backgroundColor: C.paleBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headingText: { flex: 1 },
  pageTitle: { color: C.text, fontSize: 30, lineHeight: 37, fontWeight: '800' },
  subtitle: { color: C.muted, fontSize: 16, lineHeight: 24, marginTop: 2 },
  resultCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    padding: 23,
  },
  dangerBanner: {
    minHeight: 99,
    borderWidth: 1,
    borderColor: '#FFDCDD',
    borderRadius: 9,
    backgroundColor: C.paleRed,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 23,
    paddingVertical: 14,
    gap: 24,
  },
  dangerIcon: {
    width: 66,
    height: 66,
    borderRadius: 33,
    backgroundColor: C.red,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dangerCopy: { flex: 1 },
  dangerTitle: { color: '#B3261E', fontSize: 26, fontWeight: '800', marginBottom: 5 },
  dangerSubtitle: { color: C.muted, fontSize: 14, lineHeight: 21 },
  topGrid: { marginTop: 17 },
  linkColumn: { minWidth: 0 },
  fieldLabel: { color: C.muted, fontSize: 13, marginBottom: 7 },
  urlRow: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F7FD',
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingLeft: 15,
  },
  urlText: { flex: 1, minWidth: 0, color: C.text, fontSize: 14 },

  copyButton: {
    minHeight: 49,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    backgroundColor: C.white,
    marginLeft: 4,
  },
  copyText: { color: C.blue, fontSize: 13, fontWeight: '600' },
  domainRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 11, marginLeft: 11 },
  domainText: { color: C.muted, fontSize: 13 },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 14,
    marginTop: 26,
    padding: 17,
    borderWidth: 1,
    borderColor: '#FFDCDD',
    borderRadius: 9,
    backgroundColor: '#FFF8F8',
  },
  warningCopy: { flex: 1 },
  warningTitle: { color: '#B3261E', fontSize: 14, fontWeight: '700', marginBottom: 5 },
  warningText: { color: C.muted, fontSize: 12, lineHeight: 19 },
  detailsCard: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    padding: 10,
    marginTop: 30,
    backgroundColor: C.white,
  },
  detailsTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginBottom: 9 },
  detailsLeft: { flex: 1, paddingHorizontal: 11, paddingVertical: 8, gap: 17 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailLabel: { color: C.muted, fontSize: 13, width: 96 },
  detailValue: { color: C.muted, fontSize: 13, flex: 1 },
  description: { color: C.muted, fontSize: 13, lineHeight: 22 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 28 },
  actionsMobile: { flexDirection: 'column', alignItems: 'stretch' },
  primaryButton: {
    minHeight: 46,
    minWidth: 278,
    borderRadius: 8,
    backgroundColor: C.blue,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 18,
  },
  primaryButtonText: { color: C.white, fontSize: 13, fontWeight: '600' },
  secondaryButton: {
    minHeight: 46,
    minWidth: 264,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: '#8AB7FF',
    backgroundColor: C.white,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    paddingHorizontal: 18,
  },
  secondaryButtonText: { color: C.blue, fontSize: 13, fontWeight: '600' },
});
