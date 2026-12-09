import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { colors, radius, shadow, space } from '@/theme';

export interface CardProps {
  children: ReactNode;
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  /** Raised cards sit above the page; flat cards are separated by a hairline. */
  elevated?: boolean;
  padded?: boolean;
  accessibilityLabel?: string;
}

export function Card({ children, onPress, style, elevated = false, padded = true, accessibilityLabel }: CardProps) {
  const body = [styles.card, elevated ? shadow.soft : styles.flat, padded && styles.padded, style];
  if (!onPress) return <View style={body}>{children}</View>;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [...body, pressed && styles.pressed]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.paper, borderRadius: radius.lg },
  flat: { borderWidth: 1, borderColor: colors.line },
  padded: { padding: space.lg },
  pressed: { opacity: 0.85, transform: [{ scale: 0.99 }] },
});
