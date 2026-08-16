import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge } from './Badge';
import { ScoreCircle } from './ScoreCircle';
import { Button } from './Button';
import { colors, spacing } from '@/theme/tokens';
import type {
  AnalisisDetallado,
  BrechaSeniority,
  EsfuerzoAccion,
  ImpactoAccion,
  Recomendacion,
  ReutilizacionAnalisis,
  SeveridadBrecha,
} from '@/lib/types';

const ETIQUETA_RECOMENDACION: Record<Recomendacion, string> = {
  aplicar_ya: 'Aplicar ya',
  aplicar_con_ajustes: 'Aplicar con ajustes',
  mejorar_antes: 'Mejorar antes',
  no_recomendado: 'No recomendado',
};

const ETIQUETA_BRECHA_SENIORITY: Record<BrechaSeniority, string> = {
  sub_calificado: 'Por debajo del nivel pedido',
  alineado: 'Alineado',
  sobre_calificado: 'Sobre-calificado',
};

const TONO_RECOMENDACION: Record<Recomendacion, 'success' | 'warning' | 'danger' | 'info'> = {
  aplicar_ya: 'success',
  aplicar_con_ajustes: 'info',
  mejorar_antes: 'warning',
  no_recomendado: 'danger',
};

const TONO_SEVERIDAD: Record<SeveridadBrecha, 'danger' | 'warning' | 'neutral'> = {
  alta: 'danger',
  media: 'warning',
  baja: 'neutral',
};

const TONO_IMPACTO: Record<ImpactoAccion, 'success' | 'info' | 'neutral'> = {
  alto: 'success',
  medio: 'info',
  bajo: 'neutral',
};

const TONO_ESFUERZO: Record<EsfuerzoAccion, 'success' | 'info' | 'warning'> = {
  rapido: 'success',
  moderado: 'info',
  significativo: 'warning',
};

function tonoScore(score: number): 'danger' | 'warning' | 'success' {
  if (score < 40) return 'danger';
  if (score < 70) return 'warning';
  return 'success';
}

function SeccionTitulo({ children }: { children: React.ReactNode }) {
  return <Text style={styles.seccionTitulo}>{children}</Text>;
}

export function BannerReutilizado({ r }: { r: ReutilizacionAnalisis }) {
  const pct = Math.round(r.similitud * 100);
  return (
    <View style={[styles.banner, { borderColor: '#7896AE', backgroundColor: '#F2F5F8' }]}>
      <Text style={styles.bannerTitulo}>
        Análisis basado en una oferta similar que analizaste antes
      </Text>
      <Text style={styles.bannerTexto}>
        «{r.ofertaSimilarTitulo}» · {pct}% de similitud · hace {r.edadDias}{' '}
        {r.edadDias === 1 ? 'día' : 'días'} · reutilizado {r.conteoReusos}{' '}
        {r.conteoReusos === 1 ? 'vez' : 'veces'}
      </Text>
    </View>
  );
}

export function BannerAnalisisDegradado({
  onReintentar,
  reintentando,
}: {
  onReintentar: () => void;
  reintentando: boolean;
}) {
  return (
    <View style={[styles.banner, { borderColor: '#FCD34D', backgroundColor: '#FFFBEB' }]}>
      <Text style={[styles.bannerTitulo, { color: '#92400E' }]}>
        La IA no respondió esta vez
      </Text>
      <Text style={[styles.bannerTexto, { color: '#92400E' }]}>
        El score que ves abajo es una estimación básica por palabras clave, no el análisis
        estratégico. Volver a intentarlo suele resolverlo.
      </Text>
      <View style={{ marginTop: spacing.sm, alignSelf: 'flex-start' }}>
        <Button variant="outline" size="sm" onPress={onReintentar} disabled={reintentando}>
          {reintentando ? 'Reintentando…' : 'Reintentar análisis'}
        </Button>
      </View>
    </View>
  );
}

