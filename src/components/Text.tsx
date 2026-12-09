import { Text as RNText, type TextProps, type TextStyle } from 'react-native';
import { colors, type as typeScale } from '@/theme';

type Variant = keyof typeof typeScale;

export interface AppTextProps extends TextProps {
  variant?: Variant;
  color?: string;
  align?: TextStyle['textAlign'];
}

/** Text with the PlantIQ type scale applied. */
export function Text({ variant = 'body', color = colors.ink, align, style, ...rest }: AppTextProps) {
  return (
    <RNText
      {...rest}
      allowFontScaling
      maxFontSizeMultiplier={1.4}
      style={[typeScale[variant], { color, textAlign: align }, style]}
    />
  );
}
