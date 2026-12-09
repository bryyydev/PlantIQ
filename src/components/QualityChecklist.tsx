import { StyleSheet, View } from 'react-native';
import { CircleCheck, CircleAlert, CircleX } from 'lucide-react-native';
import type { ImageQualityReport, QualityLevel } from '@/types';
import { colors, space } from '@/theme';
import { Text } from './Text';

const icon: Record<QualityLevel, { Icon: typeof CircleCheck; color: string }> = {
  good: { Icon: CircleCheck, color: colors.healthy },
  warning: { Icon: CircleAlert, color: colors.amber },
  poor: { Icon: CircleX, color: colors.brick },
};

/** Results of the image quality checks run before classification. */
export function QualityChecklist({ report }: { report: ImageQualityReport }) {
  return (
    <View style={styles.list}>
      {report.checks.map((c) => {
        const { Icon, color } = icon[c.level];
        return (
          <View key={c.key} style={styles.row} accessible accessibilityLabel={`${c.label}: ${c.detail}`}>
            <Icon size={18} color={color} strokeWidth={2.3} />
            <Text variant="bodyStrong" style={styles.label}>
              {c.label}
            </Text>
            <Text variant="caption" color={c.level === 'good' ? colors.moss : color} style={styles.detail} numberOfLines={2}>
              {c.detail}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  label: { width: 104 },
  detail: { flex: 1, textAlign: 'right' },
});