export function VeredictoHero({
  score,
  detallado,
}: {
  score: number;
  detallado: AnalisisDetallado | undefined;
}) {
  return (
    <View style={styles.heroRow}>
      <ScoreCircle valor={score} tamano={104} />
      <View style={{ flex: 1, gap: 6 }}>
        {detallado ? (
          <>
            <Badge tono={TONO_RECOMENDACION[detallado.veredicto.recomendacion]}>
              {ETIQUETA_RECOMENDACION[detallado.veredicto.recomendacion]} · Encaje{' '}
              {detallado.veredicto.nivelEncaje}
            </Badge>
            <Text style={styles.razonBreve}>{detallado.veredicto.razonBreve}</Text>
            <Text style={styles.resumen}>{detallado.resumenEjecutivo}</Text>
          </>
        ) : (
          <Badge tono={tonoScore(score)}>
            {score < 40 ? 'Match bajo' : score < 70 ? 'Match medio' : 'Match alto'}
          </Badge>
        )}
      </View>
    </View>
  );
}

function AlineacionSeniority({ data }: { data: AnalisisDetallado['alineacionSeniority'] }) {
  const tono =
    data.brecha === 'alineado' ? 'success' : data.brecha === 'sub_calificado' ? 'warning' : 'info';
  return (
    <View style={styles.gridSeniority}>
      <View>
        <Text style={styles.gridLabel}>Tu nivel</Text>
        <Text style={styles.gridValor}>{data.nivelDetectadoCV || '—'}</Text>
      </View>
      <View>
        <Text style={styles.gridLabel}>Lo que piden</Text>
        <Text style={styles.gridValor}>{data.nivelRequeridoOferta || '—'}</Text>
      </View>
      <View>
        <Text style={styles.gridLabel}>Brecha</Text>
        <Badge tono={tono}>{ETIQUETA_BRECHA_SENIORITY[data.brecha]}</Badge>
      </View>
    </View>
  );
}

