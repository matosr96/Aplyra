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

interface ItemHistorial {
  curriculumOptimizadoId: string;
  fechaGeneracion: string;
}

export default function DashboardHome() {
  const { usuario } = useAuth();
  const [limite, setLimite] = useState<LimiteUsoDTO | null>(null);
  const [historial, setHistorial] = useState<number | null>(null);

  useEffect(() => {
    api
      .get<LimiteUsoDTO>('/usuarios/limite-uso')
      .then(setLimite)
      .catch(() => null);
    api
      .get<ItemHistorial[]>('/optimizar/historial')
      .then((arr) => setHistorial(arr.length))
      .catch(() => null);
  }, []);

  return (
    <div className="space-y-10">
      <header>
        <p className="text-sm font-medium uppercase tracking-wider text-brand">Inicio</p>
        <h1 className="mt-1 font-display text-4xl font-semibold tracking-tight text-ink">
          Hola, {usuario?.nombre.split(' ')[0]} 👋
        </h1>
        <p className="mt-2 text-ink-soft">
          Tu perfil ya está listo. Ahora cada oferta es un PDF a un click.
        </p>
      </header>

      <div className="grid gap-5 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Mi perfil</CardTitle>
            <CardDescription>La fuente única para todas tus optimizaciones.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/dashboard/perfil"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-deep hover:underline"
            >
              Ver / editar →
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Uso del mes</CardTitle>
            <CardDescription>Optimizaciones generadas.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="font-display text-4xl font-semibold text-ink">
              {limite ? (
                <>
                  {limite.usosMesActual}
                  <span className="text-2xl text-ink-muted"> / {limite.limiteMensual}</span>
                </>
              ) : (
                '—'
              )}
            </p>
            {limite && (
              <Badge tono={limite.puedeGenerar ? 'success' : 'warning'} className="mt-3">
                {limite.puedeGenerar ? 'Disponible' : 'Límite alcanzado'}
              </Badge>
            )}
          </CardContent>
        </Card>

        <Card className="bg-brand text-white">
          <CardHeader className="border-white/10">
            <CardTitle className="text-white">Optimizar ahora</CardTitle>
            <CardDescription className="text-white/70">
              {historial !== null && historial > 0
                ? `Llevas ${historial} CVs generados.`
                : 'Pega una oferta y genera tu primer CV optimizado.'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Link href="/dashboard/optimizar">
              <Button variant="gold" className="w-full">
                Comenzar →
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
