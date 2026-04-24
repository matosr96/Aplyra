import Link from 'next/link';
import { Button } from '@/components/ui/button';

const features = [
  {
    t: 'Análisis de match',
    d: 'Calculamos el score entre tu CV y la oferta antes de gastar un crédito de optimización.',
  },
  {
    t: 'Optimización con IA',
    d: 'OpenAI o Gemini reformula tus logros e inserta las palabras clave correctas.',
  },
  {
    t: 'Veracidad garantizada',
    d: 'El sistema rechaza la salida si la IA inventa experiencia que no declaraste.',
  },
];

export default function LandingPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-surface">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-hero-glow" />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-sm font-bold text-white shadow-sm">
            A
          </span>
          <span className="font-display text-2xl font-semibold tracking-tight text-ink">
            Aplyra
          </span>
        </Link>
        <div className="flex items-center gap-2">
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

      <section className="mx-auto max-w-5xl px-6 pb-20 pt-16 text-center md:pt-24">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold/30 bg-gold/10 px-3.5 py-1 text-xs font-medium uppercase tracking-wider text-gold-deep">
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          Nuevo · optimización con IA
        </span>
        <h1 className="font-display text-5xl font-semibold leading-[1.05] tracking-tight text-ink md:text-6xl lg:text-7xl">
          Tu CV, optimizado para
          <span className="text-brand"> cada oferta.</span>
          <br />
          <span className="italic text-ink-soft">Sin inventar nada.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-ink-soft md:text-xl">
          Aplyra analiza la oferta laboral, encuentra las palabras clave que busca el ATS y
          reescribe tu CV manteniendo siempre la veracidad de tu experiencia.
        </p>
        <div className="mt-10 flex items-center justify-center gap-3">
          <Link href="/register">
            <Button size="lg">Empezar gratis</Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              Ya tengo cuenta
            </Button>
          </Link>
        </div>
        <p className="mt-6 text-sm text-ink-muted">
          1 optimización gratis al mes · sin tarjeta de crédito
        </p>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-6 md:grid-cols-3">
          {features.map((f, i) => (
            <article
              key={f.t}
              className="group rounded-2xl border border-ink/5 bg-white p-7 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
            >
              <div className="mb-4 grid h-10 w-10 place-items-center rounded-lg bg-brand/10 font-display text-lg font-semibold text-brand-deep">
                {i + 1}
              </div>
              <h3 className="font-display text-lg font-semibold text-ink">{f.t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{f.d}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="border-t border-ink/5 py-8">
        <p className="mx-auto max-w-6xl px-6 text-center text-xs text-ink-muted">
          Aplyra · arquitectura hexagonal · TypeScript · Fastify · Next.js
        </p>
      </footer>
    </main>
  );
}
