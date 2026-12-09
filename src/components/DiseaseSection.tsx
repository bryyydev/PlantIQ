import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { colors, radius, space } from '@/theme';
import { Text } from './Text';

export interface DiseaseSectionProps {
  title: string;
  icon: ComponentType<LucideProps>;
  items?: string[];
  body?: string;
  accent?: string;
}

/** A titled block of disease knowledge: description paragraph or a bullet list. */
export function DiseaseSection({ title, icon: Icon, items, body, accent = colors.forest }: DiseaseSectionProps) {
  return (
    <View style={styles.section}>
      <View style={styles.head}>
        <View style={[styles.iconWrap, { backgroundColor: colors.mist }]}>
          <Icon size={18} color={accent} strokeWidth={2.2} />
        </View>
        <Text variant="subheading" accessibilityRole="header">
          {title}
        </Text>
      </View>
      {body ? (
        <Text variant="body" color={colors.ink} style={styles.paragraph}>
          {body}
        </Text>
      ) : null}
      {items?.map((item, i) => (
        <View key={i} style={styles.item}>
          <View style={[styles.bullet, { backgroundColor: accent }]} />
          <Text variant="body" style={styles.itemText}>
            {item}
          </Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { paddingVertical: space.lg, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.line },
  head: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginBottom: space.sm },
  iconWrap: { width: 34, height: 34, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  paragraph: { color: colors.ink },
  item: { flexDirection: 'row', gap: space.sm, paddingVertical: 5 },
  bullet: { width: 6, height: 6, borderRadius: 3, marginTop: 9 },
  itemText: { flex: 1 },
});
