import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect, router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/contexts/AuthContext';
import { api, ApiError } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { colors, spacing } from '@/theme/tokens';
import type { PerfilDTO } from '@/lib/types';

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function fmt(iso: string): string {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

export default function PerfilTab() {
  const { usuario, cerrarSesion } = useAuth();
  const [perfil, setPerfil] = useState<PerfilDTO | null>(null);
  const [error, setError] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setError(null);
    try {
      const p = await api.get<PerfilDTO | null>('/perfil');
      setPerfil(p);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setPerfil(null);
        return;
      }
      setError(err instanceof ApiError ? err.message : 'No se pudo cargar tu perfil.');
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  // Refrescar cuando la pestaña reciba el foco (después de editar)
  useFocusEffect(
    useCallback(() => {
      void cargar();
    }, [cargar]),
  );

  function editar() {
    router.push({ pathname: '/onboarding', params: { from: '/(tabs)/perfil' } });
  }

  function confirmarSalir() {
    Alert.alert('Cerrar sesión', '¿Seguro que quieres salir?', [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Cerrar sesión',
        style: 'destructive',
        onPress: async () => {
          await cerrarSesion();
          router.replace('/(auth)/login');
        },
      },
    ]);
  }

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.headerCard}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{iniciales(usuario?.nombre ?? '')}</Text>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.nombre}>{usuario?.nombre}</Text>
          <Text style={styles.email}>{usuario?.email}</Text>
        </View>
        <Badge tono="neutral">FREE</Badge>
      </View>

      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      {perfil ? (
        <>
          <Card>
            <CardHeader>
              <View style={styles.titleRow}>
                <View style={{ flex: 1 }}>
                  <CardTitle>Datos personales</CardTitle>
                  <CardDescription>{perfil.titulo}</CardDescription>
                </View>
                <Button variant="outline" size="sm" onPress={editar}>
                  <Ionicons name="create-outline" size={14} color={colors.ink} />
                  <Text style={{ color: colors.ink, fontWeight: '600', marginLeft: 6 }}>
                    Editar
                  </Text>
                </Button>
              </View>
            </CardHeader>
            <CardContent>
              <Linea label="Email" valor={perfil.datosPersonales.email} />
              <Linea label="Teléfono" valor={perfil.datosPersonales.telefono} />
              <Linea label="Ubicación" valor={perfil.datosPersonales.ubicacion} />
              <Linea label="LinkedIn" valor={perfil.datosPersonales.linkedin} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Experiencia</CardTitle>
              <CardDescription>{perfil.experiencias.length} posiciones</CardDescription>
            </CardHeader>
            <CardContent>
              {perfil.experiencias.map((e, i) => (
                <View key={i} style={styles.expItem}>
                  <Text style={styles.expPuesto}>{e.puesto}</Text>
                  <Text style={styles.expEmpresa}>{e.empresa}</Text>
                  <Text style={styles.expFechas}>
                    {fmt(e.fechaInicio)} – {e.fechaFin ? fmt(e.fechaFin) : 'actual'}
                  </Text>
                  {e.logros.length > 0 ? (
                    <View style={{ marginTop: 4, gap: 2 }}>
                      {e.logros.map((l, j) => (
                        <Text key={j} style={styles.logro}>
                          • {l}
                        </Text>
                      ))}
                    </View>
                  ) : null}
                </View>
              ))}
            </CardContent>
          </Card>

          {perfil.educacion.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Educación</CardTitle>
              </CardHeader>
              <CardContent>
                {perfil.educacion.map((e, i) => (
                  <View key={i} style={styles.expItem}>
                    <Text style={styles.expPuesto}>{e.titulo}</Text>
                    <Text style={styles.expEmpresa}>{e.institucion}</Text>
                    <Text style={styles.expFechas}>
                      {fmt(e.fechaInicio)} – {e.fechaFin ? fmt(e.fechaFin) : 'actual'}
                    </Text>
                  </View>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {perfil.habilidades.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Habilidades</CardTitle>
              </CardHeader>
              <CardContent>
                <View style={styles.chipsWrap}>
                  {perfil.habilidades.map((s, i) => (
                    <Badge key={i} tono="info">
                      {s.nombre} · {s.nivel}
                    </Badge>
                  ))}
                </View>
              </CardContent>
            </Card>
          ) : null}

          {perfil.idiomas.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Idiomas</CardTitle>
              </CardHeader>
              <CardContent>
                <View style={styles.chipsWrap}>
                  {perfil.idiomas.map((i, idx) => (
                    <Badge key={idx} tono="gold">
                      {i.nombre} · {i.nivel}
                    </Badge>
                  ))}
                </View>
              </CardContent>
            </Card>
          ) : null}
        </>
      ) : (
        <Card>
          <CardContent style={{ alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm }}>
            <Text style={styles.muted}>Aún no completaste tu perfil base.</Text>
            <Button onPress={editar}>Completar onboarding</Button>
          </CardContent>
        </Card>
      )}

      <Button variant="outline" onPress={confirmarSalir}>
        Cerrar sesión
      </Button>
    </ScrollView>
  );
}

function Linea({ label, valor }: { label: string; valor: string | null }) {
  if (!valor) return null;
  return (
    <View style={styles.linea}>
      <Text style={styles.lineaLabel}>{label}</Text>
      <Text style={styles.lineaValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, gap: spacing.md, paddingBottom: spacing.xxl },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: colors.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#0F172A0D',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontWeight: '700', color: colors.ink, fontSize: 16 },
  nombre: { fontSize: 16, fontWeight: '600', color: colors.ink },
  email: { fontSize: 12, color: colors.inkMuted },
  errorText: {
    color: '#B91C1C',
    fontSize: 13,
    padding: 10,
    backgroundColor: '#FEF2F2',
    borderRadius: 8,
  },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  linea: { gap: 2 },
  lineaLabel: {
    color: colors.inkMuted,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  lineaValor: { color: colors.ink, fontSize: 14 },
  expItem: { gap: 2, paddingVertical: 6 },
  expPuesto: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  expEmpresa: { color: colors.inkSoft, fontSize: 13 },
  expFechas: { color: colors.inkMuted, fontSize: 11 },
  logro: { color: colors.inkSoft, fontSize: 12, lineHeight: 17 },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  muted: { color: colors.inkSoft, fontSize: 13, textAlign: 'center' },
});
