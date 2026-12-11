import type { ThemeMode } from '@nightbite/domain-types';

export interface NightbiteThemePalette {
  mode: Exclude<ThemeMode, 'system'>;
  bg: string;
  bgElevated: string;
  surface: string;
  surfaceHover: string;
  border: string;
  primary: string;
  onPrimary: string;
  primaryLink: string;
  accent: string;
  onAccent: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  success: string;
  warning: string;
  danger: string;
  vegGreen: string;
}

export const MIDNIGHT_PREMIUM_THEME: NightbiteThemePalette = {
  mode: 'midnight',
  bg: '#101010',
  bgElevated: '#171717',
  surface: '#222222',
  surfaceHover: '#2C2C2C',
  border: '#343434',
  primary: '#FF6B00',
  onPrimary: '#101010', // 6.68:1 contrast ratio on #FF6B00 (WCAG AA/AAA)
  primaryLink: '#FF8A33', // 6.9:1 on #101010
  accent: '#FFC857',
  onAccent: '#101010',
  textPrimary: '#FFFFFF',
  textSecondary: '#D4D4D8',
  textMuted: '#A1A1AA',
  success: '#34D399',
  warning: '#FBBF24',
  danger: '#F87171',
  vegGreen: '#22C55E',
};

export const MODERN_COMMERCE_THEME: NightbiteThemePalette = {
  mode: 'modern',
  bg: '#FFFFFF',
  bgElevated: '#FAFAFA',
  surface: '#F5F5F5',
  surfaceHover: '#EAEAEA',
  border: '#E4E4E7',
  primary: '#FF6500',
  onPrimary: '#141414', // 6.5:1 contrast ratio on #FF6500 (WCAG AA/AAA)
  primaryLink: '#B84300', // 5.7:1 on #FFFFFF (WCAG AA)
  accent: '#FFE4CC',
  onAccent: '#202020',
  textPrimary: '#202020',
  textSecondary: '#52525B',
  textMuted: '#71717A',
  success: '#15803D',
  warning: '#B45309',
  danger: '#B91C1C',
  vegGreen: '#15803D',
};

export const TYPOGRAPHY_SCALE = {
  fontDisplay: '"Plus Jakarta Sans", system-ui, -apple-system, sans-serif',
  fontBody: '"Inter", system-ui, -apple-system, sans-serif',
} as const;

export const SPACING_SCALE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  '2xl': 32,
  '3xl': 48,
} as const;

export const RADII = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 9999,
} as const;
