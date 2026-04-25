'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { api, ApiError } from '@/lib/api-client';

interface Props {
  children: React.ReactNode;
  /** Si true (default), exige perfil completo; si no hay → redirige a /onboarding. */
  requierePerfil?: boolean;
}

export function AuthGate({ children, requierePerfil = true }: Props) {
  const { usuario, cargando } = useAuth();
  const router = useRouter();
  const path = usePathname();
  const [verificando, setVerificando] = useState(requierePerfil);

  useEffect(() => {
    if (cargando) return;
    if (!usuario) {
      router.replace('/login');
      return;
    }
    if (!requierePerfil) {
      setVerificando(false);
      return;
    }
    api
      .get('/perfil')
      .then(() => setVerificando(false))
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) {
          router.replace(`/onboarding?from=${encodeURIComponent(path)}`);
        } else {
          setVerificando(false);
        }
      });
  }, [cargando, usuario, requierePerfil, router, path]);

  if (cargando || !usuario || verificando) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-surface">
        <div className="flex items-center gap-3 text-ink-muted">
          <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-brand" />
          <span className="text-sm">Cargando…</span>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}
