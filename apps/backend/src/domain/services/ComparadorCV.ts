import type { ContenidoCV } from '../value-objects/ContenidoCV.js';

export interface ResumenCambios {
  logrosReformulados: number;
  totalLogros: number;
  keywordsInsertadas: readonly string[];
  habilidadesReordenadas: boolean;
  habilidadesEliminadas: number;
  seccionesEditadas: readonly string[];
}

function normalizar(texto: string): string {
  return texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();
}

function tokens(texto: string): Set<string> {
  return new Set(
    normalizar(texto)
      .split(/[^a-z0-9.+#-]+/)
      .filter((t) => t.length >= 3),
  );
}

export class ComparadorCV {
  resumir(
    origen: ContenidoCV,
    optimizado: ContenidoCV,
    keywordsObjetivo: readonly string[],
  ): ResumenCambios {
    const seccionesEditadas = new Set<string>();

    let logrosReformulados = 0;
    let totalLogros = 0;
    for (const expOpt of optimizado.experiencias) {
      const expOrigen = origen.experiencias.find((o) => o.mismaIdentidad(expOpt));
      if (!expOrigen) continue;
      totalLogros += Math.max(expOpt.logros.length, expOrigen.logros.length);
      const logrosOrigenNorm = expOrigen.logros.map(normalizar);
      for (const logroOpt of expOpt.logros) {
        if (!logrosOrigenNorm.includes(normalizar(logroOpt))) {
          logrosReformulados++;
          seccionesEditadas.add('experiencia');
        }
      }
    }

    const tokensOrigen = tokens(
      origen.experiencias
        .flatMap((e) => e.logros)
        .concat(origen.habilidades.map((h) => h.nombre))
        .join(' '),
    );
    const tokensOptimizado = tokens(
      optimizado.experiencias
        .flatMap((e) => e.logros)
        .concat(optimizado.habilidades.map((h) => h.nombre))
        .join(' '),
    );
    const keywordsInsertadas = keywordsObjetivo.filter((kw) => {
      const norm = normalizar(kw);
      if (!norm || norm.length < 3) return false;
      return tokensOptimizado.has(norm) && !tokensOrigen.has(norm);
    });
    if (keywordsInsertadas.length > 0) seccionesEditadas.add('experiencia');

    const skillsOrigen = origen.habilidades.map((h) => normalizar(h.nombre));
    const skillsOptimizado = optimizado.habilidades.map((h) => normalizar(h.nombre));
    const habilidadesReordenadas =
      skillsOrigen.length === skillsOptimizado.length &&
      skillsOrigen.every((s) => skillsOptimizado.includes(s)) &&
      skillsOrigen.some((s, i) => s !== skillsOptimizado[i]);
    const habilidadesEliminadas = Math.max(0, skillsOrigen.length - skillsOptimizado.length);
    if (habilidadesReordenadas || habilidadesEliminadas > 0) {
      seccionesEditadas.add('habilidades');
    }

    return {
      logrosReformulados,
      totalLogros,
      keywordsInsertadas,
      habilidadesReordenadas,
      habilidadesEliminadas,
      seccionesEditadas: Array.from(seccionesEditadas),
    };
  }
}
