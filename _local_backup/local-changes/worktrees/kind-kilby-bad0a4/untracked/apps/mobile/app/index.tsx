import { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { Redirect } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { obtenerPerfil } from '@/lib/perfil';
import { colors } from '@/theme/tokens';

export default function Index() {
  const { cargando, usuario } = useAuth();
  const [perfilEstado, setPerfilEstado] = useState<'idle' | 'cargando' | 'existe' | 'falta'>(
    'idle',
  );

  useEffect(() => {
    if (!usuario || cargando) return;
    setPerfilEstado('cargando');
    obtenerPerfil()
      .then((p) => setPerfilEstado(p ? 'existe' : 'falta'))
      .catch(() => setPerfilEstado('existe'));
  }, [usuario, cargando]);

  if (cargando || (usuario && perfilEstado === 'cargando')) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.brand} size="large" />
      </View>
    );
  }
  if (!usuario) return <Redirect href="/(auth)/login" />;
  if (perfilEstado === 'falta') return <Redirect href="/onboarding" />;
  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
});
