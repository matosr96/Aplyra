'use client';

import { useCallback, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { ApiError } from '@/lib/api-client';
import { Button } from '@/components/ui/button';
import { Input, Label } from '@/components/ui/input';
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
    <main className="min-h-screen bg-[#F8FAFC] flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Refined minimalist background */}
      <div className="absolute inset-0 pointer-events-none flex justify-center items-center">
        <div className="absolute w-full h-full bg-[radial-gradient(circle_at_50%_0%,rgba(84,122,149,0.08),transparent_70%)]" />
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-gold/10 to-transparent rounded-full blur-3xl opacity-60" />
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10 animate-fade-up">
        <Link href="/" className="flex flex-col items-center justify-center gap-3 group">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-ink text-xl font-bold text-white shadow-sm ring-1 ring-ink/10 transition-transform group-hover:scale-105">
            A
          </div>
          <h2 className="text-center text-3xl font-display font-bold tracking-tight text-ink">
            Aplyra
          </h2>
        </Link>
        <h2 className="mt-4 text-center text-xl font-semibold leading-9 tracking-tight text-ink">
          Crea tu cuenta gratis
        </h2>
        <p className="mt-1 text-center text-sm text-ink-muted">
          Únete a nosotros y prepara tu perfil profesional
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-[420px] relative z-10 animate-fade-in">
        <div className="bg-white px-6 py-10 shadow-[0_2px_40px_rgba(44,57,71,0.08)] ring-1 ring-ink/5 sm:rounded-2xl sm:px-12">
          <div className="mb-6 flex justify-center">
            <GoogleSignInButton onCredencial={onGoogleCredencial} text="signup_with" />
          </div>

          <div className="relative mt-8 mb-8">
            <div className="absolute inset-0 flex items-center" aria-hidden="true">
              <div className="w-full border-t border-surface-strong" />
            </div>
            <div className="relative flex justify-center text-sm font-medium leading-6">
              <span className="bg-white px-4 text-ink-muted tracking-wide text-xs uppercase">
                o con email
              </span>
            </div>
          </div>

          <form className="space-y-5" onSubmit={onSubmit}>
            <div>
              <Label htmlFor="nombre" className="block text-sm font-medium leading-6 text-ink">
                Nombre completo
              </Label>
              <div className="mt-2">
                <Input
                  id="nombre"
                  name="nombre"
                  required
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  className="block w-full rounded-lg border-0 py-2 text-ink shadow-sm ring-1 ring-inset ring-surface-strong focus:ring-2 focus:ring-inset focus:ring-brand sm:text-sm sm:leading-6"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="email" className="block text-sm font-medium leading-6 text-ink">
                Correo electrónico
              </Label>
              <div className="mt-2">
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full rounded-lg border-0 py-2 text-ink shadow-sm ring-1 ring-inset ring-surface-strong focus:ring-2 focus:ring-inset focus:ring-brand sm:text-sm sm:leading-6"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="password" className="block text-sm font-medium leading-6 text-ink">
                Contraseña
              </Label>
              <div className="mt-2">
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full rounded-lg border-0 py-2 text-ink shadow-sm ring-1 ring-inset ring-surface-strong focus:ring-2 focus:ring-inset focus:ring-brand sm:text-sm sm:leading-6"
                  placeholder="Mín. 8 caracteres"
                />
              </div>
            </div>

            {error && (
              <div className="rounded-md bg-rose-50 p-3 ring-1 ring-inset ring-rose-200">
                <p className="text-sm text-rose-600">{error}</p>
              </div>
            )}

            <div className="pt-2">
              <Button
                type="submit"
                disabled={enviando}
                className="flex w-full justify-center rounded-lg bg-brand px-3 py-2.5 text-sm font-semibold leading-6 text-white shadow-sm hover:bg-brand-deep focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand transition-colors"
              >
                {enviando ? 'Creando...' : 'Crear cuenta'}
              </Button>
            </div>
          </form>

          <p className="mt-8 text-center text-sm text-ink-muted">
            ¿Ya tienes cuenta?{' '}
            <Link
              href="/login"
              className="font-semibold text-brand hover:text-brand-deep transition-colors"
            >
              Inicia sesión
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
