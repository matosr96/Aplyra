'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api-client';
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
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get<ItemHistorial[]>('/optimizar/historial')
      .then(setItems)
      .catch((err) => setError(err instanceof ApiError ? err.message : 'Error'));
  }, []);

  async function descargar(id: string): Promise<void> {
    try {
      const blob = await api.getBlob(`/optimizar/${id}/pdf`);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cv-optimizado-${id.slice(0, 8)}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error');
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Historial de optimizaciones</h1>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {items === null && <p className="text-sm text-neutral-500">Cargando…</p>}
      {items?.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-neutral-600 dark:text-neutral-400">
            Aún no has generado optimizaciones.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items?.map((it) => (
          <Card key={it.curriculumOptimizadoId}>
            <CardHeader>
              <CardTitle className="text-base">
                {Math.round(it.scoreOriginal)} → {Math.round(it.scoreOptimizado)}{' '}
                <Badge tono={it.mejoraPct > 0 ? 'success' : 'neutral'}>
                  +{it.mejoraPct.toFixed(1)}%
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-neutral-500">
                Generado {new Date(it.fechaGeneracion).toLocaleString('es')}
              </p>
              <Button onClick={() => void descargar(it.curriculumOptimizadoId)} size="sm">
                Descargar PDF
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
