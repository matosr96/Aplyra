import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { TextInputProps } from 'react-native';
import { colors, radius } from '@/theme/tokens';

interface FieldProps extends TextInputProps {
  label?: string;
  helper?: string;
  error?: string | null;
}

export function Field({ label, helper, error, style, ...rest }: FieldProps) {
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <TextInput
        {...rest}
        placeholderTextColor={colors.inkMuted}
        style={[styles.input, error ? styles.inputError : null, style]}
      />
      {error ? (
        <Text style={styles.error}>{error}</Text>
      ) : helper ? (
        <Text style={styles.helper}>{helper}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: colors.ink,
    fontWeight: '500',
    fontSize: 13,
  },
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.surfaceStrong,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.ink,
  },
  inputError: {
    borderColor: colors.rose,
  },
  helper: { color: colors.inkMuted, fontSize: 12 },
  error: { color: colors.rose, fontSize: 12 },
});
