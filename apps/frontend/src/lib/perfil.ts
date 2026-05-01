import { api, ApiError } from './api-client';
import type { PerfilDTO } from './types';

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
  return api.request<{ creadoAhora: boolean }>('PUT', '/perfil', { body });
}

export type PerfilImportado = Omit<GuardarPerfilBody, 'titulo'>;

export async function importarPerfilDesdeArchivo(file: File): Promise<PerfilImportado> {
  const formData = new FormData();
  formData.append('file', file);
  return api.postMultipart<PerfilImportado>('/perfil/import', formData);
}
