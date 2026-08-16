import { StyleSheet, Text, View } from 'react-native';
import type { ViewProps, StyleProp, ViewStyle } from 'react-native';
import { colors, radius, shadows } from '@/theme/tokens';

export function Card({ style, children, ...rest }: ViewProps) {
  return (
    <View {...rest} style={[styles.card, style]}>
      {children}
    </View>
  );
}

export function CardHeader({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.header, style]}>{children}</View>;
}

export function CardTitle({ children }: { children: React.ReactNode }) {
  return <Text style={styles.title}>{children}</Text>;
}

export function CardDescription({ children }: { children: React.ReactNode }) {
  return <Text style={styles.description}>{children}</Text>;
}

export function CardContent({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.content, style]}>{children}</View>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: '#0F172A0D',
    ...shadows.card,
  },
  header: {
    padding: 18,
    paddingBottom: 12,
    gap: 4,
  },
  title: {
    fontSize: 17,
    fontWeight: '600',
    color: colors.ink,
  },
  description: {
    fontSize: 13,
    color: colors.inkSoft,
  },
  content: {
    padding: 18,
    paddingTop: 0,
    gap: 12,
  },
});
