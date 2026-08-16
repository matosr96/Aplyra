import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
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
  registrar(email: string, nombre: string, password: string): Promise<void>;
  cerrarSesion(): Promise<void>;
}

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioAutenticado | null>(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    let activo = true;
    (async () => {
      const token = await api.obtenerToken();
      if (!token) {
        if (activo) setCargando(false);
        return;
      }
      try {
        const u = await api.get<UsuarioAutenticado>('/auth/me');
        if (activo) setUsuario(u);
      } catch {
        await api.guardarToken(null);
        if (activo) setUsuario(null);
      } finally {
        if (activo) setCargando(false);
      }
    })();
    return () => {
      activo = false;
    };
  }, []);

  const iniciarSesion = useCallback(async (email: string, password: string) => {
    const out = await api.post<{ token: string; usuario: UsuarioAutenticado }>(
      '/auth/login',
      { email, password },
      false,
    );
    await api.guardarToken(out.token);
    setUsuario(out.usuario);
  }, []);

  const registrar = useCallback(
    async (email: string, nombre: string, password: string) => {
      try {
        await api.post('/auth/register', { email, nombre, password }, false);
      } catch (err) {
        // Si ya existe, dejamos que el login falle con mensaje claro
        if (!(err instanceof ApiError)) throw err;
        if (err.codigo !== 'EMAIL_YA_REGISTRADO') throw err;
      }
      await iniciarSesion(email, password);
    },
    [iniciarSesion],
  );

  const cerrarSesion = useCallback(async () => {
    await api.guardarToken(null);
    setUsuario(null);
  }, []);

  const value = useMemo<AuthState>(
    () => ({ usuario, cargando, iniciarSesion, registrar, cerrarSesion }),
    [usuario, cargando, iniciarSesion, registrar, cerrarSesion],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
