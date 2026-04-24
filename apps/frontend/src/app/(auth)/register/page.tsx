'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { GoogleSignInButton } from '@/components/auth/GoogleSignInButton';

export default function RegisterPage() {
  const { registrar, iniciarSesionConGoogle } = useAuth();
  const router = useRouter();
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setEnviando(true);
    try {
      await registrar(email, nombre, password);
      router.push('/dashboard');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Error inesperado.');
    } finally {
      setEnviando(false);
    }
  }

  const onGoogleCredencial = useCallback(
    async (idToken: string) => {
      setError(null);
      try {
        await iniciarSesionConGoogle(idToken);
        router.push('/dashboard');
      } catch (err) {
        setError(err instanceof ApiError ? err.message : 'Error inesperado.');
      }
    },
    [iniciarSesionConGoogle, router],
  );

  return (
    <main className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-hero-glow" />

      <div className="w-full max-w-md animate-fade-up">
        <Link
          href="/"
          className="mb-6 flex items-center justify-center gap-2 text-ink-muted transition-colors hover:text-ink"
        >
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand text-xs font-bold text-white">
            A
          </span>
          <span className="font-display text-xl font-semibold text-ink">Aplyra</span>
        </Link>

        <Card>
          <CardHeader>
            <CardTitle>Crea tu cuenta</CardTitle>
            <CardDescription>Mínimo 8 caracteres, una mayúscula y un número.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <GoogleSignInButton onCredencial={onGoogleCredencial} text="signup_with" />

            <div className="flex items-center gap-3">
              <div className="h-px flex-1 bg-ink/10" />
              <span className="text-xs uppercase tracking-wider text-ink-muted">o con email</span>
              <div className="h-px flex-1 bg-ink/10" />
            </div>

            <form onSubmit={onSubmit} className="space-y-4">
              <div>
                <Label htmlFor="nombre">Nombre completo</Label>
                <Input
                  id="nombre"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  required
                  minLength={2}
                />
              </div>
              <div>
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                />
              </div>
              <div>
                <Label htmlFor="password">Contraseña</Label>
                <Input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  autoComplete="new-password"
                  minLength={8}
                />
              </div>
              {error && (
                <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700 ring-1 ring-inset ring-rose-200">
                  {error}
                </p>
              )}
              <Button type="submit" disabled={enviando} className="w-full">
                {enviando ? 'Creando…' : 'Crear cuenta'}
              </Button>
            </form>

            <p className="text-center text-sm text-ink-muted">
              ¿Ya tienes cuenta?{' '}
              <Link href="/login" className="font-medium text-brand-deep hover:underline">
                Inicia sesión
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
