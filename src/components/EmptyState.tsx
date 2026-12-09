import type { ComponentType } from 'react';
import { StyleSheet, View } from 'react-native';
import type { LucideProps } from 'lucide-react-native';
import { colors, radius, space } from '@/theme';
import { Button } from './Button';
import { Text } from './Text';

export interface EmptyStateProps {
  icon: ComponentType<LucideProps>;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.icon}>
        <Icon size={30} color={colors.forest} strokeWidth={1.8} />
      </View>
      <Text variant="subheading" align="center">
        {title}
      </Text>
      <Text variant="body" color={colors.moss} align="center" style={styles.msg}>
        {message}
      </Text>
      {actionLabel && onAction ? <Button label={actionLabel} onPress={onAction} size="md" style={{ marginTop: space.md }} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignItems: 'center', paddingVertical: space.xxl, paddingHorizontal: space.xl },
  icon: {
    width: 72,
    height: 72,
    borderRadius: radius.xl,
    backgroundColor: colors.sproutSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: space.md,
  },
  msg: { marginTop: space.xxs, maxWidth: 300 },
});
