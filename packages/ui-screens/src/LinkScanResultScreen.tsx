import React, { useState } from 'react';
import {
  Alert,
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
  blue: '#0878F9',
  paleBlue: '#EAF3FF',
  bg: '#F6FAFF',
  white: '#FFFFFF',
  muted: '#5D759B',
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
    Alert.alert('Copied', 'The link has been copied to your clipboard.');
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
                Security <Text style={s.brandAccent}>Scanner</Text>
              </Text>
            </View>
            <View style={s.navList}>
              <Pressable style={s.navItem} onPress={onBackHome}>
                <Feather name="home" size={21} color="#E1EAF6" />
                <Text style={s.navText}>Home</Text>
              </Pressable>
              <Pressable style={s.navItem}>
                <Feather name="clock" size={21} color="#E1EAF6" />
                <Text style={s.navText}>History</Text>
              </Pressable>
              <Pressable style={s.navItem}>
                <Feather name="archive" size={21} color="#E1EAF6" />
                <Text style={s.navText}>Quarantine</Text>
                <View style={s.badge}>
                  <Text style={s.badgeText}>0</Text>
                </View>
              </Pressable>
              <Pressable style={s.navItem}>
                <Feather name="settings" size={21} color="#E1EAF6" />
                <Text style={s.navText}>Settings</Text>
              </Pressable>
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

        <View style={s.main}>
          <View style={s.topbar}>
            {!desktop && (
              <Text style={s.mobileBrand}>
                Security <Text style={s.brandAccent}>Scanner</Text>
              </Text>
            )}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Account"
              onPress={onOpenAccount}
              style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}
            >
              <View style={s.userIcon}>
                <Feather name="user" size={17} color={C.navy} />
              </View>
              <Text style={s.userText}>Account</Text>
              <Feather name="chevron-down" size={16} color="#8CA0BC" />
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={[s.page, !desktop && s.pageMobile]}>
            <Pressable style={s.backLink} onPress={onBackHome}>
              <Feather name="arrow-left" size={18} color={C.blue} />
              <Text style={s.backText}>Back to Home</Text>
            </Pressable>

            <View style={s.heading}>
              <View style={s.headingIcon}>
                <Feather name="link" size={39} color={C.blue} />
              </View>
              <View style={s.headingText}>
                <Text style={s.pageTitle}>Link scan result</Text>
                <Text style={s.subtitle}>Here's what we found for the link you checked.</Text>
              </View>
            </View>

            <View style={s.resultCard}>
              <View style={s.dangerBanner}>
                <View style={s.dangerIcon}>
                  <Feather name="alert-circle" size={38} color={C.white} />
                </View>
                <View style={s.dangerCopy}>
                  <Text style={[s.dangerTitle, !desktop && s.dangerTitleMobile]}>
                    {resultTitle}
                  </Text>
                  <Text style={s.dangerSubtitle}>{explanation}</Text>
                </View>
              </View>

              <View style={[s.topGrid, !desktop && s.topGridMobile]}>
                <View style={s.linkColumn}>
                  <Text style={s.fieldLabel}>Link checked</Text>
                  <View style={[s.urlRow, !desktop && s.urlRowMobile]}>
                    <Text numberOfLines={1} style={[s.urlText, !desktop && s.urlTextMobile]}>
                      {url}
                    </Text>
                    <Pressable
                      accessibilityLabel="Open link in browser"
                      style={s.externalButton}
                      onPress={() =>
                        Alert.alert(
                          'Caution',
                          'External navigation is disabled here. Copy the address if you want to inspect it outside ZeroDeck.',
                        )
                      }
                    >
                      <Feather name="external-link" size={17} color={C.muted} />
                    </Pressable>
                    <Pressable style={s.copyButton} onPress={copyUrl}>
                      <Feather name="copy" size={18} color={C.blue} />
                      <Text style={s.copyText}>{copied ? 'Copied' : 'Copy'}</Text>
                    </Pressable>
                  </View>
                  <View style={s.domainRow}>
                    <Feather name="link" size={15} color={C.muted} />
                    <Text style={s.domainText}>{hostname}</Text>
                  </View>
                  <View style={s.warningBox}>
                    <Feather name="alert-triangle" size={19} color={C.red} />
                    <View style={s.warningCopy}>
                      <Text style={s.warningTitle}>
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
                                    ? 'The provider could not decide.'
                                    : 'No provider result is available.'}
                      </Text>
                      <Text style={s.warningText}>
                        {verdict === 'known_threat' || verdict === 'suspicious'
                          ? explanation
                          : verdict === 'no_match'
                            ? 'The provider returned no known match. New or unreported threats may still exist.'
                            : verdict === 'blocked'
                              ? 'Account eligibility or permission checks denied this request. No provider lookup was dispatched.'
                              : verdict === 'cancelled'
                                ? 'Authorization changed while the request was in progress. No reliable result is available.'
                                : verdict === 'inconclusive'
                                  ? explanation
                                  : 'No provider verdict was available. Do not interpret this as a safe result.'}
                      </Text>
                    </View>
                  </View>
                </View>

                <View style={s.checkedCard}>
                  <View style={s.checkedHeading}>
                    <Feather name="info" size={22} color={C.blue} />
                    <Text style={s.checkedTitle}>
                      {verdict === 'blocked'
                        ? 'Request denied'
                        : verdict === 'cancelled'
                          ? 'Request cancelled'
                          : verdict === 'unavailable'
                            ? 'Provider unavailable'
                            : 'Provider response'}
                    </Text>
                  </View>
                  <View style={s.checkedItem}>
                    <Feather name="info" size={16} color={C.blue} />
                    <Text style={s.checkedText}>
                      {verdict === 'unavailable'
                        ? 'No approved provider response was available. No page was opened or crawled.'
                        : explanation}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={s.detailsCard}>
                <Text style={s.detailsTitle}>Scan details</Text>
                <View style={[s.detailsGrid, !desktop && s.detailsGridMobile]}>
                  <View style={s.detailsLeft}>
                    <View style={s.detailRow}>
                      <Text style={[s.detailLabel, !desktop && s.detailLabelMobile]}>Link</Text>
                      <Text
                        numberOfLines={2}
                        style={[s.detailValueLink, !desktop && s.detailValueMobile]}
                      >
                        {url}
                      </Text>
                    </View>
                    <View style={s.detailRow}>
                      <Text style={[s.detailLabel, !desktop && s.detailLabelMobile]}>Result</Text>
                      <View style={[s.resultValue, !desktop && s.resultValueMobile]}>
                        <Feather name="alert-circle" size={17} color={C.red} />
                        <Text style={[s.resultValueText, !desktop && s.resultValueTextMobile]}>
                          {resultTitle}
                        </Text>
                      </View>
                    </View>
                    <View style={s.detailRow}>
                      <Text style={[s.detailLabel, !desktop && s.detailLabelMobile]}>
                        Request time
                      </Text>
                      <Text style={[s.detailValue, !desktop && s.detailValueMobile]}>
                        {checkedAt}
                      </Text>
                    </View>
                  </View>
                  <View style={[s.detailsRight, !desktop && s.detailsRightMobile]}>
                    <Text style={s.detailLabel}>Scan type</Text>
                    <Text style={s.detailValueDark}>URL check</Text>
                    <Text style={[s.detailLabel, { marginTop: 18 }]}>What was checked</Text>
                    <Text style={[s.description, !desktop && s.descriptionMobile]}>
                      {verdict === 'blocked'
                        ? 'The account did not pass the server-authoritative eligibility gates. No provider lookup was dispatched.'
                        : verdict === 'cancelled'
                          ? 'The server cancelled the check after authorization changed.'
                          : verdict === 'unavailable'
                            ? 'No approved provider response was available. The destination was not opened or crawled.'
                            : 'Only the submitted HTTP/HTTPS URL is checked by the approved server-side provider. ZeroDeck does not open or crawl the destination.'}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={[s.actions, !desktop && s.actionsMobile]}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Check another link"
                  style={[s.primaryButton, !desktop && s.actionButtonMobile]}
                  onPress={onCheckAnotherLink}
                >
                  <Feather name="rotate-cw" size={17} color={C.white} />
                  <Text style={s.primaryButtonText}>Check another link</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Back to dashboard"
                  style={[s.secondaryButton, !desktop && s.actionButtonMobile]}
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
  backLink: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 10 },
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
  dangerTitle: { color: '#D92E30', fontSize: 26, fontWeight: '800', marginBottom: 5 },
  dangerTitleMobile: { fontSize: 18 },
  dangerSubtitle: { color: C.muted, fontSize: 14, lineHeight: 21 },
  topGrid: { flexDirection: 'row', alignItems: 'flex-start', gap: 21, marginTop: 17 },
  topGridMobile: { flexDirection: 'column' },
  linkColumn: { flex: 1, minWidth: 0 },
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
  urlRowMobile: {
    flexWrap: 'wrap',
    paddingTop: 8,
    paddingRight: 8,
    paddingBottom: 8,
    rowGap: 4,
  },
  urlText: { flex: 1, minWidth: 0, color: C.text, fontSize: 14 },
  urlTextMobile: { flexBasis: '100%', width: '100%', flexGrow: 0 },
  externalButton: { paddingHorizontal: 10, paddingVertical: 12 },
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
  warningTitle: { color: '#E02F32', fontSize: 14, fontWeight: '700', marginBottom: 5 },
  warningText: { color: C.muted, fontSize: 12, lineHeight: 19 },
  checkedCard: {
    width: '34%',
    minWidth: 210,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    backgroundColor: '#F8FBFF',
    padding: 20,
  },
  checkedHeading: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  checkedTitle: { color: C.text, fontSize: 13, fontWeight: '700' },
  checkedItem: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 10 },
  checkedText: { color: C.muted, fontSize: 13, flexShrink: 1, minWidth: 0 },
  detailsCard: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 9,
    padding: 10,
    marginTop: 30,
    backgroundColor: C.white,
  },
  detailsTitle: { color: C.text, fontSize: 16, fontWeight: '700', marginBottom: 9 },
  detailsGrid: { flexDirection: 'row' },
  detailsGridMobile: { flexDirection: 'column' },
  detailsLeft: { flex: 1, paddingHorizontal: 11, paddingVertical: 8, gap: 17 },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  detailLabel: { color: C.muted, fontSize: 13, width: 128 },
  detailLabelMobile: { width: 92 },
  detailValueLink: { color: C.blue, fontSize: 13, flex: 1 },
  detailValueMobile: { minWidth: 0, flexShrink: 1 },
  detailValue: { color: C.muted, fontSize: 13, flex: 1 },
  resultValue: { flexDirection: 'row', alignItems: 'center', gap: 9, flex: 1 },
  resultValueMobile: { minWidth: 0, flexShrink: 1 },
  resultValueText: { color: C.red, fontSize: 13 },
  resultValueTextMobile: { minWidth: 0, flexShrink: 1 },
  detailsRight: {
    flex: 1,
    paddingHorizontal: 43,
    paddingVertical: 10,
    borderLeftWidth: 1,
    borderLeftColor: C.border,
  },
  detailsRightMobile: {
    paddingHorizontal: 11,
    borderLeftWidth: 0,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  detailValueDark: { color: C.text, fontSize: 13, marginTop: 6 },
  description: { color: C.muted, fontSize: 13, lineHeight: 22, marginTop: 5, maxWidth: 300 },
  descriptionMobile: { minWidth: 0, flexShrink: 1 },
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
  actionButtonMobile: { minWidth: 0, width: '100%' },
  secondaryButtonText: { color: C.blue, fontSize: 13, fontWeight: '600' },
});
