// Paleta extraída del frontend web (tailwind.config.ts) para mantener coherencia visual.
export const colors = {
  surface: '#F8FAFC',
  surfaceSubtle: '#F1F5F9',
  surfaceStrong: '#E2E8F0',
  ink: '#1E2A38',
  inkSoft: '#475569',
  inkMuted: '#94A3B8',
  brand: '#547A95',
  brandDeep: '#3F5E73',
  brandLight: '#7896AE',
  gold: '#C9A961',
  goldDeep: '#A88A45',
  white: '#FFFFFF',
  emerald: '#059669',
  emeraldSoft: '#ECFDF5',
  amber: '#D97706',
  amberSoft: '#FFFBEB',
  rose: '#DC2626',
  roseSoft: '#FEF2F2',
} as const;

export const radius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 18,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const typography = {
  display: { fontWeight: '600' as const, letterSpacing: -0.5 },
  body: { fontWeight: '400' as const },
  caption: { fontSize: 12, color: colors.inkMuted },
} as const;

export const shadows = {
  card: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 2,
  },
  cardHover: {
    shadowColor: '#0F172A',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 18,
    elevation: 4,
  },
} as const;
