import { ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { QuarantineRecord } from '@zerodeck/domain';
import { QuarantineActions, QuarantineButton, q } from './QuarantineScreen';

type Props = {
  file: QuarantineRecord;
  message: string;
  busy: boolean;
  restoreLabel: string;
  onBack: () => void;
  onRestore: (file: QuarantineRecord) => void;
  onDelete: (file: QuarantineRecord) => void;
};

export default function QuarantineDetailsScreen(props: Props) {
  const { file } = props;
  const rows = [
    ['File name', file.name],
    ['Type', file.declaredType],
    ['Size', `${file.sizeBytes} bytes`],
    ['Quarantined', new Date(file.quarantinedAt).toLocaleString()],
    ['Reason', file.reason],
    ['SHA-256', file.sha256],
  ];
  return (
    <SafeAreaView style={q.safe}>
      <ScrollView contentContainerStyle={q.page}>
        <QuarantineButton label="Back to list" onPress={props.onBack} />
        <Text accessibilityRole="header" style={q.title}>
          Quarantine details
        </Text>
        {!!props.message && (
          <Text style={q.notice} accessibilityRole="alert">
            {props.message}
          </Text>
        )}
        <View style={q.card}>
          {rows.map(([label, value]) => (
            <View key={label}>
              <Text style={q.muted}>{label}</Text>
              <Text style={q.text} selectable>
                {value}
              </Text>
            </View>
          ))}
          <QuarantineActions
            file={file}
            busy={props.busy}
            restoreLabel={props.restoreLabel}
            onRestore={props.onRestore}
            onDelete={props.onDelete}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
