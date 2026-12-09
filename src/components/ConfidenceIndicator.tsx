import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { HIGH_CONFIDENCE_THRESHOLD, LOW_CONFIDENCE_THRESHOLD } from '@/constants/model';
import { colors, radius, space } from '@/theme';
import { formatPercent } from '@/utils/format';
import { Text } from './Text';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function confidenceTone(p: number) {
  if (p >= HIGH_CONFIDENCE_THRESHOLD) return { color: colors.healthy, soft: colors.healthySoft, label: 'High confidence' };
  if (p >= LOW_CONFIDENCE_THRESHOLD) return { color: colors.amber, soft: colors.amberSoft, label: 'Moderate confidence' };
  return { color: colors.brick, soft: colors.brickSoft, label: 'Low confidence' };
}

/** Circular gauge showing the model's top-1 probability. */
export function ConfidenceRing({ value, size = 112, stroke = 10 }: { value: number; size?: number; stroke?: number }) {
  const reduced = useReducedMotion();
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const progress = useSharedValue(reduced ? value : 0);
  const tone = confidenceTone(value);

  useEffect(() => {
    progress.value = reduced ? value : withTiming(value, { duration: 900, easing: Easing.out(Easing.cubic) });
  }, [value, reduced, progress]);

  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: c * (1 - progress.value) }));

  return (
    <View
      style={{ width: size, height: size }}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={`Confidence ${formatPercent(value)}, ${tone.label.toLowerCase()}`}
    >
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={tone.soft} strokeWidth={stroke} fill="none" />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={tone.color}
          strokeWidth={stroke}
          fill="none"
          strokeLinecap="round"
          strokeDasharray={`${c} ${c}`}
          animatedProps={animatedProps}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text variant="title" color={colors.canopy} style={{ fontSize: size * 0.24, lineHeight: size * 0.3 }}>
          {formatPercent(value)}
        </Text>
        <Text variant="micro" color={colors.moss}>
          confidence
        </Text>
      </View>
    </View>
  );
}

/** Horizontal bar for secondary predictions. */
export function ConfidenceBar({ value, color = colors.forest }: { value: number; color?: string }) {
  const reduced = useReducedMotion();
  const w = useSharedValue(reduced ? value : 0);
  useEffect(() => {
    w.value = reduced ? value : withTiming(value, { duration: 700, easing: Easing.out(Easing.cubic) });
  }, [value, reduced, w]);
  const style = useAnimatedStyle(() => ({ width: `${Math.max(w.value * 100, 1.5)}%` }));
  return (
    <View style={styles.track}>
      <Animated.View style={[styles.fill, { backgroundColor: color }, style]} />
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  track: { height: 8, borderRadius: radius.pill, backgroundColor: colors.mist, overflow: 'hidden', marginTop: space.xs },
  fill: { height: '100%', borderRadius: radius.pill },
});
