import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft } from 'lucide-react-native';
import { colors, radius, space } from '@/theme';
import { Text } from './Text';

export interface HeaderProps {
  title?: string;
  /** Show a back button (default true). */
  back?: boolean;
  onBack?: () => void;
  right?: ReactNode;
  tone?: 'light' | 'dark';
}

/** Screen header with a round back button, centered title and optional action. */
export function Header({ title, back = true, onBack, right, tone = 'light' }: HeaderProps) {
  const router = useRouter();
  const fg = tone === 'dark' ? colors.white : colors.ink;
  const btnBg = tone === 'dark' ? 'rgba(255,255,255,0.16)' : colors.paper;

  return (
    <View style={styles.row}>
      <View style={styles.side}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            hitSlop={8}
            onPress={onBack ?? (() => (router.canGoBack() ? router.back() : router.replace('/')))}
            style={[styles.iconBtn, { backgroundColor: btnBg }]}
          >
            <ChevronLeft size={22} color={fg} strokeWidth={2.4} />
          </Pressable>
        ) : null}
      </View>
      <Text variant="subheading" color={fg} numberOfLines={1} style={styles.title} accessibilityRole="header">
        {title ?? ''}
      </Text>
      <View style={[styles.side, styles.right]}>{right}</View>
    </View>
  );
}

export function HeaderIconButton({
  icon,
  onPress,
  label,
  tone = 'light',
  danger,
}: {
  icon: ReactNode;
  onPress: () => void;
  label: string;
  tone?: 'light' | 'dark';
  danger?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      hitSlop={8}
      onPress={onPress}
      style={[
        styles.iconBtn,
        { backgroundColor: danger ? colors.brickSoft : tone === 'dark' ? 'rgba(255,255,255,0.16)' : colors.paper },
      ]}
    >
      {icon}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: space.lg,
    paddingVertical: space.xs,
    minHeight: 56,
  },
  side: { width: 44 },
  right: { alignItems: 'flex-end' },
  title: { flex: 1, textAlign: 'center' },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
