'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { api, ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface ItemCurriculum {
  curriculumId: string;
  titulo: string;
  fechaCreacion: string;
  experiencias: number;
  educacion: number;
  habilidades: number;
}

export default function CurriculumsPage() {
  const [items, setItems] = useState<ItemCurriculum[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function recargar(): Promise<void> {
    try {
      setItems(await api.get<ItemCurriculum[]>('/curriculums'));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error');
    }
  }

  useEffect(() => {
    void recargar();
  }, []);

  async function eliminar(id: string): Promise<void> {
    if (!confirm('¿Eliminar este CV?')) return;
    await api.delete(`/curriculums/${id}`);
    void recargar();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Mis CVs</h1>
        <Link href="/dashboard/curriculums/nuevo">
          <Button>Crear CV manual</Button>
        </Link>
      </div>

      {error && <p className="text-sm text-rose-600">{error}</p>}
      {items === null && <p className="text-sm text-neutral-500">Cargando…</p>}
      {items?.length === 0 && (
        <Card>
          <CardContent className="py-8 text-center text-neutral-600 dark:text-neutral-400">
            Aún no tienes CVs. Crea el primero para empezar.
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {items?.map((cv) => (
          <Card key={cv.curriculumId}>
            <CardHeader>
              <CardTitle>{cv.titulo}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap gap-2 text-xs">
                <Badge tono="info">{cv.experiencias} experiencias</Badge>
                <Badge tono="info">{cv.educacion} educación</Badge>
                <Badge tono="info">{cv.habilidades} habilidades</Badge>
              </div>
              <p className="text-xs text-neutral-500">
                Creado {new Date(cv.fechaCreacion).toLocaleDateString('es')}
              </p>
              <div className="flex gap-2">
                <Button variant="danger" size="sm" onClick={() => void eliminar(cv.curriculumId)}>
                  Eliminar
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
