import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radius } from '@/theme/tokens';

interface Props<T extends string> {
  value: T;
  onChange: (v: T) => void;
  options: readonly T[];
  label?: string;
  placeholder?: string;
}

export function Select<T extends string>({
  value,
  onChange,
  options,
  label,
  placeholder = 'Selecciona…',
}: Props<T>) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      {label ? <Text style={styles.label}>{label}</Text> : null}
      <Pressable onPress={() => setOpen(true)} style={styles.trigger}>
        <Text style={value ? styles.value : styles.placeholder}>
          {value || placeholder}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <View style={styles.sheet}>
            {options.map((opt) => (
              <Pressable
                key={opt}
                onPress={() => {
                  onChange(opt);
                  setOpen(false);
                }}
                style={[styles.option, opt === value && styles.optionActive]}
              >
                <Text style={[styles.optionLabel, opt === value && styles.optionLabelActive]}>
                  {opt}
                </Text>
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.ink, fontWeight: '500', fontSize: 13 },
  trigger: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.surfaceStrong,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  value: { color: colors.ink, fontSize: 14 },
  placeholder: { color: colors.inkMuted, fontSize: 14 },
  chevron: { color: colors.inkMuted, fontSize: 14 },
  backdrop: {
    flex: 1,
    backgroundColor: '#0F172A66',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingVertical: 8,
  },
  option: { paddingHorizontal: 16, paddingVertical: 14 },
  optionActive: { backgroundColor: '#F2F5F8' },
  optionLabel: { fontSize: 15, color: colors.ink },
  optionLabelActive: { fontWeight: '600', color: colors.brandDeep },
});
