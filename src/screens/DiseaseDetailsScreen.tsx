import { ScrollView, StyleSheet, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BookX, FileText, ScanLine, ShieldCheck, Sprout, Stethoscope } from 'lucide-react-native';
import { Button } from '@/components/Button';
import { DiseaseSection } from '@/components/DiseaseSection';
import { EmptyState } from '@/components/EmptyState';
import { Header } from '@/components/Header';
import { StatusChip, Tag } from '@/components/StatusChip';
import { Text } from '@/components/Text';
import { DISEASE_DISCLAIMER, getDiseaseById } from '@/constants/diseases';
import { ROUTES } from '@/navigation/routes';
import { useHistoryStore } from '@/store/useHistoryStore';
import { colors, radius, space } from '@/theme';

export default function DiseaseDetailsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const disease = id ? getDiseaseById(id) : undefined;
  const timesDetected = useHistoryStore((s) => s.scans.filter((x) => x.labelId === id).length);

  if (!disease) {
    return (
      <View style={[styles.screen, { paddingTop: insets.top }]}>
        <Header title="Disease library" />
        <EmptyState icon={BookX} title="Entry not found" message="This disease is not in the offline library." actionLabel="Open library" onAction={() => router.replace(ROUTES.library)} />
      </View>
    );
  }

  return (
    <View style={[styles.screen, { paddingTop: insets.top }]}>
      <StatusBar style="dark" />
      <Header title={disease.plant} />
      <ScrollView contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 120 + insets.bottom }} showsVerticalScrollIndicator={false}>
        <View style={styles.hero}>
          <Text variant="caption" color={colors.moss}>
            {disease.plant}
          </Text>
          <Text variant="title" color={colors.canopy} accessibilityRole="header" style={{ marginBottom: space.sm }}>
            {disease.isHealthy ? 'Healthy leaf' : disease.condition}
          </Text>
          <View style={styles.chips}>
            <StatusChip severity={disease.severity} isHealthy={disease.isHealthy} />
            {!disease.isHealthy ? <Tag label={disease.type} tone="brand" /> : null}
          </View>
          {disease.pathogen ? (
            <Text variant="caption" color={colors.moss} style={styles.pathogen}>
              Cause: {disease.pathogen}
            </Text>
          ) : null}
          <View style={styles.facts}>
            <View style={styles.fact}>
              <Text variant="micro" color={colors.moss}>
                Model class
              </Text>
              <Text variant="bodyStrong">#{disease.index}</Text>
            </View>
            <View style={styles.fact}>
              <Text variant="micro" color={colors.moss}>
                Found in your scans
              </Text>
              <Text variant="bodyStrong">{timesDetected === 0 ? 'Not yet' : `${timesDetected} time${timesDetected > 1 ? 's' : ''}`}</Text>
            </View>
          </View>
        </View>

        <View style={styles.panel}>
          <DiseaseSection title="Overview" icon={FileText} body={disease.description} />
          <DiseaseSection title={disease.isHealthy ? 'What healthy looks like' : 'Symptoms'} icon={Stethoscope} items={disease.symptoms} accent={colors.amber} />
          <DiseaseSection title={disease.isHealthy ? 'Care practices' : 'Management'} icon={Sprout} items={disease.management} />
          <DiseaseSection title="Prevention" icon={ShieldCheck} items={disease.prevention} accent={colors.healthy} />
        </View>
        <Text variant="caption" color={colors.faint} style={{ marginTop: space.md }}>
          {DISEASE_DISCLAIMER}
        </Text>
      </ScrollView>
      <View style={[styles.footer, { paddingBottom: insets.bottom + space.sm }]}>
        <Button label="Scan a leaf" icon={ScanLine} size="lg" fullWidth onPress={() => router.push(ROUTES.camera)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  hero: { paddingVertical: space.md },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: space.xs, alignItems: 'center' },
  pathogen: { marginTop: space.sm, fontStyle: 'italic' },
  facts: { flexDirection: 'row', gap: space.sm, marginTop: space.lg },
  fact: { flex: 1, backgroundColor: colors.paper, borderRadius: radius.md, padding: space.md, gap: 2 },
  panel: { backgroundColor: colors.paper, borderRadius: radius.lg, paddingHorizontal: space.lg, paddingBottom: space.xs },
  footer: { position: 'absolute', left: 0, right: 0, bottom: 0, paddingHorizontal: space.lg, paddingTop: space.sm, backgroundColor: 'rgba(241,245,239,0.96)' },
});
