import { View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { House, ScanLine } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { LeafLoader } from '@/components/LeafLoader';
import { ResultView } from '@/components/ResultView';
import { useScanRecord } from '@/hooks/useScanRecord';
import { ROUTES } from '@/navigation/routes';
import { colors } from '@/theme';

/** Detection result shown right after a scan (already saved to history). */
export default function ResultScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { record, loading } = useScanRecord(id);
  const goHome = () => router.dismissTo(ROUTES.home);

  if (loading) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.mist }}>
        <LeafLoader label="Loading result" />
      </View>
    );
  }
  if (!record) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.mist }}>
        <EmptyState icon={ScanLine} title="Result not found" message="This scan may have been deleted." actionLabel="Back to home" onAction={goHome} />
      </View>
    );
  }

  return (
    <>
      <StatusBar style="dark" />
      <ResultView
        record={record}
        header={<Header title="Detection result" onBack={goHome} />}
        footer={
          <>
            <Button label="Home" icon={House} variant="ghost" size="lg" onPress={goHome} style={{ backgroundColor: colors.paper }} />
            <Button label="Scan again" icon={ScanLine} size="lg" onPress={() => router.replace(ROUTES.camera)} style={{ flex: 1 }} />
          </>
        }
      />
    </>
  );
}
