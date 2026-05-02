'use client';

import { useEffect, useMemo, useState, useCallback } from 'react';
import { api } from '@/lib/api-client';
import { descargarPDFOptimizado } from '@/lib/download';
import { useApiError } from '@/hooks/useApiError';
import { RefreshCw, Download, CheckCircle2, Sparkles, FileText, Key } from 'lucide-react';
import {
  PLANTILLAS,
  type AnalisisDetallado,
  type IdPlantilla,
  type ReutilizacionAnalisis,
  type SeveridadBrecha,
  type ImpactoAccion,
  type EsfuerzoAccion,
  type BrechaSeniority,
  type Recomendacion,
} from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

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
  sugerenciasPorSeccion: Record<string, string[]>;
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
  resumenCambios?: {
    logrosReformulados: number;
    totalLogros: number;
    keywordsInsertadas: string[];
    habilidadesReordenadas: boolean;
    habilidadesEliminadas: number;
    seccionesEditadas: string[];
  };
  analisisDetallado?: AnalisisDetallado;
}

function tonoScore(score: number): 'danger' | 'warning' | 'success' {
  if (score < 40) return 'danger';
  if (score < 70) return 'warning';
  return 'success';
}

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

function ScoreCircular({ valor }: { valor: number }) {
  const radio = 56;
  const circ = 2 * Math.PI * radio;
  const offset = circ - (valor / 100) * circ;
  const tono = tonoScore(valor);
  const color = tono === 'success' ? '#059669' : tono === 'warning' ? '#d97706' : '#dc2626';
  return (
    <div className="relative grid h-32 w-32 place-items-center">
      <svg className="h-32 w-32 -rotate-90">
        <circle cx="64" cy="64" r={radio} stroke="#E8EDF2" strokeWidth="10" fill="none" />
        <circle
          cx="64"
          cy="64"
          r={radio}
          stroke={color}
          strokeWidth="10"
          fill="none"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.6s ease-out' }}
        />
      </svg>
      <div className="absolute text-center">
        <div className="font-display text-3xl font-semibold text-ink">{Math.round(valor)}</div>
        <div className="text-[10px] uppercase tracking-wider text-ink-muted">Score</div>
      </div>
    </div>
  );
}

function SeccionTitulo({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-ink-muted">
      {children}
    </h3>
  );
}

function BannerAnalisisDegradado({
  onReintentar,
  reintentando,
}: {
  onReintentar: () => void;
  reintentando: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
      <div>
        <p className="font-medium text-amber-900">La IA no respondió esta vez</p>
        <p className="mt-0.5 text-amber-800/80">
          El score que ves abajo es una estimación básica por palabras clave, no el análisis
          estratégico. Volver a intentarlo suele resolverlo.
        </p>
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={onReintentar}
        disabled={reintentando}
        className="shrink-0"
      >
        {reintentando ? 'Reintentando…' : 'Reintentar análisis'}
      </Button>
    </div>
  );
}

function BannerReutilizado({ r }: { r: ReutilizacionAnalisis }) {
  const pct = Math.round(r.similitud * 100);
  return (
    <div className="rounded-xl border border-brand/30 bg-brand/5 px-4 py-3 text-sm">
      <p className="font-medium text-brand-deep">
        Análisis basado en una oferta similar que analizaste antes
      </p>
      <p className="mt-0.5 text-ink-soft">
        &laquo;{r.ofertaSimilarTitulo}&raquo; · {pct}% de similitud · hace {r.edadDias}{' '}
        {r.edadDias === 1 ? 'día' : 'días'} · reutilizado {r.conteoReusos}{' '}
        {r.conteoReusos === 1 ? 'vez' : 'veces'}
      </p>
    </div>
  );
}

