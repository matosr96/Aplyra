import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Link, router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/lib/api-client';
import { Button } from '@/components/Button';
import { Field } from '@/components/Input';
import { colors, spacing } from '@/theme/tokens';

export default function LoginScreen() {
  const { iniciarSesion } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit() {
    setError(null);
    setEnviando(true);
    try {
      await iniciarSesion(email.trim(), password);
      router.replace('/(tabs)');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado al iniciar sesión.');
    } finally {
      setEnviando(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brandWrap}>
            <Text style={styles.brand}>
              Aplyra<Text style={styles.brandDot}>.</Text>
            </Text>
          </View>

          <Text style={styles.h1}>Bienvenido de vuelta</Text>
          <Text style={styles.sub}>
            Inicia sesión para optimizar tu próximo CV en segundos.
          </Text>

          <View style={styles.form}>
            <Field
              label="Correo electrónico"
              autoCapitalize="none"
              autoComplete="email"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
            />
            <Field
              label="Contraseña"
              autoCapitalize="none"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Button onPress={onSubmit} loading={enviando} disabled={!email || !password}>
              Iniciar sesión
            </Button>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerText}>¿No tienes cuenta? </Text>
            <Link href="/(auth)/register" replace style={styles.footerLink}>
              Crea una gratis
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  scroll: { padding: spacing.xl, gap: spacing.lg, flexGrow: 1 },
  brandWrap: { alignItems: 'flex-start' },
  brand: { fontSize: 22, fontWeight: '700', color: colors.ink, letterSpacing: -0.5 },
  brandDot: { color: colors.brand },
  h1: {
    fontSize: 28,
    fontWeight: '600',
    color: colors.ink,
    letterSpacing: -0.5,
    marginTop: spacing.xl,
  },
  sub: { fontSize: 15, color: colors.inkSoft, marginTop: 4 },
  form: { gap: spacing.md, marginTop: spacing.lg },
  error: {
    color: '#B91C1C',
    fontSize: 13,
    padding: 10,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xl,
  },
  footerText: { color: colors.inkSoft, fontSize: 14 },
  footerLink: { color: colors.brand, fontSize: 14, fontWeight: '600' },
});
