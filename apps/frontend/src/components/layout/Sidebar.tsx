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

export function Sidebar() {
  const path = usePathname();
  const { usuario, cerrarSesion } = useAuth();
  return (
    <aside className="flex w-60 flex-col border-r border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-950">
      <Link href="/dashboard" className="mb-6 text-2xl font-bold text-indigo-600">
        Aplyra
      </Link>
      <nav className="flex-1 space-y-1">
        {items.map((it) => (
          <Link
            key={it.href}
            href={it.href}
            className={cn(
              'block rounded-md px-3 py-2 text-sm font-medium',
              path === it.href
                ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                : 'text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800',
            )}
          >
            {it.label}
          </Link>
        ))}
      </nav>
      <div className="mt-4 border-t border-neutral-200 pt-4 dark:border-neutral-800">
        {usuario && (
          <div className="mb-3">
            <p className="truncate text-sm font-medium">{usuario.nombre}</p>
            <p className="truncate text-xs text-neutral-500">{usuario.email}</p>
          </div>
        )}
        <Button onClick={cerrarSesion} variant="outline" size="sm" className="w-full">
          Cerrar sesión
        </Button>
      </div>
    </aside>
  );
}
