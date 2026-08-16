import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { api, ApiError } from '@/lib/api-client';
import { descargarYCompartirPDF } from '@/lib/pdf';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { colors, spacing } from '@/theme/tokens';

interface ItemHistorial {
  curriculumOptimizadoId: string;
  ofertaId: string;
  ofertaTitulo: string;
  ofertaEmpresa: string | null;
  ofertaDescripcionSnippet: string;
  ofertaDescripcion: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  fechaGeneracion: string;
}

const DRAFT_KEY = 'aplyra:draft-oferta';

function fechaRelativa(iso: string): string {
  const d = new Date(iso);
  const diff = Date.now() - d.getTime();
  const min = Math.round(diff / 60_000);
  if (min < 1) return 'justo ahora';
  if (min < 60) return `hace ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `hace ${h} h`;
  const dias = Math.round(h / 24);
  if (dias < 30) return `hace ${dias} d`;
  return d.toLocaleDateString('es');
}

export default function HistorialTab() {
  const [items, setItems] = useState<ItemHistorial[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);
  const [descargandoId, setDescargandoId] = useState<string | null>(null);

  const cargar = useCallback(async () => {
    setError(null);
    try {
      const arr = await api.get<ItemHistorial[]>('/optimizar/historial');
      setItems(arr);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'No se pudo cargar el historial.');
    }
  }, []);

  useEffect(() => {
    void cargar();
  }, [cargar]);

  async function descargar(id: string) {
    setDescargandoId(id);
    try {
      await descargarYCompartirPDF(id);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo descargar.');
    } finally {
      setDescargandoId(null);
    }
  }

  async function reOptimizar(descripcion: string) {
    await AsyncStorage.setItem(DRAFT_KEY, descripcion);
    router.push('/(tabs)/optimizar');
  }

  return (
    <FlatList
      contentContainerStyle={styles.scroll}
      data={items ?? []}
      keyExtractor={(it) => it.curriculumOptimizadoId}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={async () => {
            setRefreshing(true);
            await cargar();
            setRefreshing(false);
          }}
          tintColor={colors.brand}
        />
      }
      ListHeaderComponent={
        <View style={{ gap: 6, marginBottom: spacing.lg }}>
          <Text style={styles.eyebrow}>Historial</Text>
          <Text style={styles.h1}>Tus optimizaciones</Text>
          <Text style={styles.sub}>
            Revisa el contexto de cada oferta y vuelve a optimizar o descargar.
          </Text>
        </View>
      }
      ListEmptyComponent={
        items === null ? (
          <Text style={styles.muted}>Cargando…</Text>
        ) : error ? (
          <Text style={[styles.muted, { color: '#B91C1C' }]}>{error}</Text>
        ) : (
          <Card>
            <CardContent style={{ alignItems: 'center', paddingVertical: spacing.xl }}>
              <Text style={styles.empty}>Aún no has generado optimizaciones.</Text>
              <Text style={styles.muted}>
                Pega una oferta en la pestaña Optimizar para empezar.
              </Text>
            </CardContent>
          </Card>
        )
      }
      renderItem={({ item }) => (
        <Card style={{ marginBottom: spacing.md }}>
          <CardHeader>
            <View style={styles.headerRow}>
              <View style={{ flex: 1 }}>
                <CardTitle>{item.ofertaTitulo}</CardTitle>
                <CardDescription>
                  {item.ofertaEmpresa ?? 'Empresa sin especificar'}
                </CardDescription>
              </View>
              <Text style={styles.muted}>{fechaRelativa(item.fechaGeneracion)}</Text>
            </View>
          </CardHeader>
          <CardContent>
            <Text style={styles.snippet}>"{item.ofertaDescripcionSnippet}"</Text>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreOld}>{Math.round(item.scoreOriginal)}</Text>
              <Text style={styles.arrow}>→</Text>
              <Text style={styles.scoreNew}>{Math.round(item.scoreOptimizado)}</Text>
              <Badge tono={item.mejoraPct > 0 ? 'gold' : 'neutral'}>
                +{item.mejoraPct.toFixed(1)}%
              </Badge>
            </View>
            <View style={styles.acciones}>
              <View style={{ flex: 1 }}>
                <Button
                  variant="outline"
                  size="sm"
                  onPress={() => void descargar(item.curriculumOptimizadoId)}
                  loading={descargandoId === item.curriculumOptimizadoId}
                >
                  <Ionicons name="download-outline" size={14} color={colors.ink} />
                  <Text style={{ color: colors.ink, fontWeight: '600', marginLeft: 6 }}>
                    Descargar
                  </Text>
                </Button>
              </View>
              <View style={{ flex: 1 }}>
                <Button
                  variant="ghost"
                  size="sm"
                  onPress={() => void reOptimizar(item.ofertaDescripcion)}
                >
                  <Ionicons name="sparkles-outline" size={14} color={colors.brandDeep} />
                  <Text style={{ color: colors.brandDeep, fontWeight: '600', marginLeft: 6 }}>
                    Re-optimizar
                  </Text>
                </Button>
              </View>
            </View>
          </CardContent>
        </Card>
      )}
    />
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, paddingBottom: spacing.xxl },
  eyebrow: {
    color: colors.brand,
    fontSize: 11,
    letterSpacing: 1.5,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  h1: { color: colors.ink, fontSize: 24, fontWeight: '600', letterSpacing: -0.5 },
  sub: { color: colors.inkSoft, fontSize: 14 },
  headerRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  muted: { color: colors.inkMuted, fontSize: 12 },
  empty: { color: colors.ink, fontSize: 16, fontWeight: '600' },
  snippet: {
    color: colors.inkSoft,
    fontSize: 12,
    fontStyle: 'italic',
    padding: 10,
    borderRadius: 10,
    backgroundColor: colors.surfaceSubtle,
  },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingTop: 6 },
  scoreOld: { color: colors.inkMuted, fontSize: 20, fontWeight: '600' },
  scoreNew: { color: colors.brandDeep, fontSize: 22, fontWeight: '700' },
  arrow: { color: colors.gold, fontSize: 16 },
  acciones: { flexDirection: 'row', gap: 8, marginTop: spacing.sm },
});