function VeredictoHero({
  score,
  detallado,
}: {
  score: number;
  detallado: AnalisisDetallado | undefined;
}) {
  return (
    <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
      <ScoreCircular valor={score} />
      <div className="flex-1 space-y-2">
        {detallado ? (
          <>
            <Badge tono={TONO_RECOMENDACION[detallado.veredicto.recomendacion]}>
              {ETIQUETA_RECOMENDACION[detallado.veredicto.recomendacion]} · Encaje{' '}
              {detallado.veredicto.nivelEncaje}
            </Badge>
            <p className="text-base font-medium text-ink">{detallado.veredicto.razonBreve}</p>
            <p className="text-sm text-ink-soft">{detallado.resumenEjecutivo}</p>
          </>
        ) : (
          <Badge tono={tonoScore(score)}>
            {score < 40 ? 'Match bajo' : score < 70 ? 'Match medio' : 'Match alto'}
          </Badge>
        )}
      </div>
    </div>
  );
}

function AlineacionSeniority({ data }: { data: AnalisisDetallado['alineacionSeniority'] }) {
  const tono =
    data.brecha === 'alineado' ? 'success' : data.brecha === 'sub_calificado' ? 'warning' : 'info';
  return (
    <div className="grid gap-3 rounded-xl border border-ink/10 p-4 sm:grid-cols-3">
      <div>
        <p className="text-[10px] uppercase tracking-wider text-ink-muted">Tu nivel</p>
        <p className="mt-1 text-sm font-medium text-ink">{data.nivelDetectadoCV || '—'}</p>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-ink-muted">Lo que piden</p>
        <p className="mt-1 text-sm font-medium text-ink">{data.nivelRequeridoOferta || '—'}</p>
      </div>
      <div>
        <p className="text-[10px] uppercase tracking-wider text-ink-muted">Brecha</p>
        <div className="mt-1">
          <Badge tono={tono}>{ETIQUETA_BRECHA_SENIORITY[data.brecha]}</Badge>
        </div>
      </div>
    </div>
  );
}

