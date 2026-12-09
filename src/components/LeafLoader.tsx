import { useEffect } from 'react';
import { View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from 'react-native-reanimated';
import { colors, space } from '@/theme';
import { LogoMark } from './Logo';
import { Text } from './Text';

/** Breathing logo mark used as a general loading indicator. */
export function LeafLoader({ label, size = 64 }: { label?: string; size?: number }) {
  const reduced = useReducedMotion();
  const t = useSharedValue(0);
  useEffect(() => {
    if (!reduced) t.value = withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.sin) }), -1, true);
    return () => cancelAnimation(t);
  }, [reduced, t]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 + t.value * 0.08 }], opacity: 0.75 + t.value * 0.25 }));
  return (
    <View style={{ alignItems: 'center', gap: space.md }} accessible accessibilityRole="progressbar" accessibilityLabel={label ?? 'Loading'}>
      <Animated.View style={style}>
        <LogoMark size={size} />
      </Animated.View>
      {label ? (
        <Text variant="caption" color={colors.moss}>
          {label}
        </Text>
      ) : null}
    </View>
  );
}
