export const NIVELES_IDIOMA = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'nativo'] as const;
export type NivelIdioma = (typeof NIVELES_IDIOMA)[number];

export class Idioma {
  readonly nombre: string;
  readonly nivel: NivelIdioma;

  private constructor(nombre: string, nivel: NivelIdioma) {
    this.nombre = nombre;
    this.nivel = nivel;
  }

  static crear(nombre: string, nivel: NivelIdioma): Idioma {
    const nombreLimpio = nombre?.trim();
    if (!nombreLimpio) {
      throw new Error('Idioma: nombre es obligatorio.');
    }
    if (!NIVELES_IDIOMA.includes(nivel)) {
      throw new Error(`Idioma: nivel inválido "${nivel}".`);
    }
    return new Idioma(nombreLimpio, nivel);
  }
}
