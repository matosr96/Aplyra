'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { api } from '@/lib/api-client';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/input';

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
  const router = useRouter();
  const [limite, setLimite] = useState<LimiteUsoDTO | null>(null);
  const [historial, setHistorial] = useState<number | null>(null);
  const [ofertaBorrador, setOfertaBorrador] = useState('');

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

  function handleComenzar() {
    if (ofertaBorrador.trim()) {
      sessionStorage.setItem('aplyra_draft_oferta', ofertaBorrador);
    }
    router.push('/dashboard/optimizar');
  }

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="rounded-2xl bg-brand p-8 text-white shadow-xl md:p-12">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-brand-light/80">
            Inicio
          </p>
          <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
            Hola, {usuario?.nombre.split(' ')[0]}
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-white/80">
            Tu perfil está listo. Pega una oferta a continuación y obtén un CV perfectamente
            adaptado en segundos.
          </p>

          <div className="mt-8 rounded-xl bg-white/5 p-2 backdrop-blur-sm sm:p-4">
            <Textarea
              value={ofertaBorrador}
              onChange={(e) => setOfertaBorrador(e.target.value)}
              placeholder="Pega aquí la descripción de la oferta de trabajo..."
              className="min-h-[120px] resize-none border-white/20 bg-white/10 text-white placeholder:text-white/50 focus:border-gold focus:ring-gold/30"
            />
            {(() => {
              const palabras = ofertaBorrador.split(/\s+/).filter(Boolean).length;
              let colorClass = 'text-white/40'; // Gris (hasta 50%)
              if (palabras >= 100)
                colorClass = 'text-emerald-400'; // Verde (cumplido)
              else if (palabras >= 50) colorClass = 'text-amber-400'; // Ámbar (50-99%)

              return (
                <div className="mt-2 text-right text-xs">
                  <span className={colorClass}>{palabras} palabras</span>
                </div>
              );
            })()}
            <div className="mt-4 flex flex-col items-center justify-between gap-4 sm:flex-row">
              <p className="text-sm text-white/60">
                {historial !== null && historial > 0
                  ? `Llevas ${historial} CVs generados.`
                  : 'Este es tu primer CV optimizado.'}
              </p>
              <Button
                variant="gold"
                size="lg"
                className="w-full sm:w-auto"
                onClick={handleComenzar}
              >
                Optimizar ahora →
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Cards secundarias */}
      <div className="grid gap-5 md:grid-cols-2">
        <Card className="border-ink/5 bg-surface-subtle shadow-sm transition-all hover:shadow-card-hover">
          <CardHeader>
            <CardTitle className="text-lg">Mi perfil base</CardTitle>
            <CardDescription>La fuente única de tus datos y experiencias.</CardDescription>
          </CardHeader>
          <CardContent>
            <Link
              href="/dashboard/perfil"
              className="inline-flex items-center gap-1 text-sm font-medium text-brand-deep hover:underline"
            >
              Ver o actualizar mi perfil →
            </Link>
          </CardContent>
        </Card>

        <Card className="border-ink/5 bg-surface-subtle shadow-sm transition-all hover:shadow-card-hover">
          <CardHeader className="pb-2">
            <CardTitle className="text-lg">Uso del mes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <p className="font-display text-3xl font-semibold text-ink">
                {limite ? (
                  <>
                    {limite.usosMesActual}
                    <span className="text-xl text-ink-muted"> / {limite.limiteMensual}</span>
                  </>
                ) : (
                  '—'
                )}
              </p>
              {limite && (
                <Badge tono={limite.puedeGenerar ? 'success' : 'warning'}>
                  {limite.puedeGenerar ? 'Disponible' : 'Límite alcanzado'}
                </Badge>
              )}
            </div>
            {limite && limite.puedeGenerar && (
              <p className="mt-2 text-sm text-ink-muted">
                Tienes créditos disponibles para seguir optimizando.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
