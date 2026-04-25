'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useApiError } from '@/hooks/useApiError';
import { obtenerPerfil } from '@/lib/perfil';
import type { PerfilDTO } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

function formatPeriodo(inicio: string, fin: string | null): string {
  const f = (iso: string) => {
    const d = new Date(iso);
    return `${d.getUTCFullYear()}/${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
  };
  return `${f(inicio)} – ${fin ? f(fin) : 'actual'}`;
}

export default function PerfilPage() {
  const [perfil, setPerfil] = useState<PerfilDTO | null>(null);
  const { error, manejar } = useApiError();

  useEffect(() => {
    obtenerPerfil().then(setPerfil).catch(manejar);
  }, [manejar]);

  if (!perfil && !error) {
    return <p className="text-sm text-ink-muted">Cargando…</p>;
  }

  if (!perfil) {
    return (
      <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
        {error}
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium uppercase tracking-wider text-brand">Mi perfil</p>
          <h1 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
            {perfil.datosPersonales.nombreCompleto}
          </h1>
          <p className="mt-1 text-ink-soft">
            {perfil.datosPersonales.email}
            {perfil.datosPersonales.telefono && ` · ${perfil.datosPersonales.telefono}`}
            {perfil.datosPersonales.ubicacion && ` · ${perfil.datosPersonales.ubicacion}`}
          </p>
        </div>
        <Link href="/onboarding?from=/dashboard/perfil">
          <Button variant="outline">Editar perfil</Button>
        </Link>
      </div>

      {perfil.experiencias.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Experiencia</CardTitle>
            <CardDescription>
              {perfil.experiencias.length}{' '}
              {perfil.experiencias.length === 1 ? 'posición' : 'posiciones'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {perfil.experiencias.map((e, i) => (
              <article key={i} className="border-b border-ink/5 pb-4 last:border-b-0 last:pb-0">
                <header className="flex items-baseline justify-between">
                  <h3 className="font-semibold text-ink">{e.puesto}</h3>
                  <span className="text-xs text-ink-muted">
                    {formatPeriodo(e.fechaInicio, e.fechaFin)}
                  </span>
                </header>
                <p className="text-sm text-ink-soft">{e.empresa}</p>
                {e.logros.length > 0 && (
                  <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink-soft">
                    {e.logros.map((l, j) => (
                      <li key={j}>{l}</li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </CardContent>
        </Card>
      )}

      {perfil.educacion.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Educación</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {perfil.educacion.map((e, i) => (
              <article key={i} className="border-b border-ink/5 pb-3 last:border-b-0 last:pb-0">
                <header className="flex items-baseline justify-between">
                  <h3 className="font-semibold text-ink">{e.titulo}</h3>
                  <span className="text-xs text-ink-muted">
                    {formatPeriodo(e.fechaInicio, e.fechaFin)}
                  </span>
                </header>
                <p className="text-sm text-ink-soft">{e.institucion}</p>
              </article>
            ))}
          </CardContent>
        </Card>
      )}

      {(perfil.habilidades.length > 0 || perfil.idiomas.length > 0) && (
        <Card>
          <CardHeader>
            <CardTitle>Habilidades e idiomas</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {perfil.habilidades.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {perfil.habilidades.map((s, i) => (
                    <Badge key={i} tono="info">
                      {s.nombre} · {s.nivel}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            {perfil.idiomas.length > 0 && (
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-ink-muted">
                  Idiomas
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {perfil.idiomas.map((i, idx) => (
                    <Badge key={idx} tono="gold">
                      {i.nombre} · {i.nivel}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
