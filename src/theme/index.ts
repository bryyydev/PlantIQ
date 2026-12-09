/**
 * PlantIQ design tokens.
 *
 * One typeface (Plus Jakarta Sans, bundled for offline use), a forest-green
 * brand color, a fresh sprout-green accent and soft green-tinted neutrals.
 * Severity colors (amber / brick) are reserved for disease status only.
 */
import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const colors = {
  forest: '#1E4D36',
  forestPressed: '#173E2B',
  canopy: '#123524',
  sprout: '#B5DB7C',
  sproutSoft: '#E4F2CF',
  leafTint: '#DCEBDD',
  mist: '#F1F5EF',
  paper: '#FFFFFF',
  ink: '#16241C',
  moss: '#5E6E64',
  faint: '#93A198',
  line: '#E1E8E0',
  amber: '#C98A16',
  amberSoft: '#FBF0DA',
  brick: '#B23A2B',
  brickSoft: '#F9E3DF',
  healthy: '#2F7D4F',
  healthySoft: '#E1F1E6',
  overlay: 'rgba(10, 26, 18, 0.55)',
  white: '#FFFFFF',
  black: '#000000',
} as const;

export const fonts = {
  regular: 'PlusJakartaSans_400Regular',
  medium: 'PlusJakartaSans_500Medium',
  semibold: 'PlusJakartaSans_600SemiBold',
  bold: 'PlusJakartaSans_700Bold',
  extrabold: 'PlusJakartaSans_800ExtraBold',
} as const;

/** Modular type scale (≈1.2 ratio). */
export const type = {
  display: { fontFamily: fonts.extrabold, fontSize: 34, lineHeight: 40, letterSpacing: -0.8 },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34, letterSpacing: -0.5 },
  heading: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28, letterSpacing: -0.3 },
  subheading: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 24, letterSpacing: -0.1 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 23 },
  bodyStrong: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 23 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  micro: { fontFamily: fonts.semibold, fontSize: 11, lineHeight: 14, letterSpacing: 0.2 },
} satisfies Record<string, TextStyle>;

export const space = { xxs: 4, xs: 8, sm: 12, md: 16, lg: 20, xl: 24, xxl: 32, xxxl: 44 } as const;

/** Radii vary by hierarchy: hero surfaces are the roundest, chips are pills. */
export const radius = { sm: 10, md: 14, lg: 20, xl: 28, pill: 999 } as const;

const tintedShadow = (elevation: number, opacity: number, blur: number, y: number): ViewStyle =>
  Platform.select({
    android: { elevation, shadowColor: '#0F3B25' },
    default: {
      shadowColor: '#0F3B25',
      shadowOpacity: opacity,
      shadowRadius: blur,
      shadowOffset: { width: 0, height: y },
    },
  }) as ViewStyle;

export const shadow = {
  soft: tintedShadow(2, 0.06, 10, 3),
  raised: tintedShadow(6, 0.12, 18, 8),
} as const;

export const theme = { colors, fonts, type, space, radius, shadow };
export type Theme = typeof theme;
