import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';
import { api, ApiError } from './api-client';
import type { PerfilDTO } from './types';

const TOKEN_KEY = 'aplyra:token';

function resolverApiUrl(): string {
  const proc = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process;
  const fromEnv = proc?.env?.['EXPO_PUBLIC_API_URL'];
  if (fromEnv && fromEnv.length > 0) return fromEnv;
  const fromExtra = (Constants.expoConfig?.extra as { apiUrl?: string } | undefined)?.apiUrl;
  return fromExtra ?? 'http://localhost:8080/api/v1';
}

export async function obtenerPerfil(): Promise<PerfilDTO | null> {
  try {
    return await api.get<PerfilDTO>('/perfil');
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return null;
    throw err;
  }
}

export interface GuardarPerfilBody {
  titulo: string;
  datosPersonales: PerfilDTO['datosPersonales'];
  experiencias: PerfilDTO['experiencias'];
  educacion: PerfilDTO['educacion'];
  habilidades: PerfilDTO['habilidades'];
  idiomas: PerfilDTO['idiomas'];
  certificaciones: PerfilDTO['certificaciones'];
}

export async function guardarPerfil(body: GuardarPerfilBody): Promise<{ creadoAhora: boolean }> {
  return api.put<{ creadoAhora: boolean }>('/perfil', body);
}

export type PerfilImportado = Omit<GuardarPerfilBody, 'titulo'>;

/**
 * Sube un PDF/DOCX al endpoint /perfil/import. Usa FormData de React Native
 * con la forma {uri, name, type} que fetch implementa nativamente.
 */
export async function importarPerfilDesdeArchivo(file: {
  uri: string;
  name: string;
  mimeType: string;
}): Promise<PerfilImportado> {
  const token = await AsyncStorage.getItem(TOKEN_KEY);
  const form = new FormData();
  // @ts-expect-error RN acepta {uri,name,type} aunque no esté en el tipo lib.dom
  form.append('file', { uri: file.uri, name: file.name, type: file.mimeType });

  const init: RequestInit = { method: 'POST', body: form };
  if (token) init.headers = { Authorization: `Bearer ${token}` };
  const res = await fetch(`${resolverApiUrl()}/perfil/import`, init);
  if (!res.ok) {
    let mensaje = `HTTP ${res.status}`;
    try {
      const body = (await res.json()) as { error?: { mensaje?: string } };
      if (body.error?.mensaje) mensaje = body.error.mensaje;
    } catch {
      // mantener mensaje genérico
    }
    throw new Error(mensaje);
  }
  return (await res.json()) as PerfilImportado;
}
