import { AuthGate } from '@/components/layout/AuthGate';

export default function OnboardingLayout({ children }: { children: React.ReactNode }) {
  return <AuthGate requierePerfil={false}>{children}</AuthGate>;
}
