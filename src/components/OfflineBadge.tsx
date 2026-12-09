import { StyleSheet, View } from 'react-native';
import { WifiOff, Cpu } from 'lucide-react-native';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { colors, radius, space } from '@/theme';
import { Text } from './Text';

/**
 * Network status pill. Detection works either way; the badge tells the farmer
 * whether they are offline and that this does not matter.
 */
export function OfflineBadge() {
  const { isOffline } = useNetworkStatus();
  const Icon = isOffline ? WifiOff : Cpu;
  return (
    <View
      style={[styles.pill, isOffline ? styles.offline : styles.online]}
      accessible
      accessibilityLabel={isOffline ? 'You are offline. Scanning still works.' : 'On-device AI. Works without internet.'}
    >
      <Icon size={14} color={isOffline ? colors.canopy : colors.forest} strokeWidth={2.4} />
      <Text variant="micro" color={colors.canopy}>
        {isOffline ? 'Offline, still works' : 'On-device AI'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: space.sm,
    paddingVertical: 7,
    borderRadius: radius.pill,
  },
  online: { backgroundColor: colors.sproutSoft },
  offline: { backgroundColor: colors.sprout },
});