function FortalezasYBrechas({ d }: { d: AnalisisDetallado }) {
  return (
    <View style={{ gap: spacing.md }}>
      <View>
        <SeccionTitulo>Fortalezas clave ({d.fortalezasClave.length})</SeccionTitulo>
        {d.fortalezasClave.length === 0 ? (
          <Text style={styles.empty}>
            No se identificaron fortalezas claras para esta oferta.
          </Text>
        ) : (
          d.fortalezasClave.map((f, i) => (
            <View key={`fo-${i}`} style={styles.tarjSuccess}>
              <Text style={styles.tarjTitulo}>{f.titulo}</Text>
              <Text style={styles.tarjEvidencia}>«{f.evidenciaCV}»</Text>
              <Text style={styles.tarjTexto}>{f.porQueImporta}</Text>
            </View>
          ))
        )}
      </View>
      <View>
        <SeccionTitulo>Brechas críticas ({d.brechasCriticas.length})</SeccionTitulo>
        {d.brechasCriticas.length === 0 ? (
          <Text style={styles.empty}>Sin brechas críticas detectadas.</Text>
        ) : (
          d.brechasCriticas.map((b, i) => (
            <View key={`br-${i}`} style={styles.tarjWarn}>
              <View style={styles.tarjHeader}>
                <Text style={styles.tarjTitulo}>{b.titulo}</Text>
                <Badge tono={TONO_SEVERIDAD[b.severidad]}>{b.severidad}</Badge>
              </View>
              <Text style={styles.tarjTexto}>
                <Text style={styles.tarjEnf}>Impacto:</Text> {b.impacto}
              </Text>
              <Text style={styles.tarjTexto}>
                <Text style={styles.tarjEnf}>Cómo mitigar:</Text> {b.comoMitigar}
              </Text>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

function PlanDeAccion({ items }: { items: AnalisisDetallado['planDeAccion'] }) {
  if (items.length === 0) return null;
  return (
    <View>
      <SeccionTitulo>Plan de acción priorizado</SeccionTitulo>
      <View style={{ gap: spacing.sm }}>
        {items.map((p) => (
          <View key={p.orden} style={styles.planRow}>
            <View style={styles.planBadge}>
              <Text style={styles.planBadgeText}>{p.orden}</Text>
            </View>
            <View style={{ flex: 1, gap: 6 }}>
              <Text style={styles.tarjTexto}>{p.accion}</Text>
              <View style={styles.chipsRow}>
                <Badge tono="neutral">{p.seccionCV}</Badge>
                <Badge tono={TONO_IMPACTO[p.impacto]}>impacto {p.impacto}</Badge>
                <Badge tono={TONO_ESFUERZO[p.esfuerzo]}>{p.esfuerzo}</Badge>
              </View>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function RiesgosYTransferibles({ d }: { d: AnalisisDetallado }) {
  if (d.riesgosATS.length === 0 && d.skillsTransferibles.length === 0) return null;
  return (
    <View style={{ gap: spacing.md }}>
      {d.riesgosATS.length > 0 && (
        <View>
          <SeccionTitulo>Riesgos ATS</SeccionTitulo>
          {d.riesgosATS.map((r, i) => (
            <View key={`r-${i}`} style={styles.tarjDanger}>
              <Badge tono="danger">{r.tipo.replace(/_/g, ' ')}</Badge>
              <Text style={[styles.tarjTexto, { marginTop: 6 }]}>{r.descripcion}</Text>
              <Text style={styles.tarjTexto}>
                <Text style={styles.tarjEnf}>Corrección:</Text> {r.correccion}
              </Text>
            </View>
          ))}
        </View>
      )}
      {d.skillsTransferibles.length > 0 && (
        <View>
          <SeccionTitulo>Skills transferibles a destacar</SeccionTitulo>
          {d.skillsTransferibles.map((s, i) => (
            <View key={`s-${i}`} style={styles.tarjNeutral}>
              <Text style={styles.tarjTitulo}>{s.skill}</Text>
              <Text style={styles.tarjTexto}>{s.aprovechamiento}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function PreguntasEntrevista({ preguntas }: { preguntas: string[] }) {
  const [abierto, setAbierto] = useState(false);
  if (preguntas.length === 0) return null;
  return (
    <View style={styles.cardLinea}>
      <Pressable onPress={() => setAbierto((v) => !v)} style={styles.collapsibleHeader}>
        <Text style={styles.collapsibleTitulo}>
          Preguntas probables de entrevista ({preguntas.length})
        </Text>
        <Text style={styles.collapsibleIcono}>{abierto ? '−' : '+'}</Text>
      </Pressable>
      {abierto ? (
        <View style={styles.collapsibleBody}>
          {preguntas.map((q, i) => (
            <Text key={`q-${i}`} style={styles.collapsibleItem}>· {q}</Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function GanchoNarrativo({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <View style={styles.tarjGold}>
      <Text style={styles.ganchoLabel}>Gancho sugerido</Text>
      <Text style={styles.ganchoTexto}>«{texto}»</Text>
      <Text style={styles.ganchoHelp}>
        Úsalo como apertura de tu carta de presentación o motivación.
      </Text>
    </View>
  );
}

export function KeywordsCompactas({
  encontradas,
  faltantes,
}: {
  encontradas: string[];
  faltantes: string[];
}) {
  const [abierto, setAbierto] = useState(false);
  return (
    <View style={styles.cardLinea}>
      <Pressable onPress={() => setAbierto((v) => !v)} style={styles.collapsibleHeader}>
        <Text style={styles.collapsibleTitulo}>
          Keywords detectadas ({encontradas.length} de {encontradas.length + faltantes.length})
        </Text>
        <Text style={styles.collapsibleIcono}>{abierto ? '−' : '+'}</Text>
      </Pressable>
      {abierto ? (
        <View style={[styles.collapsibleBody, { gap: spacing.md }]}>
          <View>
            <Text style={[styles.kwTituloEnc]}>✓ Encontradas</Text>
            <View style={styles.chipsRow}>
              {encontradas.length === 0 ? (
                <Text style={styles.empty}>—</Text>
              ) : (
                encontradas.map((k) => (
                  <Badge key={`e-${k}`} tono="success">
                    {k}
                  </Badge>
                ))
              )}
            </View>
          </View>
          <View>
            <Text style={[styles.kwTituloFalt]}>✗ Faltantes</Text>
            <View style={styles.chipsRow}>
              {faltantes.length === 0 ? (
                <Text style={styles.empty}>—</Text>
              ) : (
                faltantes.map((k) => (
                  <Badge key={`f-${k}`} tono="warning">
                    {k}
                  </Badge>
                ))
              )}
            </View>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export function AnalisisDetalladoBlock({ d }: { d: AnalisisDetallado }) {
  return (
    <View style={{ gap: spacing.md }}>
      <AlineacionSeniority data={d.alineacionSeniority} />
      <FortalezasYBrechas d={d} />
      <PlanDeAccion items={d.planDeAccion} />
      <RiesgosYTransferibles d={d} />
      <PreguntasEntrevista preguntas={d.preguntasEntrevistaProbables} />
      <GanchoNarrativo texto={d.ganchoNarrativo} />
    </View>
  );
}

const styles = StyleSheet.create({
  heroRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  razonBreve: { fontSize: 14, color: colors.ink, fontWeight: '500' },
  resumen: { fontSize: 13, color: colors.inkSoft, lineHeight: 19 },
  seccionTitulo: {
    color: colors.inkMuted,
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  banner: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  bannerTitulo: { fontWeight: '600', color: colors.ink, fontSize: 13 },
  bannerTexto: { color: colors.inkSoft, fontSize: 12, lineHeight: 17, marginTop: 4 },
  gridSeniority: {
    flexDirection: 'row',
    gap: spacing.md,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0F172A1A',
  },
  gridLabel: {
    color: colors.inkMuted,
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  gridValor: { color: colors.ink, fontSize: 13, fontWeight: '500', marginTop: 4 },
  tarjSuccess: {
    backgroundColor: '#ECFDF5',
    borderColor: '#A7F3D0',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 6,
    gap: 4,
  },
  tarjWarn: {
    backgroundColor: '#FFFBEB',
    borderColor: '#FCD34D',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 6,
    gap: 4,
  },
  tarjDanger: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FCA5A5',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 6,
  },
  tarjNeutral: {
    backgroundColor: colors.surfaceSubtle,
    borderColor: '#0F172A0D',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 6,
    gap: 4,
  },
  tarjHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  tarjTitulo: { fontWeight: '600', color: colors.ink, fontSize: 13 },
  tarjEvidencia: { color: colors.inkSoft, fontStyle: 'italic', fontSize: 12 },
  tarjTexto: { color: colors.inkSoft, fontSize: 12, lineHeight: 17 },
  tarjEnf: { color: colors.ink, fontWeight: '600' },
  empty: { color: colors.inkMuted, fontSize: 12, fontStyle: 'italic' },
  planRow: {
    flexDirection: 'row',
    gap: 10,
    padding: 12,
    borderWidth: 1,
    borderColor: '#0F172A0D',
    borderRadius: 12,
  },
  planBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#E2EAF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  planBadgeText: { fontSize: 11, fontWeight: '700', color: colors.brandDeep },
  chipsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  cardLinea: {
    borderWidth: 1,
    borderColor: '#0F172A1A',
    borderRadius: 12,
    overflow: 'hidden',
  },
  collapsibleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  collapsibleTitulo: { fontWeight: '600', color: colors.ink, fontSize: 13 },
  collapsibleIcono: { color: colors.inkMuted, fontSize: 18, fontWeight: '600' },
  collapsibleBody: {
    paddingHorizontal: 14,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: '#0F172A0D',
    paddingTop: 10,
    gap: 6,
  },
  collapsibleItem: { color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
  tarjGold: {
    backgroundColor: '#FFF7E6',
    borderColor: '#E0C57A',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
  },
  ganchoLabel: {
    color: '#A88A45',
    fontSize: 10,
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  ganchoTexto: { color: colors.ink, fontStyle: 'italic', fontSize: 13, marginTop: 4 },
  ganchoHelp: { color: colors.inkMuted, fontSize: 11, marginTop: 6 },
  kwTituloEnc: {
    color: '#047857',
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  kwTituloFalt: {
    color: '#B45309',
    fontSize: 11,
    letterSpacing: 1,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 6,
  },
});
