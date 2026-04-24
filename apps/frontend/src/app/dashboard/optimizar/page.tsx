'use client';

import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/api-client';
import { descargarPDFOptimizado } from '@/lib/download';
import { useApiError } from '@/hooks/useApiError';
import { Button } from '@/components/ui/button';
import { Input, Label, Textarea } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ItemCV {
  curriculumId: string;
  titulo: string;
}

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
}

interface GenerarResp {
  curriculumOptimizadoId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  fechaGeneracion: string;
}

function tonoScore(score: number): 'danger' | 'warning' | 'success' {
  if (score < 40) return 'danger';
  if (score < 70) return 'warning';
  return 'success';
}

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

export default function OptimizarPage() {
  const [cvs, setCvs] = useState<ItemCV[]>([]);
  const [curriculumId, setCurriculumId] = useState('');
  const [tituloOferta, setTituloOferta] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [oferta, setOferta] = useState<OfertaResp | null>(null);
  const [analisis, setAnalisis] = useState<AnalisisResp | null>(null);
  const [resultado, setResultado] = useState<GenerarResp | null>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const { error, manejar: manejarError, limpiar } = useApiError();

  const palabras = useMemo(
    () => descripcion.trim().split(/\s+/).filter(Boolean).length,
    [descripcion],
  );

  useEffect(() => {
    api
      .get<ItemCV[]>('/curriculums')
      .then((arr) => {
        setCvs(arr);
        if (arr[0]) setCurriculumId(arr[0].curriculumId);
      })
      .catch(() => null);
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
      const a = await api.post<AnalisisResp>('/optimizar/analizar', {
        curriculumId,
        ofertaId: o.ofertaId,
      });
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
        curriculumId,
        ofertaId: oferta.ofertaId,
      });
      setResultado(r);
    } catch (err) {
      manejarError(err);
    } finally {
      setLoading(null);
    }
  }

  async function descargar(): Promise<void> {
    if (!resultado) return;
    try {
      await descargarPDFOptimizado(resultado.curriculumOptimizadoId);
    } catch (err) {
      manejarError(err);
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
          Selecciona un CV, pega la descripción de la oferta y genera la versión optimizada.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>
            <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-brand/10 text-xs font-bold text-brand-deep">
              1
            </span>
            Selección
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="cv">Tu CV</Label>
            {cvs.length === 0 ? (
              <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 ring-1 ring-inset ring-amber-200">
                No tienes CVs todavía. Crea uno en &quot;Mis CVs&quot;.
              </p>
            ) : (
              <select
                id="cv"
                value={curriculumId}
                onChange={(e) => setCurriculumId(e.target.value)}
                className="w-full rounded-lg border border-ink/15 bg-white px-3.5 py-2.5 text-sm text-ink shadow-inner-soft focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
              >
                {cvs.map((cv) => (
                  <option key={cv.curriculumId} value={cv.curriculumId}>
                    {cv.titulo}
                  </option>
                ))}
              </select>
            )}
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="tof">Título de la oferta</Label>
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
            <Label htmlFor="desc">Descripción de la oferta</Label>
            <Textarea
              id="desc"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={10}
              placeholder="Pega aquí la descripción completa del puesto. Mínimo 100 palabras."
            />
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-ink-muted">Mínimo 100 palabras</span>
              <span className={palabras < 100 ? 'text-amber-700' : 'text-emerald-700'}>
                {palabras} palabras
              </span>
            </div>
          </div>
          <Button
            onClick={() => void crearOfertaYAnalizar()}
            disabled={!curriculumId || palabras < 100 || !tituloOferta || loading !== null}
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
            <CardDescription>Antes de gastar un crédito de optimización.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center gap-6">
              <ScoreCircular valor={analisis.score} />
              <div className="flex-1">
                <Badge tono={tonoScore(analisis.score)}>
                  {analisis.score < 40
                    ? 'Match bajo'
                    : analisis.score < 70
                      ? 'Match medio'
                      : 'Match alto'}
                </Badge>
                <p className="mt-2 text-sm text-ink-soft">
                  {analisis.keywordsEncontradas.length} de{' '}
                  {analisis.keywordsEncontradas.length + analisis.keywordsFaltantes.length} keywords
                  encontradas en tu CV.
                </p>
              </div>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-emerald-700">
                  ✓ Encontradas ({analisis.keywordsEncontradas.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {analisis.keywordsEncontradas.map((k) => (
                    <Badge key={k} tono="success">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-amber-700">
                  ✗ Faltantes ({analisis.keywordsFaltantes.length})
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {analisis.keywordsFaltantes.map((k) => (
                    <Badge key={k} tono="warning">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <Button onClick={() => void generar()} disabled={loading !== null} variant="gold">
              {loading === 'generar' ? 'Generando…' : 'Generar versión optimizada (1 crédito)'}
            </Button>
          </CardContent>
        </Card>
      )}

      {resultado && (
        <Card className="animate-fade-up bg-brand text-white">
          <CardHeader className="border-white/10">
            <CardTitle className="text-white">
              <span className="mr-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-white/15 text-xs font-bold text-white">
                3
              </span>
              Resultado
            </CardTitle>
            <CardDescription className="text-white/70">
              Mejora de {resultado.mejoraPct.toFixed(1)}% sobre el score original.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-around gap-6 rounded-xl bg-white/5 p-6">
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider text-white/60">Antes</p>
                <p className="font-display text-4xl font-semibold">
                  {Math.round(resultado.scoreOriginal)}
                </p>
              </div>
              <div className="font-display text-3xl text-gold">→</div>
              <div className="text-center">
                <p className="text-xs uppercase tracking-wider text-white/60">Después</p>
                <p className="font-display text-5xl font-semibold text-gold">
                  {Math.round(resultado.scoreOptimizado)}
                </p>
              </div>
            </div>
            <Button onClick={() => void descargar()} variant="gold" className="w-full">
              Descargar PDF
            </Button>
          </CardContent>
        </Card>
      )}

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
        </p>
      )}
    </div>
  );
}
