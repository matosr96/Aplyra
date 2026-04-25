import type { Metadata } from 'next';
import { Roboto } from 'next/font/google';
import { AuthProvider } from '@/contexts/AuthContext';
import './globals.css';

const roboto = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-sans',
  display: 'swap',
});

const robotoDisplay = Roboto({
  subsets: ['latin'],
  weight: ['400', '500', '700', '900'],
  variable: '--font-display',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Aplyra — CV optimizado para ATS',
  description: 'Genera versiones optimizadas de tu CV para cada oferta laboral.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${roboto.variable} ${robotoDisplay.variable}`}>
      <body className="min-h-full bg-surface text-ink antialiased">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
