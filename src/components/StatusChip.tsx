import { StyleSheet, View } from 'react-native';
import { CircleCheck, TriangleAlert, ShieldAlert } from 'lucide-react-native';
import type { Severity } from '@/types';
import { colors, radius, space } from '@/theme';
import { Text } from './Text';

export function severityTone(severity: Severity, isHealthy: boolean) {
  if (isHealthy || severity === 'None') return { fg: colors.healthy, bg: colors.healthySoft, label: 'Healthy', Icon: CircleCheck };
  if (severity === 'Moderate') return { fg: colors.amber, bg: colors.amberSoft, label: 'Moderate risk', Icon: TriangleAlert };
  return {
    fg: colors.brick,
    bg: colors.brickSoft,
    label: severity === 'Very High' ? 'Very high risk' : 'High risk',
    Icon: ShieldAlert,
  };
}

/** Pill showing plant health / disease severity. */
export function StatusChip({ severity, isHealthy, compact }: { severity: Severity; isHealthy: boolean; compact?: boolean }) {
  const t = severityTone(severity, isHealthy);
  return (
    <View style={[styles.chip, { backgroundColor: t.bg }, compact && styles.compact]}>
      <t.Icon size={compact ? 13 : 15} color={t.fg} strokeWidth={2.4} />
      <Text variant={compact ? 'micro' : 'caption'} color={t.fg}>
        {t.label}
      </Text>
    </View>
  );
}

export function Tag({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'brand' | 'dark' }) {
  const bg = tone === 'brand' ? colors.sproutSoft : tone === 'dark' ? 'rgba(255,255,255,0.16)' : colors.mist;
  const fg = tone === 'brand' ? colors.canopy : tone === 'dark' ? colors.white : colors.moss;
  return (
    <View style={[styles.chip, styles.compact, { backgroundColor: bg }]}>
      <Text variant="micro" color={fg}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: radius.pill,
  },
  compact: { paddingHorizontal: 10, paddingVertical: 4, gap: 4 },
});
