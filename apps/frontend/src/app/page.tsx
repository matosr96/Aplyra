import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function LandingPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col">
      <header className="flex items-center justify-between p-6">
        <span className="text-2xl font-bold text-indigo-600">Aplyra</span>
        <div className="flex gap-2">
          <Link href="/login">
            <Button variant="ghost" size="sm">
              Iniciar sesión
            </Button>
          </Link>
          <Link href="/register">
            <Button size="sm">Crear cuenta</Button>
          </Link>
        </div>
      </header>

      <section className="flex flex-1 flex-col items-center justify-center gap-6 px-6 text-center">
        <h1 className="max-w-3xl text-5xl font-bold tracking-tight">
          Tu CV, optimizado para cada oferta. Sin inventar nada.
        </h1>
        <p className="max-w-2xl text-lg text-neutral-600 dark:text-neutral-400">
          Aplyra analiza la oferta laboral, encuentra las palabras clave que busca el ATS y
          reescribe tu CV manteniendo siempre la veracidad de tu experiencia.
        </p>
        <div className="flex gap-3">
          <Link href="/register">
            <Button size="lg">Empezar gratis</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              Ya tengo cuenta
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-6 p-6 md:grid-cols-3">
        {[
          {
            t: 'Análisis de match',
            d: 'Calcula el score entre tu CV y la oferta antes de gastar un crédito.',
          },
          {
            t: 'Optimización con IA',
            d: 'OpenAI o Gemini reformula tus logros e inserta las keywords correctas.',
          },
          {
            t: 'Validación de integridad',
            d: 'El sistema rechaza la salida si la IA inventa experiencia que no declaraste.',
          },
        ].map((f) => (
          <div
            key={f.t}
            className="rounded-lg border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <h3 className="font-semibold">{f.t}</h3>
            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{f.d}</p>
          </div>
        ))}
      </section>

      <footer className="p-6 text-center text-xs text-neutral-500">
        Aplyra · arquitectura hexagonal · TypeScript · Fastify · Next.js
      </footer>
    </main>
  );
}
