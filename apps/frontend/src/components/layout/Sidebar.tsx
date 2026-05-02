'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { Home, User, Sparkles, History, ArrowUpRight, LogOut } from 'lucide-react';

const items = [
  { href: '/dashboard', label: 'Inicio', icon: Home },
  { href: '/dashboard/perfil', label: 'Mi perfil', icon: User },
  { href: '/dashboard/optimizar', label: 'Optimizar', icon: Sparkles },
  { href: '/dashboard/historial', label: 'Historial', icon: History },
];

function inicialesDe(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

interface SidebarProps {
  collapsed?: boolean;
}

export function Sidebar({ collapsed = false }: SidebarProps) {
  const path = usePathname();
  const { usuario, cerrarSesion } = useAuth();

  // Dummy logic para mostrar plan (asumimos PRO por defecto para test visual o FREE)
  // idealmente vendría de usuario.plan
  const esPro = false;

  return (
    <aside
      className={cn(
        'flex shrink-0 flex-col border-r border-ink/5 bg-white/80 backdrop-blur-xl px-4 py-6 shadow-[1px_0_12px_rgba(0,0,0,0.02)] z-10 transition-all duration-300',
        collapsed ? 'w-[80px]' : 'w-[260px]',
      )}
    >
      {/* Top User Profile */}
      <div className={cn('mb-8 flex items-center', collapsed ? 'justify-center' : 'gap-3 px-2')}>
        {usuario ? (
          <>
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-gradient-to-tr from-gold to-gold-deep text-sm font-bold text-brand-ink shadow-sm">
              {inicialesDe(usuario.nombre) || '?'}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1 transition-opacity duration-300">
                <div className="flex items-center justify-between">
                  <p className="truncate text-sm font-semibold text-ink">
                    {usuario.nombre.split(' ')[0]}
                  </p>
                  <Badge
                    tono={esPro ? 'gold' : 'neutral'}
                    className="text-[10px] px-1.5 py-0 font-bold tracking-wider"
                  >
                    {esPro ? 'PRO' : 'FREE'}
                  </Badge>
                </div>
                <p className="truncate text-xs text-ink-muted">{usuario.email}</p>
              </div>
            )}
          </>
        ) : (
          <div className="h-10 w-10 rounded-full bg-ink/5" />
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5">
        {items.map((it) => {
          const activo = path === it.href;
          const Icon = it.icon;
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                'group flex items-center rounded-lg py-2.5 font-medium transition-all duration-200',
                collapsed ? 'justify-center px-0' : 'gap-3 px-3 text-sm',
                activo
                  ? 'bg-brand text-white shadow-sm shadow-brand/20'
                  : 'text-ink-soft hover:bg-surface-strong hover:text-ink',
              )}
              title={collapsed ? it.label : undefined}
            >
              <Icon
                className={cn(
                  'h-5 w-5 transition-colors',
                  activo ? 'text-white' : 'text-ink-muted group-hover:text-ink',
                )}
              />
              {!collapsed && <span>{it.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="mt-8 space-y-3 border-t border-ink/5 pt-4">
        {!collapsed && !esPro && usuario && (
          <div className="px-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full h-8 flex items-center justify-center gap-1.5 border-brand/20 bg-brand/5 text-brand-deep hover:bg-brand/10 transition-all"
            >
              Mejorar plan <ArrowUpRight className="h-3 w-3" />
            </Button>
          </div>
        )}
        <Button
          onClick={cerrarSesion}
          variant="ghost"
          size="sm"
          className={cn(
            'text-ink-soft hover:text-rose-600 hover:bg-rose-50 transition-colors',
            collapsed ? 'w-full justify-center px-0' : 'w-full justify-start gap-3 px-3',
          )}
          title={collapsed ? 'Cerrar sesión' : undefined}
        >
          <LogOut className="h-5 w-5" />
          {!collapsed && <span>Cerrar sesión</span>}
        </Button>
      </div>
    </aside>
  );
}
