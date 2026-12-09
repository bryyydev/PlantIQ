import { useMemo, useState } from 'react';
import { Alert, Pressable, SectionList, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { History, Trash2 } from 'lucide-react-native';
import { EmptyState } from '@/components/EmptyState';
import { ScanHistoryItem } from '@/components/ScanHistoryItem';
import { Text } from '@/components/Text';
import { ROUTES } from '@/navigation/routes';
import { useHistoryStore } from '@/store/useHistoryStore';
import type { ScanRecord } from '@/types';
import { colors, radius, space } from '@/theme';
import { formatDate } from '@/utils/format';

type Filter = 'all' | 'disease' | 'healthy';
const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'disease', label: 'Diseased' },
  { key: 'healthy', label: 'Healthy' },
];

function dayLabel(ts: number) {
  const d = new Date(ts);
  const today = new Date();
  const y = new Date();
  y.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === y.toDateString()) return 'Yesterday';
  return formatDate(ts);
}

export default function HistoryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const scans = useHistoryStore((s) => s.scans);
  const remove = useHistoryStore((s) => s.remove);
  const [filter, setFilter] = useState<Filter>('all');

  const sections = useMemo(() => {
    const list = scans.filter((s) => (filter === 'all' ? true : filter === 'healthy' ? s.isHealthy : !s.isHealthy));
    const groups = new Map<string, ScanRecord[]>();
    for (const s of list) {
      const k = dayLabel(s.createdAt);
      groups.set(k, [...(groups.get(k) ?? []), s]);
    }
    return Array.from(groups, ([title, data]) => ({ title, data }));
  }, [scans, filter]);

  const confirmDelete = (scan: ScanRecord) =>
    Alert.alert('Delete this scan?', `${scan.plant}: ${scan.condition}`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => remove(scan.id) },
    ]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <StatusBar style="dark" />
      <View style={styles.head}>
        <Text variant="title" color={colors.canopy} accessibilityRole="header">
          Scan history
        </Text>
        <Text variant="caption" color={colors.moss}>
          {scans.length === 0 ? 'Nothing saved yet' : `${scans.length} scan${scans.length > 1 ? 's' : ''} saved on this phone`}
        </Text>
      </View>

      {scans.length > 0 ? (
        <View style={styles.filters} accessibilityRole="tablist">
          {FILTERS.map((f) => {
            const active = f.key === filter;
            return (
              <Pressable
                key={f.key}
                onPress={() => setFilter(f.key)}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[styles.filter, active && styles.filterActive]}
              >
                <Text variant="caption" color={active ? colors.white : colors.moss}>
                  {f.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      <SectionList
        sections={sections}
        keyExtractor={(s) => s.id}
        stickySectionHeadersEnabled={false}
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 120 }}
        ListEmptyComponent={
          scans.length === 0 ? (
            <EmptyState
              icon={History}
              title="No scans yet"
              message="Scan a leaf and the result is saved here automatically. It stays on this phone."
              actionLabel="Scan a leaf"
              onAction={() => router.push(ROUTES.camera)}
            />
          ) : (
            <EmptyState icon={History} title="No matching scans" message="Try a different filter." />
          )
        }
        renderSectionHeader={({ section }) => (
          <Text variant="caption" color={colors.moss} style={styles.sectionTitle}>
            {section.title}
          </Text>
        )}
        renderItem={({ item, index, section }) => (
          <View
            style={[
              styles.item,
              index === 0 && styles.first,
              index === section.data.length - 1 && styles.last,
            ]}
          >
            <View style={{ flex: 1 }}>
              <ScanHistoryItem
                scan={item}
                last={index === section.data.length - 1}
                onPress={() => router.push({ pathname: '/history/[id]', params: { id: item.id } })}
              />
            </View>
            <Pressable
              onPress={() => confirmDelete(item)}
              hitSlop={6}
              accessibilityRole="button"
              accessibilityLabel={`Delete scan ${item.condition}`}
              style={styles.delete}
            >
              <Trash2 size={18} color={colors.faint} />
            </Pressable>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  head: { paddingHorizontal: space.lg, marginBottom: space.md, gap: 2 },
  filters: { flexDirection: 'row', gap: space.xs, paddingHorizontal: space.lg, marginBottom: space.xs },
  filter: { paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.pill, backgroundColor: colors.paper },
  filterActive: { backgroundColor: colors.forest },
  sectionTitle: { marginTop: space.lg, marginBottom: space.xs },
  item: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.paper },
  first: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  last: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  delete: { paddingHorizontal: space.md, alignSelf: 'stretch', justifyContent: 'center' },
});
