'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { es } from 'date-fns/locale';
import { api } from '@/lib/api-client';
import { descargarPDFOptimizado } from '@/lib/download';
import { useApiError } from '@/hooks/useApiError';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History, FileText, Wand2 } from 'lucide-react';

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

export default function HistorialPage() {
  const router = useRouter();
  const [items, setItems] = useState<ItemHistorial[] | null>(null);
  const { error, manejar: manejarError } = useApiError();

  useEffect(() => {
    api.get<ItemHistorial[]>('/optimizar/historial').then(setItems).catch(manejarError);
  }, [manejarError]);

  async function descargar(id: string): Promise<void> {
    try {
      await descargarPDFOptimizado(id);
    } catch (err) {
      manejarError(err);
    }
  }

  function reOptimizar(descripcion: string) {
    sessionStorage.setItem('aplyra_draft_oferta', descripcion);
    router.push('/dashboard/optimizar');
  }

  return (
    <div className="space-y-8">
      <header>
        <div className="flex items-center gap-2 text-sm font-medium uppercase tracking-wider text-brand">
          <History className="h-4 w-4" />
          <p>Historial</p>
        </div>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Tus optimizaciones
        </h1>
        <p className="mt-2 text-ink-soft">
          Revisa el contexto de cada oferta y vuelve a descargar versiones anteriores.
        </p>
      </header>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
          {error}
        </p>
      )}
      {items === null && <p className="text-sm text-ink-muted">Cargando…</p>}
      {items?.length === 0 && (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="font-display text-lg text-ink">Aún no has generado optimizaciones</p>
            <p className="mt-1 text-sm text-ink-muted">
              Empieza por crear un CV y luego pegar una oferta en el dashboard.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {items?.map((it) => (
          <Card
            key={it.curriculumOptimizadoId}
            className="flex flex-col transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <CardTitle className="line-clamp-1 text-lg font-semibold text-ink">
                    {it.ofertaTitulo}
                  </CardTitle>
                  <CardDescription className="line-clamp-1 text-sm font-medium text-ink-soft">
                    {it.ofertaEmpresa ?? 'Empresa sin especificar'}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <p
                    className="text-xs text-ink-muted cursor-help"
                    title={new Date(it.fechaGeneracion).toLocaleString('es-ES', {
                      dateStyle: 'long',
                      timeStyle: 'short',
                    })}
                  >
                    {formatDistanceToNow(new Date(it.fechaGeneracion), {
                      addSuffix: true,
                      locale: es,
                    })}
                  </p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex flex-1 flex-col space-y-4">
              <div className="rounded-lg border border-ink/5 bg-surface-subtle p-3 text-xs text-ink-soft italic">
                &quot;{it.ofertaDescripcionSnippet}&quot;
              </div>

              <div className="flex items-center justify-between py-2">
                <div className="flex items-center text-lg font-display font-semibold">
                  <span className="text-ink-muted">{Math.round(it.scoreOriginal)}</span>
                  <span className="mx-2 text-gold">→</span>
                  <span className="text-brand-deep">{Math.round(it.scoreOptimizado)}</span>
                </div>
                <Badge tono={it.mejoraPct > 0 ? 'gold' : 'neutral'}>
                  +{it.mejoraPct.toFixed(1)}%
                </Badge>
              </div>

              <div className="mt-auto grid grid-cols-2 gap-3 pt-2 border-t border-ink/5">
                <Button
                  onClick={() => void descargar(it.curriculumOptimizadoId)}
                  size="sm"
                  variant="outline"
                  className="flex items-center gap-2"
                >
                  <FileText className="h-4 w-4" />
                  Descargar
                </Button>
                <Button
                  onClick={() => reOptimizar(it.ofertaDescripcion)}
                  size="sm"
                  variant="ghost"
                  className="flex items-center gap-2 text-brand-deep hover:text-brand"
                >
                  <Wand2 className="h-4 w-4" />
                  Re-optimizar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
