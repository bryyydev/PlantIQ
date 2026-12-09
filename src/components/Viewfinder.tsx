import { useEffect } from 'react';
import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { colors } from '@/theme';

interface CornersProps {
  color?: string;
  thickness?: number;
  length?: number;
  radius?: number;
  inset?: number;
}

/** Four viewfinder corner brackets, PlantIQ's recurring visual motif. */
export function ViewfinderCorners({
  color = colors.white,
  thickness = 3,
  length = 28,
  radius = 14,
  inset = 0,
}: CornersProps) {
  const base: ViewStyle = { position: 'absolute', width: length, height: length, borderColor: color };
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { margin: inset }]}>
      <View style={[base, { top: 0, left: 0, borderTopWidth: thickness, borderLeftWidth: thickness, borderTopLeftRadius: radius }]} />
      <View style={[base, { top: 0, right: 0, borderTopWidth: thickness, borderRightWidth: thickness, borderTopRightRadius: radius }]} />
      <View style={[base, { bottom: 0, left: 0, borderBottomWidth: thickness, borderLeftWidth: thickness, borderBottomLeftRadius: radius }]} />
      <View style={[base, { bottom: 0, right: 0, borderBottomWidth: thickness, borderRightWidth: thickness, borderBottomRightRadius: radius }]} />
    </View>
  );
}

/**
 * A scan line sweeping top to bottom while inference runs. With reduced motion
 * enabled it becomes a gentle pulse.
 */
export function ScanSweep({ height, active = true, color = colors.sprout }: { height: number; active?: boolean; color?: string }) {
  const reduced = useReducedMotion();
  const progress = useSharedValue(0);

  useEffect(() => {
    if (!active) {
      cancelAnimation(progress);
      return;
    }
    progress.value = 0;
    progress.value = reduced
      ? withRepeat(withSequence(withTiming(1, { duration: 900 }), withTiming(0, { duration: 900 })), -1)
      : withRepeat(withTiming(1, { duration: 1600, easing: Easing.inOut(Easing.quad) }), -1, true);
    return () => cancelAnimation(progress);
  }, [active, reduced, progress]);

  const lineStyle = useAnimatedStyle(() =>
    reduced
      ? { opacity: 0.3 + progress.value * 0.5, transform: [{ translateY: height / 2 }] }
      : { opacity: 1, transform: [{ translateY: progress.value * (height - 3) }] },
  );
  const glowStyle = useAnimatedStyle(() => ({
    opacity: reduced ? 0 : 0.28,
    transform: [{ translateY: progress.value * (height - 3) - 36 }],
  }));

  if (!active) return null;
  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, { overflow: 'hidden' }]}>
      <Animated.View style={[styles.glow, { backgroundColor: color }, glowStyle]} />
      <Animated.View style={[styles.line, { backgroundColor: color, shadowColor: color }, lineStyle]} />
    </View>
  );
}

const styles = StyleSheet.create({
  line: { position: 'absolute', left: 0, right: 0, height: 3, borderRadius: 2, elevation: 4, shadowOpacity: 0.9, shadowRadius: 8 },
  glow: { position: 'absolute', left: 0, right: 0, height: 36 },
});
