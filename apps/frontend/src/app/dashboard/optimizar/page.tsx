'use client';

import { useEffect, useMemo, useState } from 'react';
import { api, ApiError } from '@/lib/api-client';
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
  const [error, setError] = useState<string | null>(null);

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

  function manejarError(err: unknown): void {
    setError(err instanceof ApiError ? err.message : 'Error inesperado.');
  }

  async function crearOfertaYAnalizar(): Promise<void> {
    setError(null);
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
    setError(null);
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
      const blob = await api.getBlob(`/optimizar/${resultado.curriculumOptimizadoId}/pdf`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cv-optimizado-${resultado.curriculumOptimizadoId.slice(0, 8)}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      manejarError(err);
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold">Optimizar CV</h1>
        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          Selecciona un CV, pega la descripción de la oferta y genera la versión optimizada.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>1 · Selección</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="cv">Tu CV</Label>
            {cvs.length === 0 ? (
              <p className="text-sm text-neutral-500">
                No tienes CVs todavía. Crea uno en &quot;Mis CVs&quot;.
              </p>
            ) : (
              <select
                id="cv"
                value={curriculumId}
                onChange={(e) => setCurriculumId(e.target.value)}
                className="w-full rounded-md border border-neutral-300 bg-white px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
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
            <Label htmlFor="desc">Descripción de la oferta (mínimo 100 palabras)</Label>
            <Textarea
              id="desc"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              rows={10}
            />
            <p className="mt-1 text-xs text-neutral-500">
              {palabras} palabras {palabras < 100 && '· faltan ' + (100 - palabras)}
            </p>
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
        <Card>
          <CardHeader>
            <CardTitle>2 · Análisis previo</CardTitle>
            <CardDescription>Antes de gastar un crédito de optimización.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="text-5xl font-bold">{Math.round(analisis.score)}</div>
              <div className="text-sm">
                <Badge tono={tonoScore(analisis.score)}>Score actual</Badge>
                <p className="mt-1 text-neutral-600 dark:text-neutral-400">de 100</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h3 className="mb-2 text-sm font-semibold text-emerald-700">
                  Keywords encontradas ({analisis.keywordsEncontradas.length})
                </h3>
                <div className="flex flex-wrap gap-1">
                  {analisis.keywordsEncontradas.map((k) => (
                    <Badge key={k} tono="success">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-2 text-sm font-semibold text-rose-700">
                  Keywords faltantes ({analisis.keywordsFaltantes.length})
                </h3>
                <div className="flex flex-wrap gap-1">
                  {analisis.keywordsFaltantes.map((k) => (
                    <Badge key={k} tono="warning">
                      {k}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
            <Button onClick={() => void generar()} disabled={loading !== null}>
              {loading === 'generar' ? 'Generando…' : 'Generar versión optimizada (usa 1 crédito)'}
            </Button>
          </CardContent>
        </Card>
      )}

      {resultado && (
        <Card>
          <CardHeader>
            <CardTitle>3 · Resultado</CardTitle>
            <CardDescription>
              Mejora de {resultado.mejoraPct.toFixed(1)}% sobre el score original.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-6">
              <div className="text-center">
                <p className="text-xs uppercase text-neutral-500">Original</p>
                <p className="text-3xl font-bold">{Math.round(resultado.scoreOriginal)}</p>
              </div>
              <div className="text-2xl text-neutral-400">→</div>
              <div className="text-center">
                <p className="text-xs uppercase text-neutral-500">Optimizado</p>
                <p className="text-3xl font-bold text-emerald-600">
                  {Math.round(resultado.scoreOptimizado)}
                </p>
              </div>
            </div>
            <Button onClick={() => void descargar()}>Descargar PDF</Button>
          </CardContent>
        </Card>
      )}

      {error && <p className="text-sm text-rose-600">{error}</p>}
    </div>
  );
}
