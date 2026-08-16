import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const TOKEN_KEY = 'aplyra:token';

// process.env.EXPO_PUBLIC_* es inyectado por Metro en tiempo de bundling.
// Casteamos vía globalThis para evitar depender de @types/node en RN.
function leerEnv(nombre: string): string | undefined {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  return proc?.env?.[nombre];
}

function resolverApiUrl(): string {
  const fromEnv = leerEnv('EXPO_PUBLIC_API_URL');
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const fromExtra = (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;
  return fromExtra ?? 'http://localhost:8080/api/v1';
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly codigo: string,
    mensaje: string,
  ) {
    super(mensaje);
    this.name = 'ApiError';
  }
}

interface ErrorBody {
  error?: { codigo?: string; mensaje?: string };
}

async function leerToken(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

async function escribirToken(token: string | null): Promise<void> {
  if (token) await AsyncStorage.setItem(TOKEN_KEY, token);
  else await AsyncStorage.removeItem(TOKEN_KEY);
}

async function pedir<T>(
  ruta: string,
  opciones: RequestInit & { auth?: boolean } = {},
): Promise<T> {
  const { auth = true, headers, ...resto } = opciones;
  const finalHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((headers as Record<string, string>) ?? {}),
  };
  if (auth) {
    const token = await leerToken();
    if (token) finalHeaders.Authorization = `Bearer ${token}`;
  }
  const respuesta = await fetch(`${resolverApiUrl()}${ruta}`, {
    ...resto,
    headers: finalHeaders,
  });
  if (!respuesta.ok) {
    let codigo = 'ERROR_DESCONOCIDO';
    let mensaje = `HTTP ${respuesta.status}`;
    try {
      const cuerpo = (await respuesta.json()) as ErrorBody;
      if (cuerpo.error?.codigo) codigo = cuerpo.error.codigo;
      if (cuerpo.error?.mensaje) mensaje = cuerpo.error.mensaje;
    } catch {
      // body no es JSON; mantener mensaje genérico
    }
    throw new ApiError(respuesta.status, codigo, mensaje);
  }
  if (respuesta.status === 204) return undefined as T;
  return (await respuesta.json()) as T;
}

export const api = {
  get: <T>(ruta: string) => pedir<T>(ruta, { method: 'GET' }),
  post: <T>(ruta: string, body: unknown, auth = true) =>
    pedir<T>(ruta, { method: 'POST', body: JSON.stringify(body), auth }),
  put: <T>(ruta: string, body: unknown) =>
    pedir<T>(ruta, { method: 'PUT', body: JSON.stringify(body) }),
  delete: <T>(ruta: string) => pedir<T>(ruta, { method: 'DELETE' }),
  obtenerToken: leerToken,
  guardarToken: escribirToken,
};
