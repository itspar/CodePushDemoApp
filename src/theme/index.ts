import { Platform } from 'react-native';

/**
 * ItSpar CodePush design tokens.
 * Single source of truth for colour, spacing, radii and type.
 */

export type Scheme = 'light' | 'dark';

const brand = {
  // ItSpar signature indigo → violet
  primary: '#5B5BD6',
  primaryStrong: '#4A4AC4',
  primarySoft: '#EEEEFB',
  accent: '#7C5CFF',
  cyan: '#00B8D9',
};

const palette = {
  light: {
    ...brand,
    bg: '#F5F6FA',
    bgElevated: '#FFFFFF',
    surface: '#FFFFFF',
    surfaceAlt: '#F0F1F7',
    border: '#E3E5EF',
    borderStrong: '#D2D5E4',
    text: '#12131A',
    textMuted: '#5C6076',
    textFaint: '#8A8FA3',
    onPrimary: '#FFFFFF',
    success: '#12A150',
    successSoft: '#E6F6ED',
    warning: '#D97706',
    warningSoft: '#FEF3E2',
    danger: '#E5484D',
    dangerSoft: '#FDECEC',
    info: '#0A7EA4',
    infoSoft: '#E4F3F9',
    codeBg: '#F0F1F7',
    shadow: '#12131A',
    heroFrom: '#4A4AC4',
    heroTo: '#7C5CFF',
  },
  dark: {
    ...brand,
    primarySoft: '#22224A',
    bg: '#0B0C10',
    bgElevated: '#131521',
    surface: '#15172310',
    surfaceAlt: '#1B1E2C',
    border: '#252939',
    borderStrong: '#333850',
    text: '#F2F3F8',
    textMuted: '#A7ADC2',
    textFaint: '#767C93',
    onPrimary: '#FFFFFF',
    success: '#30C871',
    successSoft: '#102A1C',
    warning: '#F5A524',
    warningSoft: '#2E2110',
    danger: '#FF6369',
    dangerSoft: '#2E1416',
    info: '#3ABFF8',
    infoSoft: '#0E2530',
    codeBg: '#1B1E2C',
    shadow: '#000000',
    heroFrom: '#2A2A6B',
    heroTo: '#5B3FBF',
  },
};

// dark.surface above needs to be opaque — fix explicitly
palette.dark.surface = '#151723';

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  pill: 999,
};

export const mono = Platform.select({
  ios: 'Menlo',
  android: 'monospace',
  default: 'monospace',
}) as string;

export const typography = {
  display: { fontSize: 30, fontWeight: '800' as const, letterSpacing: -0.6 },
  title: { fontSize: 20, fontWeight: '700' as const, letterSpacing: -0.3 },
  heading: { fontSize: 16, fontWeight: '700' as const, letterSpacing: -0.2 },
  body: { fontSize: 14, fontWeight: '400' as const, lineHeight: 21 },
  bodyStrong: { fontSize: 14, fontWeight: '600' as const },
  caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 18 },
  overline: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 1.1,
    textTransform: 'uppercase' as const,
  },
};

export type Colors = typeof palette.light;

export const getColors = (scheme: Scheme): Colors => palette[scheme];

export const elevation = (scheme: Scheme, level: 1 | 2 = 1) =>
  scheme === 'dark'
    ? {
        borderWidth: 1,
        borderColor: palette.dark.border,
      }
    : {
        shadowColor: palette.light.shadow,
        shadowOpacity: level === 1 ? 0.05 : 0.09,
        shadowRadius: level === 1 ? 10 : 20,
        shadowOffset: { width: 0, height: level === 1 ? 3 : 8 },
        elevation: level === 1 ? 2 : 5,
        borderWidth: 1,
        borderColor: palette.light.border,
      };
