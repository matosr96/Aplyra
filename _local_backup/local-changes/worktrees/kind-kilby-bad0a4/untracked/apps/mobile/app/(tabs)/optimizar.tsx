import { useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, View } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { api, ApiError } from '@/lib/api-client';
import { descargarYCompartirPDF } from '@/lib/pdf';
import type {
  AnalisisDetallado,
  IdPlantilla,
  ResumenCambios,
  ReutilizacionAnalisis,
} from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/Card';
import { Button } from '@/components/Button';
import { Field } from '@/components/Input';
import { Badge } from '@/components/Badge';
import {
  AnalisisDetalladoBlock,
  BannerAnalisisDegradado,
  BannerReutilizado,
  KeywordsCompactas,
  VeredictoHero,
} from '@/components/AnalisisDetalladoView';
import { PlantillaPicker } from '@/components/PlantillaPicker';
import { PdfPreview } from '@/components/PdfPreview';
import { colors, spacing } from '@/theme/tokens';

const DRAFT_KEY = 'aplyra:draft-oferta';

interface OfertaResp {
  ofertaId: string;
  titulo: string;
  empresa: string | null;
  keywordsExtraidas: string[];
}

interface AnalisisResp {
  score: number;
  keywordsEncontradas: string[];
  keywordsFaltantes: string[];
  sugerenciasPorSeccion?: Record<string, string[]>;
  analisisDetallado?: AnalisisDetallado;
  reutilizado?: ReutilizacionAnalisis;
}

interface GenerarResp {
  curriculumOptimizadoId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  plantilla: string;
  fechaGeneracion: string;
  esRegeneracion?: boolean;
  resumenCambios?: ResumenCambios;
  analisisDetallado?: AnalisisDetallado;
}

