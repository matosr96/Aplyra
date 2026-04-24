'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, ApiError } from '@/lib/api-client';

export interface UsuarioAutenticado {
  id: string;
  email: string;
  nombre: string;
}

interface AuthState {
  usuario: UsuarioAutenticado | null;
  cargando: boolean;
  iniciarSesion(email: string, password: string): Promise<void>;
  iniciarSesionConGoogle(idToken: string): Promise<void>;
  registrar(email: string, nombre: string, password: string): Promise<void>;
  cerrarSesion(): void;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [cargando, setCargando] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = api.obtenerToken();
    if (!token) {
      setCargando(false);
      return;
    }
    api
      .get<UsuarioAutenticado>('/auth/me')
      .then(setUsuario)
      .catch(() => {
        api.guardarToken(null);
        setUsuario(null);
      })
      .finally(() => setCargando(false));
  }, []);

  const iniciarSesion = useCallback(async (email: string, password: string) => {
    const out = await api.post<{ token: string; usuario: UsuarioAutenticado }>(
      '/auth/login',
      { email, password },
      false,
    );
    api.guardarToken(out.token);
    setUsuario(out.usuario);
  }, []);

  const iniciarSesionConGoogle = useCallback(async (idToken: string) => {
    const out = await api.post<{ token: string; usuario: UsuarioAutenticado }>(
      '/auth/google',
      { idToken },
      false,
    );
    api.guardarToken(out.token);
    setUsuario(out.usuario);
  }, []);

  const registrar = useCallback(
    async (email: string, nombre: string, password: string) => {
      try {
        await api.post('/auth/register', { email, nombre, password }, false);
      } catch (err) {
        if (err instanceof ApiError) throw err;
      }
      await iniciarSesion(email, password);
    },
    [iniciarSesion],
  );

  const cerrarSesion = useCallback(() => {
    api.guardarToken(null);
    setUsuario(null);
    router.push('/login');
  }, [router]);

  const value = useMemo<AuthState>(
    () => ({
      usuario,
      cargando,
      iniciarSesion,
      iniciarSesionConGoogle,
      registrar,
      cerrarSesion,
    }),
    [usuario, cargando, iniciarSesion, iniciarSesionConGoogle, registrar, cerrarSesion],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
