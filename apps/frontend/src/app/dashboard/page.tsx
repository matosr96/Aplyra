'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface LimiteUsoDTO {
  usosMesActual: number;
  limiteMensual: number;
  puedeGenerar: boolean;
}

export default function DashboardHome() {
  const { usuario } = useAuth();
  const [limite, setLimite] = useState<LimiteUsoDTO | null>(null);
  const [cvCount, setCvCount] = useState<number | null>(null);

  useEffect(() => {
    api
      .get<LimiteUsoDTO>('/usuarios/limite-uso')
      .then(setLimite)
      .catch(() => null);
    api
      .get<unknown[]>('/curriculums')
      .then((arr) => setCvCount(arr.length))
      .catch(() => null);
  }, []);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Hola, {usuario?.nombre}</h1>
        <p className="text-neutral-600 dark:text-neutral-400">Bienvenido a Aplyra.</p>
      </header>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Mis CVs</CardTitle>
            <CardDescription>CVs base que puedes optimizar.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">{cvCount ?? '—'}</p>
            <Link
              href="/dashboard/curriculums"
              className="mt-2 inline-block text-sm text-indigo-600 hover:underline"
            >
              Ver mis CVs →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Uso del mes</CardTitle>
            <CardDescription>Optimizaciones generadas este mes.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-semibold">
              {limite ? `${limite.usosMesActual} / ${limite.limiteMensual}` : '—'}
            </p>
            {limite && (
              <Badge tono={limite.puedeGenerar ? 'success' : 'warning'} className="mt-2">
                {limite.puedeGenerar ? 'Puedes generar' : 'Límite alcanzado'}
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Optimizar ahora</CardTitle>
            <CardDescription>Pega una oferta y genera un CV optimizado.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/optimizar">
              <Button className="w-full">Ir a optimizar</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