function FortalezasYBrechas({ d }: { d: AnalisisDetallado }) {
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <div>
        <SeccionTitulo>Fortalezas clave ({d.fortalezasClave.length})</SeccionTitulo>
        <div className="space-y-2">
          {d.fortalezasClave.map((f, i) => (
            <div
              key={i}
              className="rounded-lg border border-emerald-200 bg-emerald-50/50 p-3 text-sm"
            >
              <p className="font-medium text-emerald-900">{f.titulo}</p>
              <p className="mt-1 text-ink-soft italic">&laquo;{f.evidenciaCV}&raquo;</p>
              <p className="mt-1 text-ink-soft">{f.porQueImporta}</p>
            </div>
          ))}
          {d.fortalezasClave.length === 0 && (
            <p className="text-sm text-ink-muted italic">
              No se identificaron fortalezas claras para esta oferta.
            </p>
          )}
        </div>
      </div>
      <div>
        <SeccionTitulo>Brechas críticas ({d.brechasCriticas.length})</SeccionTitulo>
        <div className="space-y-2">
          {d.brechasCriticas.map((b, i) => (
            <div key={i} className="rounded-lg border border-amber-200 bg-amber-50/40 p-3 text-sm">
              <div className="flex items-center justify-between">
                <p className="font-medium text-amber-900">{b.titulo}</p>
                <Badge tono={TONO_SEVERIDAD[b.severidad]}>{b.severidad}</Badge>
              </div>
              <p className="mt-1 text-ink-soft">
                <span className="font-medium text-ink">Impacto:</span> {b.impacto}
              </p>
              <p className="mt-1 text-ink-soft">
                <span className="font-medium text-ink">Cómo mitigar:</span> {b.comoMitigar}
              </p>
            </div>
          ))}
          {d.brechasCriticas.length === 0 && (
            <p className="text-sm text-ink-muted italic">Sin brechas críticas detectadas.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function PlanDeAccion({ items }: { items: AnalisisDetallado['planDeAccion'] }) {
  if (items.length === 0) return null;
  return (
    <div>
      <SeccionTitulo>Plan de acción priorizado</SeccionTitulo>
      <ol className="space-y-2">
        {items.map((p) => (
          <li key={p.orden} className="flex gap-3 rounded-lg border border-ink/10 p-3 text-sm">
            <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-brand/10 text-xs font-bold text-brand-deep">
              {p.orden}
            </span>
            <div className="flex-1">
              <p className="text-ink">{p.accion}</p>
              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                <Badge tono="neutral">{p.seccionCV}</Badge>
                <Badge tono={TONO_IMPACTO[p.impacto]}>impacto {p.impacto}</Badge>
                <Badge tono={TONO_ESFUERZO[p.esfuerzo]}>{p.esfuerzo}</Badge>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}

function RiesgosYTransferibles({ d }: { d: AnalisisDetallado }) {
  if (d.riesgosATS.length === 0 && d.skillsTransferibles.length === 0) return null;
  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {d.riesgosATS.length > 0 && (
        <div>
          <SeccionTitulo>Riesgos ATS</SeccionTitulo>
          <ul className="space-y-2">
            {d.riesgosATS.map((r, i) => (
              <li key={i} className="rounded-lg border border-rose-200 bg-rose-50/40 p-3 text-sm">
                <Badge tono="danger">{r.tipo.replace('_', ' ')}</Badge>
                <p className="mt-1.5 text-ink">{r.descripcion}</p>
                <p className="mt-1 text-ink-soft">
                  <span className="font-medium text-ink">Corrección:</span> {r.correccion}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {d.skillsTransferibles.length > 0 && (
        <div>
          <SeccionTitulo>Skills transferibles a destacar</SeccionTitulo>
          <ul className="space-y-2">
            {d.skillsTransferibles.map((s, i) => (
              <li key={i} className="rounded-lg border border-ink/10 bg-surface p-3 text-sm">
                <p className="font-medium text-ink">{s.skill}</p>
                <p className="mt-1 text-ink-soft">{s.aprovechamiento}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function PreguntasEntrevista({ preguntas }: { preguntas: string[] }) {
  const [abierto, setAbierto] = useState(false);
  if (preguntas.length === 0) return null;
  return (
    <div className="rounded-xl border border-ink/10">
      <button
        type="button"
        onClick={() => setAbierto((v) => !v)}
        className="flex w-full items-center justify-between p-4 text-left"
      >
        <span className="text-sm font-semibold text-ink">
          Preguntas probables de entrevista ({preguntas.length})
        </span>
        <span className="text-ink-muted">{abierto ? '−' : '+'}</span>
      </button>
      {abierto && (
        <ul className="space-y-2 border-t border-ink/10 p-4 text-sm">
          {preguntas.map((q, i) => (
            <li key={i} className="text-ink-soft">
              · {q}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function GanchoNarrativo({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <div className="rounded-xl border border-gold/30 bg-gold/10 p-4">
      <p className="text-[10px] uppercase tracking-wider text-gold-deep">Gancho sugerido</p>
      <p className="mt-1 text-sm italic text-ink">&laquo;{texto}&raquo;</p>
      <p className="mt-2 text-xs text-ink-muted">
        Úsalo como apertura de tu carta de presentación o motivación.
      </p>
    </div>
  );
}

function KeywordsCompactas({
  encontradas,
  faltantes,
}: {
  encontradas: string[];
  faltantes: string[];
}) {
  return (
    <details className="rounded-xl border border-ink/10 p-4">
      <summary className="cursor-pointer text-sm font-semibold text-ink">
        Keywords detectadas ({encontradas.length} de {encontradas.length + faltantes.length})
      </summary>
      <div className="mt-3 grid gap-4 md:grid-cols-2">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
            ✓ Encontradas
          </p>
          <div className="flex flex-wrap gap-1.5">
            {encontradas.map((k) => (
              <Badge key={k} tono="success">
                {k}
              </Badge>
            ))}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-700">
            ✗ Faltantes
          </p>
          <div className="flex flex-wrap gap-1.5">
            {faltantes.map((k) => (
              <Badge key={k} tono="warning">
                {k}
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </details>
  );
}

function AnalisisDetalladoBlock({ d }: { d: AnalisisDetallado }) {
  return (
    <div className="space-y-5">
      <AlineacionSeniority data={d.alineacionSeniority} />
      <FortalezasYBrechas d={d} />
      <PlanDeAccion items={d.planDeAccion} />
      <RiesgosYTransferibles d={d} />
      <PreguntasEntrevista preguntas={d.preguntasEntrevistaProbables} />
      <GanchoNarrativo texto={d.ganchoNarrativo} />
    </div>
  );
}

export default function OptimizarPage() {
  const [tituloOferta, setTituloOferta] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [oferta, setOferta] = useState<OfertaResp | null>(null);
  const [analisis, setAnalisis] = useState<AnalisisResp | null>(null);
  const [resultado, setResultado] = useState<GenerarResp | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [plantilla, setPlantilla] = useState<IdPlantilla>('clasica');
  const [loading, setLoading] = useState<string | null>(null);
  const { error, manejar: manejarError, limpiar } = useApiError();

  const palabras = useMemo(
    () => descripcion.trim().split(/\s+/).filter(Boolean).length,
    [descripcion],
  );

  useEffect(() => {
    const draft = sessionStorage.getItem('aplyra_draft_oferta');
    if (draft) {
      setDescripcion(draft);
      sessionStorage.removeItem('aplyra_draft_oferta');
    }
  }, []);

  async function crearOfertaYAnalizar(): Promise<void> {
    limpiar();
    setLoading('analizar');
    try {
      const o = await api.post<OfertaResp>('/ofertas', {
        titulo: tituloOferta,
        empresa: empresa || null,
        descripcion,
      });
      setOferta(o);
      const a = await api.post<AnalisisResp>('/optimizar/analizar', { ofertaId: o.ofertaId });
      setAnalisis(a);
      setResultado(null);
    } catch (err) {
      manejarError(err);
    } finally {
      setLoading(null);
    }
  }

  async function reintentarAnalisis(): Promise<void> {
    if (!oferta) return;
    limpiar();
    setLoading('analizar');
    try {
      const a = await api.post<AnalisisResp>('/optimizar/analizar', { ofertaId: oferta.ofertaId });
      setAnalisis(a);
      setResultado(null);
    } catch (err) {
      manejarError(err);
    } finally {
      setLoading(null);
    }
  }

  async function generar(): Promise<void> {
    if (!oferta) return;
    limpiar();
    setLoading('generar');
    try {
      const r = await api.post<GenerarResp>('/optimizar/generar', {
        ofertaId: oferta.ofertaId,
        plantilla,
      });
      setResultado(r);
      void cargarPreview(r.curriculumOptimizadoId);
    } catch (err) {
      manejarError(err);
    } finally {
      setLoading(null);
    }
  }

  // Cargar preview PDF en blob URL cuando cambia el resultado
  const cargarPreview = useCallback(async (id: string) => {
    try {
      const blob = await api.getBlob(`/optimizar/${id}/pdf`);
      const url = URL.createObjectURL(blob);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    } catch {
      // Preview no crítico; no mostrar error al usuario
    }
  }, []);

  async function descargar(): Promise<void> {
    if (!resultado) return;
    try {
      await descargarPDFOptimizado(resultado.curriculumOptimizadoId);
    } catch (err) {
      manejarError(err);
    }
  }

  async function regenerar(): Promise<void> {
    if (!oferta) return;
    limpiar();
    setLoading('generar');
    try {
      const r = await api.post<GenerarResp>('/optimizar/generar', {
        ofertaId: oferta.ofertaId,
        plantilla,
      });
      setResultado(r);
      void cargarPreview(r.curriculumOptimizadoId);
    } catch (err) {
      manejarError(err);
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium uppercase tracking-wider text-brand">Optimizar</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Adapta tu CV a una oferta
        </h1>
        <p className="mt-2 text-ink-soft">
          Pega la descripción y la IA analizará tu encaje antes de generar nada.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand-deep">
              1
            </span>
            La oferta
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="tof">Título</Label>
              <Input
                id="tof"
                value={tituloOferta}
                onChange={(e) => setTituloOferta(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="emp">Empresa (opcional)</Label>
              <Input id="emp" value={empresa} onChange={(e) => setEmpresa(e.target.value)} />
            </div>
          </div>
          <div>
            <Label htmlFor="desc">Descripción</Label>
            <Textarea
              id="desc"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={10}
              placeholder="Pega aquí la descripción completa del puesto. Mínimo 100 palabras."
            />
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-ink-muted">Mínimo 100 palabras</span>
              <span
                className={
                  palabras >= 100
                    ? 'text-emerald-700 font-medium'
                    : palabras >= 50
                      ? 'text-amber-600 font-medium'
                      : 'text-ink-muted'
                }
              >
                {palabras} palabras
              </span>
            </div>
          </div>
          <Button
            onClick={() => void crearOfertaYAnalizar()}
            disabled={palabras < 100 || !tituloOferta || loading !== null}
          >
            {loading === 'analizar' ? 'Analizando…' : 'Analizar match'}
          </Button>
        </CardContent>
      </Card>

      {analisis && (
        <Card className="animate-fade-up">
          <CardHeader>
            <CardTitle>
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand-deep">
                2
              </span>
              Análisis previo
            </CardTitle>
            <CardDescription>Asesoría detallada antes de gastar un crédito.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {analisis.reutilizado && <BannerReutilizado r={analisis.reutilizado} />}
            {!analisis.analisisDetallado && !analisis.reutilizado && (
              <BannerAnalisisDegradado
                onReintentar={() => void reintentarAnalisis()}
                reintentando={loading === 'analizar'}
              />
            )}
            <VeredictoHero score={analisis.score} detallado={analisis.analisisDetallado} />
            {analisis.analisisDetallado && (
              <AnalisisDetalladoBlock d={analisis.analisisDetallado} />
            )}
            <KeywordsCompactas
              encontradas={analisis.keywordsEncontradas}
              faltantes={analisis.keywordsFaltantes}
            />

            <div>
              <SeccionTitulo>Plantilla del PDF</SeccionTitulo>
              <div className="grid gap-3 md:grid-cols-3">
                {PLANTILLAS.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPlantilla(p.id)}
                    className={cn(
                      'rounded-xl border p-4 text-left transition-all',
                      plantilla === p.id
                        ? 'border-brand bg-brand/5 shadow-sm'
                        : 'border-ink/10 hover:border-brand/40',
                    )}
                  >
                    <div className="mb-2 flex items-center justify-between">
                      <p className="font-display text-base font-semibold text-ink">{p.nombre}</p>
                      {plantilla === p.id && <Badge tono="info">Elegida</Badge>}
                    </div>
                    <p className="text-xs leading-relaxed text-ink-muted">{p.descripcion}</p>
                  </button>
                ))}
              </div>
            </div>

            <Button onClick={() => void generar()} disabled={loading !== null} variant="gold">
              {loading === 'generar' ? 'Generando…' : 'Generar versión optimizada (1 crédito)'}
            </Button>
          </CardContent>
        </Card>
      )}

      {resultado && (
        <div className="animate-fade-up space-y-6">
          {/* Header de resultado */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium uppercase tracking-wider text-brand">Resultado</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-ink">
                CV Optimizado listo
              </h2>
            </div>
            <div className="flex items-center gap-3">
              {/* Scores */}
              <div className="flex items-center gap-2 rounded-xl border border-ink/10 bg-white px-4 py-2 shadow-sm">
                <span className="font-display text-xl font-semibold text-ink-muted">
                  {Math.round(resultado.scoreOriginal)}
                </span>
                <span className="text-ink-muted">→</span>
                <span className="font-display text-2xl font-bold text-emerald-600">
                  {Math.round(resultado.scoreOptimizado)}
                </span>
                <Badge tono="success" className="ml-1">
                  +{resultado.mejoraPct.toFixed(1)}%
                </Badge>
              </div>
            </div>
          </div>

          {/* Layout 2 columnas */}
          <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
            {/* IZQUIERDA: Preview PDF */}
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-ink/5 py-4">
                <CardTitle className="flex items-center gap-2 text-base">
                  <FileText className="h-4 w-4 text-brand" />
                  Vista previa del CV
                </CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {previewUrl ? (
                  <iframe
                    src={previewUrl}
                    className="h-[700px] w-full"
                    title="Preview CV Optimizado"
                  />
                ) : (
                  <div className="flex h-[700px] flex-col items-center justify-center gap-4 bg-surface text-ink-muted">
                    <FileText className="h-12 w-12 text-ink/20" />
                    <p className="text-sm">Cargando preview…</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* DERECHA: Panel de Cambios + Acciones */}
            <div className="flex flex-col gap-4">
              {/* Cambios Aplicados */}
              {resultado.resumenCambios && (
                <Card>
                  <CardHeader className="border-b border-ink/5 py-4">
                    <CardTitle className="flex items-center gap-2 text-base">
                      <Sparkles className="h-4 w-4 text-gold-deep" />
                      Cambios aplicados
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 py-4">
                    {resultado.resumenCambios.logrosReformulados > 0 && (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <p className="text-sm text-ink">
                          <span className="font-semibold">
                            {resultado.resumenCambios.logrosReformulados}
                          </span>{' '}
                          de{' '}
                          <span className="font-semibold">
                            {resultado.resumenCambios.totalLogros}
                          </span>{' '}
                          logros reformulados
                        </p>
                      </div>
                    )}
                    {resultado.resumenCambios.keywordsInsertadas.length > 0 && (
                      <div className="flex items-start gap-2">
                        <Key className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                        <div>
                          <p className="text-sm text-ink">
                            <span className="font-semibold">
                              {resultado.resumenCambios.keywordsInsertadas.length}
                            </span>{' '}
                            keywords añadidas
                          </p>
                          <div className="mt-1.5 flex flex-wrap gap-1">
                            {resultado.resumenCambios.keywordsInsertadas.map((kw) => (
                              <Badge key={kw} tono="info" className="text-xs">
                                {kw}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                    {resultado.resumenCambios.habilidadesReordenadas && (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                        <p className="text-sm text-ink">Skills reordenadas por relevancia</p>
                      </div>
                    )}
                    {resultado.resumenCambios.habilidadesEliminadas > 0 && (
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        <p className="text-sm text-ink">
                          <span className="font-semibold">
                            {resultado.resumenCambios.habilidadesEliminadas}
                          </span>{' '}
                          skills eliminadas por irrelevancia
                        </p>
                      </div>
                    )}
                    {resultado.resumenCambios.logrosReformulados === 0 &&
                      resultado.resumenCambios.keywordsInsertadas.length === 0 &&
                      !resultado.resumenCambios.habilidadesReordenadas &&
                      resultado.resumenCambios.habilidadesEliminadas === 0 && (
                        <p className="text-sm text-ink-muted">
                          No se detectaron cambios estructurales significativos.
                        </p>
                      )}
                  </CardContent>
                </Card>
              )}

              {/* Plantilla usada */}
              <div className="rounded-lg border border-ink/5 bg-surface px-4 py-3">
                <p className="text-xs text-ink-muted">Plantilla utilizada</p>
                <p className="mt-0.5 font-medium text-ink">
                  {resultado.plantilla === 'clasica'
                    ? 'Clásica'
                    : resultado.plantilla === 'moderna'
                      ? 'Moderna'
                      : resultado.plantilla}
                </p>
              </div>

              {/* Acciones */}
              <Button onClick={() => void descargar()} variant="gold" className="w-full gap-2">
                <Download className="h-4 w-4" />
                Descargar PDF
              </Button>

              <Button
                onClick={() => void regenerar()}
                variant="outline"
                disabled={loading !== null}
                className="w-full gap-2 border-ink/15 hover:border-brand/40 hover:text-brand"
              >
                <RefreshCw className={cn('h-4 w-4', loading === 'generar' && 'animate-spin')} />
                {loading === 'generar' ? (
                  'Re-generando…'
                ) : (
                  <>
                    Re-generar versión
                    {resultado.esRegeneracion !== false && (
                      <span className="ml-1 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">
                        0 créditos
                      </span>
                    )}
                  </>
                )}
              </Button>

              {resultado.analisisDetallado && (
                <Card>
                  <CardHeader className="border-b border-ink/5 py-4">
                    <CardTitle className="text-base">Análisis del CV optimizado</CardTitle>
                  </CardHeader>
                  <CardContent className="py-4">
                    <AnalisisDetalladoBlock d={resultado.analisisDetallado} />
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      )}

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
        </p>
      )}
    </div>
  );
}
