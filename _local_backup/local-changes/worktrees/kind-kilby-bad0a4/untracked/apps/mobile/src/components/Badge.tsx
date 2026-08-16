import { StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/theme/tokens';

type Tono = 'success' | 'warning' | 'danger' | 'info' | 'neutral' | 'gold';

const TONOS: Record<Tono, { bg: string; fg: string }> = {
  success: { bg: '#ECFDF5', fg: '#047857' },
  warning: { bg: '#FFFBEB', fg: '#B45309' },
  danger: { bg: '#FEF2F2', fg: '#B91C1C' },
  info: { bg: '#EFF6FF', fg: '#1D4ED8' },
  neutral: { bg: colors.surfaceSubtle, fg: colors.inkSoft },
  gold: { bg: '#FFF7E6', fg: '#A88A45' },
};

export function Badge({ children, tono = 'neutral' }: { children: React.ReactNode; tono?: Tono }) {
  const t = TONOS[tono];
  return (
    <View style={[styles.badge, { backgroundColor: t.bg }]}>
      <Text style={[styles.text, { color: t.fg }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.pill,
  },
  text: {
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
});
