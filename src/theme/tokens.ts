export const palette = {
  background: {
    primary: '#FAFAF8',
    elevated: '#FFFFFF',
    tinted: '#F4F2EE',
  },
  glass: {
    thinFill: 'rgba(255, 255, 255, 0.55)',
    regularFill: 'rgba(255, 255, 255, 0.70)',
    thickFill: 'rgba(255, 255, 255, 0.82)',
    edgeHighlight: 'rgba(255, 255, 255, 0.60)',
    hairline: 'rgba(28, 27, 34, 0.06)',
    opaqueFallback: '#FFFFFFCC',
  },
  brand: {
    primary: '#7C5BC9',
    primaryPressed: '#6E3FCF',
    tint: 'rgba(124, 91, 201, 0.12)',
    tintStrong: 'rgba(124, 91, 201, 0.22)',
  },
  text: {
    primary: '#1B1A1F',
    secondary: '#6B6B73',
    tertiary: '#9B9BA3',
    onBrand: '#FFFFFF',
  },
  border: {
    hairline: 'rgba(28, 27, 34, 0.08)',
    subtle: 'rgba(28, 27, 34, 0.04)',
  },
} as const;

export const typography = {
  display: {
    family: 'Poppins_600SemiBold',
    size: 34,
    lineHeight: 41,
  },
  title1: {
    family: 'Poppins_600SemiBold',
    size: 22,
    lineHeight: 28,
  },
  title2: {
    family: 'Inter_600SemiBold',
    size: 17,
    lineHeight: 22,
  },
  body: {
    family: 'Inter_400Regular',
    size: 15,
    lineHeight: 22,
  },
  subhead: {
    family: 'Inter_400Regular',
    size: 13,
    lineHeight: 18,
  },
  caption: {
    family: 'Inter_500Medium',
    size: 12,
    lineHeight: 16,
  },
  chip: {
    family: 'Inter_600SemiBold',
    size: 13,
    lineHeight: 18,
  },
} as const;

export const spacing = (value: number) => 8 * value;

export const radii = {
  xs: 6,
  sm: 10,
  md: 14,
  lg: 20,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#1C1B22',
    shadowOpacity: 0.06,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  glass: {
    shadowColor: '#1C1B22',
    shadowOpacity: 0.08,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  none: {
    shadowColor: 'transparent',
    shadowOpacity: 0,
    shadowRadius: 0,
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
} as const;

export const tokens = { palette, typography, spacing, radii, shadows } as const;

export type Tokens = typeof tokens;
