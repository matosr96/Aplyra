import type { AnalisisMatchIAResultado } from '../../application/ports/AnalizadorMatchIA.js';

interface CrudoAnalisis {
  score?: unknown;
  keywordsEncontradas?: unknown;
  keywordsFaltantes?: unknown;
  sugerenciasPorSeccion?: unknown;
}

const SECCIONES_VALIDAS = new Set(['habilidades', 'experiencia', 'educacion', 'datosPersonales']);
const MAX_SUGERENCIAS_POR_SECCION = 5;
const MAX_LONGITUD_SUGERENCIA = 200;

function texto(valor: unknown): string {
  return typeof valor === 'string' ? valor.trim() : '';
}

function arrTexto(valor: unknown): string[] {
  if (!Array.isArray(valor)) return [];
  return valor.map((x) => texto(x)).filter((x) => x.length > 0);
}

function scoreValido(valor: unknown): number {
  const n = typeof valor === 'number' ? valor : Number(valor);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(100, Math.round(n)));
}

function sugerencias(valor: unknown): Map<string, readonly string[]> {
  const out = new Map<string, readonly string[]>();
  if (!valor || typeof valor !== 'object') return out;
  for (const [seccion, lista] of Object.entries(valor as Record<string, unknown>)) {
    if (!SECCIONES_VALIDAS.has(seccion)) continue;
    const limpias = arrTexto(lista)
      .map((s) => (s.length > MAX_LONGITUD_SUGERENCIA ? s.slice(0, MAX_LONGITUD_SUGERENCIA) : s))
      .slice(0, MAX_SUGERENCIAS_POR_SECCION);
    if (limpias.length > 0) out.set(seccion, Object.freeze(limpias));
  }
  return out;
}

export const AnalisisMatchIACodec = {
  fromJSON(json: unknown): AnalisisMatchIAResultado {
    const data = (json ?? {}) as CrudoAnalisis;
    return {
      score: scoreValido(data.score),
      keywordsEncontradas: Object.freeze(arrTexto(data.keywordsEncontradas)),
      keywordsFaltantes: Object.freeze(arrTexto(data.keywordsFaltantes)),
      sugerenciasPorSeccion: sugerencias(data.sugerenciasPorSeccion),
    };
  },
};
