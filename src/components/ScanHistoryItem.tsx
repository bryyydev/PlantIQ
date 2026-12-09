import { Pressable, StyleSheet, View } from 'react-native';
import { Image } from 'expo-image';
import { ChevronRight } from 'lucide-react-native';
import type { ScanRecord } from '@/types';
import { colors, radius, space } from '@/theme';
import { formatPercent, formatRelativeTime } from '@/utils/format';
import { Text } from './Text';

/** One row in a scan history list. */
export function ScanHistoryItem({ scan, onPress, last }: { scan: ScanRecord; onPress: () => void; last?: boolean }) {
  const dot = scan.isHealthy ? colors.healthy : scan.confidence < 0.5 ? colors.faint : colors.brick;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${scan.plant}, ${scan.condition}, ${formatPercent(scan.confidence)} confidence, ${formatRelativeTime(scan.createdAt)}`}
      style={({ pressed }) => [styles.row, !last && styles.divider, pressed && { backgroundColor: colors.mist }]}
    >
      <Image source={{ uri: scan.imageUri }} style={styles.thumb} contentFit="cover" transition={150} />
      <View style={styles.body}>
        <Text variant="bodyStrong" numberOfLines={1}>
          {scan.condition}
        </Text>
        <View style={styles.meta}>
          <View style={[styles.dot, { backgroundColor: dot }]} />
          <Text variant="caption" color={colors.moss} numberOfLines={1}>
            {scan.plant} · {formatPercent(scan.confidence)}
          </Text>
        </View>
      </View>
      <View style={styles.trailing}>
        <Text variant="micro" color={colors.faint}>
          {formatRelativeTime(scan.createdAt)}
        </Text>
        <ChevronRight size={18} color={colors.faint} />
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, paddingVertical: space.sm, paddingHorizontal: space.md },
  divider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  thumb: { width: 56, height: 56, borderRadius: radius.md, backgroundColor: colors.leafTint },
  body: { flex: 1, gap: 2 },
  meta: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  trailing: { alignItems: 'flex-end', gap: 4 },
});
