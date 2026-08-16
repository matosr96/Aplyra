import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';
import { Badge } from '@/components/Badge';
import { Field } from '@/components/Input';
import { colors, spacing } from '@/theme/tokens';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface LimiteUso {
  usosMesActual: number;
  limiteMensual: number;
  puedeGenerar: boolean;
}

interface ItemHistorial {
  curriculumOptimizadoId: string;
}

const DRAFT_KEY = 'aplyra:draft-oferta';

export default function HomeTab() {
  const { usuario } = useAuth();
  const [limite, setLimite] = useState<LimiteUso | null>(null);
  const [historialCount, setHistorialCount] = useState<number | null>(null);
  const [borrador, setBorrador] = useState('');

  useEffect(() => {
    api.get<LimiteUso>('/usuarios/limite-uso').then(setLimite).catch(() => null);
    api
      .get<ItemHistorial[]>('/optimizar/historial')
      .then((arr) => setHistorialCount(arr.length))
      .catch(() => null);
  }, []);

  const palabras = borrador.trim() ? borrador.trim().split(/\s+/).length : 0;
  const palabrasColor =
    palabras >= 100 ? colors.emerald : palabras >= 50 ? colors.amber : colors.inkMuted;

  async function comenzar() {
    if (borrador.trim()) await AsyncStorage.setItem(DRAFT_KEY, borrador);
    router.push('/(tabs)/optimizar');
  }

  const primerNombre = usuario?.nombre.split(' ')[0] ?? '';

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      {/* Hero */}
      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>Inicio</Text>
        <Text style={styles.heroTitle}>Hola, {primerNombre}</Text>
        <Text style={styles.heroSub}>
          Tu perfil está listo. Pega una oferta y obtén un CV adaptado en segundos.
        </Text>

        <View style={styles.heroForm}>
          <Field
            placeholder="Pega aquí la descripción de la oferta..."
            multiline
            numberOfLines={5}
            value={borrador}
            onChangeText={setBorrador}
            style={styles.heroTextarea}
          />
          <View style={styles.heroFormFooter}>
            <Text style={[styles.heroPalabras, { color: palabrasColor }]}>
              {palabras} palabras
            </Text>
            <Button variant="gold" onPress={comenzar}>
              Optimizar ahora →
            </Button>
          </View>
        </View>
      </View>

      {/* Tarjetas */}
      <View style={styles.cards}>
        <Card>
          <CardHeader>
            <CardTitle>Uso del mes</CardTitle>
            <CardDescription>
              {limite ? `${limite.usosMesActual} de ${limite.limiteMensual}` : '—'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <View style={styles.row}>
              <Text style={styles.bigNumber}>{limite?.usosMesActual ?? '—'}</Text>
              {limite ? (
                <Badge tono={limite.puedeGenerar ? 'success' : 'warning'}>
                  {limite.puedeGenerar ? 'Disponible' : 'Límite alcanzado'}
                </Badge>
              ) : null}
            </View>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Historial</CardTitle>
            <CardDescription>
              {historialCount === null
                ? 'Cargando…'
                : historialCount === 0
                  ? 'Aún no has optimizado nada'
                  : `${historialCount} CVs generados`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="outline" onPress={() => router.push('/(tabs)/historial')}>
              Ver historial →
            </Button>
          </CardContent>
        </Card>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  hero: {
    backgroundColor: colors.brand,
    borderRadius: 18,
    padding: spacing.xl,
    gap: 6,
  },
  heroEyebrow: {
    color: '#D7E2EC',
    fontSize: 11,
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    fontWeight: '600',
  },
  heroTitle: {
    color: colors.white,
    fontSize: 28,
    fontWeight: '600',
    letterSpacing: -0.5,
    marginTop: 4,
  },
  heroSub: { color: '#E2EAF1', fontSize: 14, marginTop: 4 },
  heroForm: { marginTop: spacing.lg, gap: spacing.sm },
  heroTextarea: {
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderColor: 'rgba(255,255,255,0.2)',
    color: colors.white,
    minHeight: 110,
    textAlignVertical: 'top',
  },
  heroFormFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroPalabras: { fontSize: 12, fontWeight: '500' },
  cards: { gap: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  bigNumber: { fontSize: 30, fontWeight: '700', color: colors.ink },
});
