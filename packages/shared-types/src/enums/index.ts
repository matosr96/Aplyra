export const NivelHabilidad = {
  BASICO: 'basico',
  INTERMEDIO: 'intermedio',
  AVANZADO: 'avanzado',
  EXPERTO: 'experto',
} as const;
export type NivelHabilidad = (typeof NivelHabilidad)[keyof typeof NivelHabilidad];

export const NivelIdioma = {
  A1: 'A1',
  A2: 'A2',
  B1: 'B1',
  B2: 'B2',
  C1: 'C1',
  C2: 'C2',
  NATIVO: 'nativo',
} as const;
export type NivelIdioma = (typeof NivelIdioma)[keyof typeof NivelIdioma];
