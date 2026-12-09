import Svg, { Path, Rect } from 'react-native-svg';
import { View } from 'react-native';
import { colors } from '@/theme';
import { Text } from './Text';

/**
 * PlantIQ mark: a leaf inside viewfinder brackets. It stands for the product's
 * one job, which is looking closely at a leaf.
 */
export function LogoMark({ size = 40, background = colors.forest, leaf = colors.sprout, bracket = colors.white }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64" accessibilityLabel="PlantIQ logo">
      <Rect width="64" height="64" rx="18" fill={background} />
      <Path
        d="M14 22v-5a3 3 0 0 1 3-3h5M42 14h5a3 3 0 0 1 3 3v5M50 42v5a3 3 0 0 1-3 3h-5M22 50h-5a3 3 0 0 1-3-3v-5"
        stroke={bracket}
        strokeWidth={3.2}
        strokeLinecap="round"
        fill="none"
      />
      <Path d="M43 21c-12 0-21 6.5-21 17 0 2 .4 3.7 1 5 10.5 0 20-6.5 20-22Z" fill={leaf} />
      <Path d="M22.5 43.5c4-7 9-12 15-15.5" stroke={background} strokeWidth={2.4} strokeLinecap="round" fill="none" />
    </Svg>
  );
}

export function Wordmark({ size = 40, tone = 'dark' as 'dark' | 'light' }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <LogoMark size={size} />
      <Text variant="heading" color={tone === 'dark' ? colors.canopy : colors.white} style={{ letterSpacing: -0.6 }}>
        PlantIQ
      </Text>
    </View>
  );
}
