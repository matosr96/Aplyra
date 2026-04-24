'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const items = [
  { href: '/dashboard', label: 'Inicio' },
  { href: '/dashboard/curriculums', label: 'Mis CVs' },
  { href: '/dashboard/optimizar', label: 'Optimizar' },
  { href: '/dashboard/historial', label: 'Historial' },
];

function inicialesDe(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function Sidebar() {
  const path = usePathname();
  const { usuario, cerrarSesion } = useAuth();
  return (
    <aside className="flex w-64 flex-col border-r border-ink/5 bg-white px-5 py-6">
      <Link href="/dashboard" className="mb-8 flex items-center gap-2">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-sm font-bold text-white shadow-sm">
          A
        </span>
        <span className="font-display text-2xl font-semibold tracking-tight text-ink">Aplyra</span>
      </Link>

      <nav className="flex-1 space-y-1">
        {items.map((it) => {
          const activo = path === it.href;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                'block rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                activo
                  ? 'bg-brand/10 text-brand-deep'
                  : 'text-ink-soft hover:bg-surface-strong/60 hover:text-ink',
              )}
            >
              {it.label}
            </Link>
          );
        })}
      </nav>

      <div className="mt-6 border-t border-ink/5 pt-5">
        {usuario && (
          <div className="mb-4 flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/20 text-xs font-semibold text-gold-deep">
              {inicialesDe(usuario.nombre) || '?'}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-ink">{usuario.nombre}</p>
              <p className="truncate text-xs text-ink-muted">{usuario.email}</p>
            </div>
          </div>
        )}
        <Button onClick={cerrarSesion} variant="outline" size="sm" className="w-full">
          Cerrar sesión
        </Button>
      </div>
    </aside>
  );
}