export default function OptimizarTab() {
  const [titulo, setTitulo] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [oferta, setOferta] = useState<OfertaResp | null>(null);
  const [analisis, setAnalisis] = useState<AnalisisResp | null>(null);
  const [resultado, setResultado] = useState<GenerarResp | null>(null);
  const [plantilla, setPlantilla] = useState<IdPlantilla>('clasica');
  const [cargando, setCargando] = useState<'analizar' | 'generar' | null>(null);

  useEffect(() => {
    AsyncStorage.getItem(DRAFT_KEY)
      .then((d) => {
        if (d) {
          setDescripcion(d);
          return AsyncStorage.removeItem(DRAFT_KEY);
        }
        return null;
      })
      .catch(() => null);
  }, []);

  const palabras = useMemo(
    () => (descripcion.trim() ? descripcion.trim().split(/\s+/).length : 0),
    [descripcion],
  );
  const puedeAnalizar = palabras >= 100 && titulo.trim().length > 0;

  const analizar = useCallback(async () => {
    if (!puedeAnalizar) return;
    setCargando('analizar');
    setAnalisis(null);
    setResultado(null);
    try {
      const o = await api.post<OfertaResp>('/ofertas', {
        titulo: titulo.trim(),
        empresa: empresa.trim() || null,
        descripcion,
      });
      setOferta(o);
      const a = await api.post<AnalisisResp>('/optimizar/analizar', { ofertaId: o.ofertaId });
      setAnalisis(a);
    } catch (err) {
      Alert.alert('Error', err instanceof ApiError ? err.message : 'No se pudo analizar.');
    } finally {
      setCargando(null);
    }
  }, [descripcion, empresa, puedeAnalizar, titulo]);

  const reintentarAnalisis = useCallback(async () => {
    if (!oferta) return;
    setCargando('analizar');
    try {
      const a = await api.post<AnalisisResp>('/optimizar/analizar', { ofertaId: oferta.ofertaId });
      setAnalisis(a);
    } catch (err) {
      Alert.alert('Error', err instanceof ApiError ? err.message : 'No se pudo reanalizar.');
    } finally {
      setCargando(null);
    }
  }, [oferta]);

  const generar = useCallback(async () => {
    if (!oferta) return;
    setCargando('generar');
    try {
      const r = await api.post<GenerarResp>('/optimizar/generar', {
        ofertaId: oferta.ofertaId,
        plantilla,
      });
      setResultado(r);
    } catch (err) {
      Alert.alert('Error', err instanceof ApiError ? err.message : 'No se pudo generar el CV.');
    } finally {
      setCargando(null);
    }
  }, [oferta, plantilla]);

  const descargar = useCallback(async () => {
    if (!resultado) return;
    try {
      await descargarYCompartirPDF(resultado.curriculumOptimizadoId);
    } catch (err) {
      Alert.alert('Error', err instanceof Error ? err.message : 'No se pudo descargar.');
    }
  }, [resultado]);

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View>
        <Text style={styles.eyebrow}>Optimizar</Text>
        <Text style={styles.h1}>Adapta tu CV a una oferta</Text>
        <Text style={styles.sub}>
          Pega la descripción y la IA analizará tu encaje antes de gastar un crédito.
        </Text>
      </View>

      {/* Paso 1 — La oferta */}
      <Card>
        <CardHeader>
          <CardTitle>1 · La oferta</CardTitle>
        </CardHeader>
        <CardContent>
          <Field label="Título" value={titulo} onChangeText={setTitulo} />
          <Field label="Empresa (opcional)" value={empresa} onChangeText={setEmpresa} />
          <Field
            label="Descripción"
            multiline
            numberOfLines={8}
            helper={`Mínimo 100 palabras · ${palabras} actuales`}
            value={descripcion}
            onChangeText={setDescripcion}
            style={styles.textarea}
          />
          <Button onPress={analizar} disabled={!puedeAnalizar} loading={cargando === 'analizar'}>
            Analizar match
          </Button>
        </CardContent>
      </Card>

      {/* Paso 2 — Análisis previo */}
      {analisis ? (
        <Card>
          <CardHeader>
            <CardTitle>2 · Análisis previo</CardTitle>
            <CardDescription>Asesoría detallada antes de gastar un crédito.</CardDescription>
          </CardHeader>
          <CardContent>
            {analisis.reutilizado ? <BannerReutilizado r={analisis.reutilizado} /> : null}
            {!analisis.analisisDetallado && !analisis.reutilizado ? (
              <BannerAnalisisDegradado
                onReintentar={() => void reintentarAnalisis()}
                reintentando={cargando === 'analizar'}
              />
            ) : null}

            <VeredictoHero score={analisis.score} detallado={analisis.analisisDetallado} />

            {analisis.analisisDetallado ? (
              <AnalisisDetalladoBlock d={analisis.analisisDetallado} />
            ) : null}

            <KeywordsCompactas
              encontradas={analisis.keywordsEncontradas}
              faltantes={analisis.keywordsFaltantes}
            />

            <View style={{ gap: 8, marginTop: spacing.sm }}>
              <Text style={styles.sectionLabel}>Plantilla del PDF</Text>
              <PlantillaPicker value={plantilla} onChange={setPlantilla} />
            </View>

            <Button variant="gold" onPress={generar} loading={cargando === 'generar'}>
              Generar versión optimizada (1 crédito)
            </Button>
          </CardContent>
        </Card>
      ) : null}

      {/* Paso 3 — Resultado */}
      {resultado ? (
        <View style={{ gap: spacing.md }}>
          <View style={styles.resultHeader}>
            <View>
              <Text style={styles.eyebrow}>Resultado</Text>
              <Text style={styles.resultTitulo}>CV Optimizado listo</Text>
            </View>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreOld}>{Math.round(resultado.scoreOriginal)}</Text>
              <Text style={styles.arrow}>→</Text>
              <Text style={styles.scoreNew}>{Math.round(resultado.scoreOptimizado)}</Text>
              <Badge tono="success">+{resultado.mejoraPct.toFixed(1)}%</Badge>
            </View>
          </View>

          <Card>
            <CardHeader>
              <CardTitle>
                <Text style={styles.titIcon}>
                  <Ionicons name="document-text-outline" size={14} color={colors.brand} />
                  {'  '}Vista previa del CV
                </Text>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <PdfPreview
                curriculumOptimizadoId={resultado.curriculumOptimizadoId}
                altura={520}
              />
            </CardContent>
          </Card>

          {resultado.resumenCambios ? (
            <Card>
              <CardHeader>
                <CardTitle>
                  <Text style={styles.titIcon}>
                    <Ionicons name="sparkles-outline" size={14} color={colors.gold} />
                    {'  '}Cambios aplicados
                  </Text>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ResumenCambiosView r={resultado.resumenCambios} />
              </CardContent>
            </Card>
          ) : null}

          <View style={{ gap: spacing.sm }}>
            <Button variant="gold" onPress={descargar}>
              <Ionicons name="download-outline" size={16} color={colors.ink} />
              <Text style={{ color: colors.ink, fontWeight: '600', marginLeft: 6 }}>
                Descargar PDF
              </Text>
            </Button>
            <Button
              variant="outline"
              onPress={generar}
              loading={cargando === 'generar'}
              disabled={cargando !== null}
            >
              <Ionicons name="refresh-outline" size={16} color={colors.ink} />
              <Text style={{ color: colors.ink, fontWeight: '600', marginLeft: 6 }}>
                Re-generar versión
              </Text>
              {resultado.esRegeneracion !== false ? (
                <View style={styles.zeroPill}>
                  <Text style={styles.zeroPillText}>0 créditos</Text>
                </View>
              ) : null}
            </Button>
          </View>

          {resultado.analisisDetallado ? (
            <Card>
              <CardHeader>
                <CardTitle>Análisis del CV optimizado</CardTitle>
              </CardHeader>
              <CardContent>
                <AnalisisDetalladoBlock d={resultado.analisisDetallado} />
              </CardContent>
            </Card>
          ) : null}
        </View>
      ) : null}
    </ScrollView>
  );
}

