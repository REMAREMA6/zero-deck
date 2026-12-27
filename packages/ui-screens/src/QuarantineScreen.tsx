import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Feather } from '@expo/vector-icons';
import type { QuarantineRecord } from '@zerodeck/domain';

type Props = {
  files: QuarantineRecord[] | null;
  message: string;
  busy: boolean;
  restoreLabel: string;
  onBackHome: () => void;
  onScanFile: () => void;
  onViewDetails: (file: QuarantineRecord) => void;
  onRestore: (file: QuarantineRecord) => void;
  onDelete: (file: QuarantineRecord) => void;
  onOpenAccount?: (() => void) | undefined;
};

export default function QuarantineScreen(props: Props) {
  const { files, busy } = props;
  return (
    <SafeAreaView style={q.safe}>
      <ScrollView contentContainerStyle={q.page}>
        <View style={q.topbar}>
          <Pressable accessibilityRole="button" onPress={props.onBackHome} style={q.link}>
            <Feather name="arrow-left" size={18} color="#0662D0" />
            <Text style={q.linkText}>Back to Home</Text>
          </Pressable>
          <Pressable accessibilityRole="button" onPress={props.onOpenAccount} style={q.link}>
            <Feather name="user" size={18} color="#192D47" />
            <Text style={q.text}>Account</Text>
          </Pressable>
        </View>
        <Text accessibilityRole="header" style={q.title}>
          Quarantined files
        </Text>
        <Text style={q.muted}>
          Encrypted copies kept on this device only. ZeroDeck cannot remove the original file, so
          delete it yourself.
        </Text>
        {!!props.message && (
          <Text style={q.notice} accessibilityRole="alert">
            {props.message}
          </Text>
        )}
        {files === null && !props.message && <Text style={q.muted}>Loading…</Text>}
        {files?.length === 0 && (
          <View style={q.card}>
            <Text style={q.name}>No quarantined files</Text>
            <QuarantineButton label="Choose a file to scan" onPress={props.onScanFile} />
          </View>
        )}
        {files?.map((file) => (
          <View key={file.id} style={q.card}>
            <Text style={q.name}>{file.name}</Text>
            <Text style={q.muted}>
              {new Date(file.quarantinedAt).toLocaleString()} · {file.reason}
            </Text>
            <QuarantineActions
              file={file}
              busy={busy}
              restoreLabel={props.restoreLabel}
              onRestore={props.onRestore}
              onDelete={props.onDelete}
            >
              <QuarantineButton label="View details" onPress={() => props.onViewDetails(file)} />
            </QuarantineActions>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export function QuarantineActions({
  file,
  busy,
  restoreLabel,
  onRestore,
  onDelete,
  children,
}: {
  file: QuarantineRecord;
  busy: boolean;
  restoreLabel: string;
  onRestore: (file: QuarantineRecord) => void;
  onDelete: (file: QuarantineRecord) => void;
  children?: React.ReactNode;
}) {
  const [asking, setAsking] = useState<'restore' | 'delete' | null>(null);
  if (asking) {
    return (
      <View>
        <Text style={q.text}>
          {asking === 'delete'
            ? `Delete the quarantined copy of ${file.name}? This cannot be undone.`
            : `Restore ${file.name}? It is scanned again first.`}
        </Text>
        <View style={q.row}>
          <QuarantineButton
            label={asking === 'delete' ? 'Yes, delete' : 'Yes, restore'}
            danger={asking === 'delete'}
            disabled={busy}
            onPress={() => {
              setAsking(null);
              (asking === 'delete' ? onDelete : onRestore)(file);
            }}
          />
          <QuarantineButton label="Cancel" onPress={() => setAsking(null)} />
        </View>
      </View>
    );
  }
  return (
    <View style={q.row}>
      {children}
      <QuarantineButton label={restoreLabel} disabled={busy} onPress={() => setAsking('restore')} />
      <QuarantineButton
        label="Delete permanently"
        danger
        disabled={busy}
        onPress={() => setAsking('delete')}
      />
    </View>
  );
}

export function QuarantineButton({
  label,
  onPress,
  danger = false,
  disabled = false,
}: {
  label: string;
  onPress: () => void;
  danger?: boolean;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[q.button, danger && q.dangerButton, disabled && { opacity: 0.5 }]}
    >
      <Text style={[q.linkText, danger && { color: '#C62828' }]}>{label}</Text>
    </Pressable>
  );
}

export const q = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#F6FAFF' },
  page: { width: '100%', maxWidth: 760, alignSelf: 'center', padding: 20, gap: 12 },
  topbar: { flexDirection: 'row', justifyContent: 'space-between' },
  link: { flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 48 },
  linkText: { color: '#0662D0', fontWeight: '700' },
  title: { fontSize: 26, fontWeight: '800', color: '#172B49' },
  name: { fontSize: 17, fontWeight: '700', color: '#172B49' },
  text: { color: '#172B49', lineHeight: 20 },
  muted: { color: '#4C6286', lineHeight: 20 },
  notice: { backgroundColor: '#EAF3FF', color: '#172B49', padding: 12, borderRadius: 8 },
  card: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#DFEAF9',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  button: {
    borderWidth: 1,
    borderColor: '#0662D0',
    borderRadius: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    minHeight: 48,
    justifyContent: 'center',
  },
  dangerButton: { borderColor: '#C62828' },
});
