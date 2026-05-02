import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Check } from 'lucide-react';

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

const faqs = [
  {
    q: '¿Cómo garantiza Aplyra que mi CV pase los filtros ATS?',
    a: 'Aplyra analiza la descripción de la oferta e inyecta las palabras clave exactas que los sistemas ATS buscan. Además, usamos formatos de PDF estructurados que son 100% legibles por los escáneres.',
  },
  {
    q: '¿La IA inventará experiencia que no tengo?',
    a: 'No. Nuestro sistema está estrictamente instruido (y validado) para utilizar únicamente los datos de tu Perfil Base. La IA reformula, destaca y adapta, pero nunca alucina datos.',
  },
  {
    q: '¿Qué diferencia hay entre el plan Free y el Pro?',
    a: 'El plan Free te permite probar la plataforma con 1 optimización gratuita al mes. El plan Pro ofrece optimizaciones ilimitadas, generación de PDFs premium, análisis de match avanzado y soporte prioritario.',
  },
];

export default function LandingPage() {
  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-surface">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[480px] bg-hero-glow" />

      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-2">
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

      <section className="mx-auto max-w-5xl px-6 pb-16 pt-16 text-center md:pt-24">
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

      {/* Demo Visual Section */}
      <section className="mx-auto max-w-5xl px-6 pb-20">
        <div className="rounded-2xl border border-ink/10 bg-white/50 p-2 shadow-2xl backdrop-blur-sm sm:p-4">
          <div className="aspect-[16/9] w-full rounded-xl bg-surface-strong/50 overflow-hidden ring-1 ring-ink/5 flex items-center justify-center relative">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand/5 to-transparent"></div>
            {/* Simulamos una captura de pantalla */}
            <div className="text-center p-8">
              <div className="w-16 h-16 bg-white rounded-2xl shadow-sm mx-auto flex items-center justify-center mb-4 ring-1 ring-ink/5">
                <span className="font-display font-bold text-2xl text-brand">A</span>
              </div>
              <p className="text-ink font-medium">Demo interactiva próximamente</p>
              <p className="text-ink-soft text-sm mt-2">
                Observa cómo la IA adapta el CV en tiempo real.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24">
        <div className="grid gap-8 md:grid-cols-3">
          {features.map((f, i) => (
            <article
              key={f.t}
              className="group rounded-2xl border border-ink/5 bg-white p-6 shadow-card transition-all hover:-translate-y-0.5 hover:shadow-card-hover"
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

      {/* Pricing Section */}
      <section className="mx-auto max-w-5xl px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink md:text-4xl">
            Precios simples y transparentes
          </h2>
          <p className="mt-4 text-lg text-ink-soft">
            Invierte en tu carrera y consigue más entrevistas.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
          {/* Free Tier */}
          <div className="rounded-2xl border border-ink/10 bg-white p-8 shadow-sm">
            <h3 className="text-xl font-semibold text-ink">Básico</h3>
            <div className="mt-4 flex items-baseline text-4xl font-extrabold text-ink">
              $0
              <span className="ml-1 text-xl font-medium text-ink-muted">/mes</span>
            </div>
            <p className="mt-4 text-sm text-ink-soft">
              Para probar la plataforma y ver la magia en acción.
            </p>
            <ul className="mt-8 space-y-4">
              <li className="flex gap-3 text-sm text-ink-soft">
                <Check className="h-5 w-5 shrink-0 text-brand" />1 optimización al mes
              </li>
              <li className="flex gap-3 text-sm text-ink-soft">
                <Check className="h-5 w-5 shrink-0 text-brand" />
                Perfil base persistente
              </li>
              <li className="flex gap-3 text-sm text-ink-soft opacity-50">
                <Check className="h-5 w-5 shrink-0 text-ink-muted" />
                Exportación a PDF
              </li>
            </ul>
            <div className="mt-8">
              <Link href="/register">
                <Button className="w-full" variant="outline">
                  Empezar gratis
                </Button>
              </Link>
            </div>
          </div>

          {/* Pro Tier */}
          <div className="rounded-2xl border-2 border-brand bg-brand/[0.02] p-8 shadow-card relative">
            <div className="absolute top-0 right-6 -translate-y-1/2">
              <span className="inline-block rounded-full bg-brand px-3 py-1 text-xs font-semibold uppercase tracking-wider text-white">
                Recomendado
              </span>
            </div>
            <h3 className="text-xl font-semibold text-brand">Aplyra Pro</h3>
            <div className="mt-4 flex items-baseline text-4xl font-extrabold text-ink">
              $9.99
              <span className="ml-1 text-xl font-medium text-ink-muted">/mes</span>
            </div>
            <p className="mt-4 text-sm text-ink-soft">
              El arsenal completo para dominar el proceso de selección.
            </p>
            <ul className="mt-8 space-y-4">
              <li className="flex gap-3 text-sm text-ink-soft">
                <Check className="h-5 w-5 shrink-0 text-brand" />
                Optimizaciones ilimitadas
              </li>
              <li className="flex gap-3 text-sm text-ink-soft">
                <Check className="h-5 w-5 shrink-0 text-brand" />
                Múltiples plantillas premium
              </li>
              <li className="flex gap-3 text-sm text-ink-soft">
                <Check className="h-5 w-5 shrink-0 text-brand" />
                Análisis de Match Avanzado
              </li>
              <li className="flex gap-3 text-sm text-ink-soft">
                <Check className="h-5 w-5 shrink-0 text-brand" />
                Exportación en alta calidad
              </li>
            </ul>
            <div className="mt-8">
              <Link href="/register?plan=pro">
                <Button className="w-full" variant="gold">
                  Suscribirse a Pro
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="mx-auto max-w-3xl px-6 pb-24">
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">
            Preguntas Frecuentes
          </h2>
        </div>
        <div className="space-y-6">
          {faqs.map((faq, i) => (
            <div key={i} className="rounded-xl bg-white p-6 shadow-sm border border-ink/5">
              <h3 className="font-medium text-ink">{faq.q}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{faq.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Legal */}
      <footer className="border-t border-ink/10 bg-white">
        <div className="mx-auto max-w-6xl px-6 py-12 flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="font-display text-xl font-semibold tracking-tight text-ink opacity-80">
              Aplyra
            </span>
          </div>
          <div className="flex gap-6 text-sm text-ink-soft">
            <Link href="#" className="hover:text-ink hover:underline">
              Términos de Servicio
            </Link>
            <Link href="#" className="hover:text-ink hover:underline">
              Privacidad
            </Link>
            <Link href="#" className="hover:text-ink hover:underline">
              Contacto
            </Link>
          </div>
          <div className="text-sm text-ink-muted">
            &copy; {new Date().getFullYear()} Aplyra. Todos los derechos reservados.
          </div>
        </div>
      </footer>
    </main>
  );
}