function ResumenCambiosView({ r }: { r: ResumenCambios }) {
  const items: { icon: string; color: string; text: React.ReactNode }[] = [];
  if (r.logrosReformulados > 0) {
    items.push({
      icon: 'checkmark-circle-outline',
      color: colors.emerald,
      text: (
        <Text style={styles.cambioTexto}>
          <Text style={styles.cambioBold}>{r.logrosReformulados}</Text> de{' '}
          <Text style={styles.cambioBold}>{r.totalLogros}</Text> logros reformulados
        </Text>
      ),
    });
  }
  if (r.keywordsInsertadas.length > 0) {
    items.push({
      icon: 'key-outline',
      color: colors.brand,
      text: (
        <View style={{ gap: 6 }}>
          <Text style={styles.cambioTexto}>
            <Text style={styles.cambioBold}>{r.keywordsInsertadas.length}</Text> keywords añadidas
          </Text>
          <View style={styles.chipsWrap}>
            {r.keywordsInsertadas.map((kw) => (
              <Badge key={kw} tono="info">
                {kw}
              </Badge>
            ))}
          </View>
        </View>
      ),
    });
  }
  if (r.habilidadesReordenadas) {
    items.push({
      icon: 'checkmark-circle-outline',
      color: colors.emerald,
      text: <Text style={styles.cambioTexto}>Skills reordenadas por relevancia</Text>,
    });
  }
  if (r.habilidadesEliminadas > 0) {
    items.push({
      icon: 'checkmark-circle-outline',
      color: colors.amber,
      text: (
        <Text style={styles.cambioTexto}>
          <Text style={styles.cambioBold}>{r.habilidadesEliminadas}</Text> skills eliminadas por
          irrelevancia
        </Text>
      ),
    });
  }
  if (items.length === 0) {
    return (
      <Text style={{ color: colors.inkMuted, fontSize: 13 }}>
        No se detectaron cambios estructurales significativos.
      </Text>
    );
  }
  return (
    <View style={{ gap: 10 }}>
      {items.map((it, i) => (
        <View key={i} style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
          <Ionicons name={it.icon as never} size={16} color={it.color} />
          <View style={{ flex: 1 }}>{it.text}</View>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { padding: spacing.lg, gap: spacing.lg, paddingBottom: spacing.xxl },
  eyebrow: {
    color: colors.brand,
    fontSize: 11,
    letterSpacing: 1.5,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  h1: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '600',
    marginTop: 4,
    letterSpacing: -0.5,
  },
  sub: { color: colors.inkSoft, fontSize: 14, marginTop: 4 },
  textarea: { minHeight: 140, textAlignVertical: 'top' },
  sectionLabel: {
    color: colors.inkMuted,
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  resultHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  resultTitulo: { fontSize: 18, fontWeight: '600', color: colors.ink, marginTop: 4 },
  scoreRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  scoreOld: { fontSize: 18, fontWeight: '600', color: colors.inkMuted },
  scoreNew: { fontSize: 22, fontWeight: '700', color: colors.emerald },
  arrow: { color: colors.inkMuted, fontSize: 16 },
  titIcon: { fontSize: 14, color: colors.ink, fontWeight: '600' },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cambioTexto: { color: colors.ink, fontSize: 13, lineHeight: 18 },
  cambioBold: { fontWeight: '700' },
  zeroPill: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 999,
    marginLeft: 6,
  },
  zeroPillText: { color: '#047857', fontSize: 10, fontWeight: '700' },
});
