import { api } from './api-client';

export async function descargarPDFOptimizado(curriculumOptimizadoId: string): Promise<void> {
  const blob = await api.getBlob(`/optimizar/${curriculumOptimizadoId}/pdf`);
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `cv-optimizado-${curriculumOptimizadoId.slice(0, 8)}.pdf`;
  link.click();
  window.URL.revokeObjectURL(url);
}
