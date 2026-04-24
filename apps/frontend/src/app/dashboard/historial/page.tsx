'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api-client';
import { descargarPDFOptimizado } from '@/lib/download';
import { useApiError } from '@/hooks/useApiError';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ItemHistorial {
  curriculumOptimizadoId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  fechaGeneracion: string;
}

export default function HistorialPage() {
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

  return (
    <div className="space-y-8">
      <header>
        <p className="text-sm font-medium uppercase tracking-wider text-brand">Historial</p>
        <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
          Tus optimizaciones
        </h1>
        <p className="mt-2 text-ink-soft">Revisa y vuelve a descargar versiones anteriores.</p>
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
              Empieza por crear un CV y luego pegar una oferta.
            </p>
          </CardContent>
        </Card>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {items?.map((it) => (
          <Card
            key={it.curriculumOptimizadoId}
            className="transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">
                  <span className="text-ink-muted">{Math.round(it.scoreOriginal)}</span>
                  <span className="mx-2 text-gold">→</span>
                  <span className="text-brand-deep">{Math.round(it.scoreOptimizado)}</span>
                </CardTitle>
                <Badge tono={it.mejoraPct > 0 ? 'gold' : 'neutral'}>
                  +{it.mejoraPct.toFixed(1)}%
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-ink-muted">
                Generado {new Date(it.fechaGeneracion).toLocaleString('es')}
              </p>
              <Button
                onClick={() => void descargar(it.curriculumOptimizadoId)}
                size="sm"
                variant="outline"
              >
                Descargar PDF
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
