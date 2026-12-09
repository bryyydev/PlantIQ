import { Alert, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { History, ScanLine, Trash2 } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Header, HeaderIconButton } from '@/components/Header';
import { LeafLoader } from '@/components/LeafLoader';
import { ResultView } from '@/components/ResultView';
import { useScanRecord } from '@/hooks/useScanRecord';
import { ROUTES } from '@/navigation/routes';
import { useHistoryStore } from '@/store/useHistoryStore';
import { colors } from '@/theme';

/** A past scan opened from history, with delete. */
export default function ScanDetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { record, loading } = useScanRecord(id);
  const remove = useHistoryStore((s) => s.remove);

  const confirmDelete = () => {
    if (!record) return;
    Alert.alert('Delete this scan?', 'The photo and result will be removed from this phone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await remove(record.id);
          router.back();
        },
      },
    ]);
  };

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mist }}>
        <LeafLoader label="Loading scan" />
      </View>
    );
  }
  if (!record) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.mist }}>
        <EmptyState icon={History} title="Scan not found" message="It may have been deleted." actionLabel="Open history" onAction={() => router.replace(ROUTES.history)} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <ResultView
        record={record}
        header={
          <Header
            title="Scan details"
            right={<HeaderIconButton label="Delete scan" danger icon={<Trash2 size={19} color={colors.brick} />} onPress={confirmDelete} />}
          />
        }
        footer={<Button label="Scan again" icon={ScanLine} size="lg" fullWidth onPress={() => router.push(ROUTES.camera)} style={{ flex: 1 }} />}
      />
    </>
  );
}
