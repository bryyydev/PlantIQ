import { useMemo, useState } from 'react';
import { Pressable, ScrollView, SectionList, StyleSheet, TextInput, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronRight, Search, SearchX, X } from 'lucide-react-native';
import { EmptyState } from '@/components/EmptyState';
import { StatusChip } from '@/components/StatusChip';
import { Text } from '@/components/Text';
import { DISEASES, DISEASE_COUNT, SUPPORTED_PLANTS } from '@/constants/diseases';
import type { Disease } from '@/types';
import { colors, fonts, radius, space } from '@/theme';

const normalize = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

function matches(d: Disease, q: string) {
  if (!q) return true;
  const hay = normalize([d.plant, d.condition, d.type, d.pathogen ?? '', d.description, ...d.symptoms].join(' '));
  return normalize(q)
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => hay.includes(term));
}

/** Searchable catalogue of every class the model can output, available offline. */
export default function LibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ plant?: string }>();
  const [query, setQuery] = useState('');
  const [plant, setPlant] = useState<string | null>(params.plant ?? null);
  // Follow a new ?plant= param (e.g. a crop tapped on Home) while the tab stays mounted.
  const [lastParam, setLastParam] = useState(params.plant);
  if (params.plant !== lastParam) {
    setLastParam(params.plant);
    if (params.plant) setPlant(params.plant);
  }

  const sections = useMemo(() => {
    const list = DISEASES.filter((d) => (!plant || d.plant === plant) && matches(d, query));
    return SUPPORTED_PLANTS.map((p) => ({
      title: p,
      // Diseases first, the healthy reference last.
      data: list.filter((d) => d.plant === p).sort((a, b) => Number(a.isHealthy) - Number(b.isHealthy)),
    })).filter((s) => s.data.length > 0);
  }, [plant, query]);

  return (
    <View style={[styles.screen, { paddingTop: insets.top + space.sm }]}>
      <StatusBar style="dark" />
      <View style={styles.head}>
        <Text variant="title" color={colors.canopy} accessibilityRole="header">
          Disease library
        </Text>
        <Text variant="caption" color={colors.moss}>
          {DISEASE_COUNT} diseases and {SUPPORTED_PLANTS.length} healthy references the model recognizes
        </Text>
      </View>

      <View style={styles.search}>
        <Search size={18} color={colors.faint} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search disease, crop or symptom"
          placeholderTextColor={colors.faint}
          style={styles.input}
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Search the disease library"
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
            <X size={18} color={colors.moss} />
          </Pressable>
        ) : null}
      </View>

      <View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {[null, ...SUPPORTED_PLANTS].map((p) => {
            const active = plant === p;
            return (
              <Pressable
                key={p ?? 'all'}
                onPress={() => setPlant(p)}
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text variant="caption" color={active ? colors.white : colors.moss}>
                  {p ?? 'All crops'}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(d) => d.id}
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingHorizontal: space.lg, paddingBottom: 120 }}
        ListEmptyComponent={<EmptyState icon={SearchX} title="No matches" message="Try a crop name like “tomato” or a symptom like “spots”." />}
        renderSectionHeader={({ section }) => (
          <Text variant="caption" color={colors.moss} style={styles.sectionTitle}>
            {section.title}
          </Text>
        )}
        renderItem={({ item, index, section }) => {
          const first = index === 0;
          const last = index === section.data.length - 1;
          return (
            <Pressable
              onPress={() => router.push({ pathname: '/library/[id]', params: { id: item.id } })}
              accessibilityRole="button"
              accessibilityLabel={`${item.plant} ${item.condition}`}
              style={({ pressed }) => [
                styles.row,
                first && styles.first,
                last && styles.last,
                !last && styles.divider,
                pressed && { backgroundColor: colors.mist },
              ]}
            >
              <View style={{ flex: 1, gap: 4 }}>
                <Text variant="bodyStrong">{item.isHealthy ? `Healthy ${item.plant.toLowerCase()}` : item.condition}</Text>
                <Text variant="caption" color={colors.moss} numberOfLines={1}>
                  {item.isHealthy ? 'Reference for a disease-free leaf' : item.type}
                </Text>
              </View>
              <StatusChip severity={item.severity} isHealthy={item.isHealthy} compact />
              <ChevronRight size={18} color={colors.faint} />
            </Pressable>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  head: { paddingHorizontal: space.lg, marginBottom: space.md, gap: 2 },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
    marginHorizontal: space.lg,
    paddingHorizontal: space.md,
    height: 50,
    borderRadius: radius.pill,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.line,
  },
  input: { flex: 1, fontFamily: fonts.medium, fontSize: 15, color: colors.ink, paddingVertical: 0 },
  chips: { gap: space.xs, paddingHorizontal: space.lg, paddingVertical: space.sm },
  chip: { paddingHorizontal: space.md, paddingVertical: space.xs, borderRadius: radius.pill, backgroundColor: colors.paper },
  chipActive: { backgroundColor: colors.forest },
  sectionTitle: { marginTop: space.md, marginBottom: space.xs },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    paddingVertical: space.md,
    paddingHorizontal: space.md,
    backgroundColor: colors.paper,
  },
  first: { borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg },
  last: { borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
});
