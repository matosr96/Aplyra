export const NIVELES_HABILIDAD = ['basico', 'intermedio', 'avanzado', 'experto'] as const;
export type NivelHabilidad = (typeof NIVELES_HABILIDAD)[number];

export class Habilidad {
  readonly nombre: string;
  readonly nivel: NivelHabilidad;

  private constructor(nombre: string, nivel: NivelHabilidad) {
    this.nombre = nombre;
    this.nivel = nivel;
  }

  static crear(nombre: string, nivel: NivelHabilidad): Habilidad {
    const nombreLimpio = nombre?.trim();
    if (!nombreLimpio) {
      throw new Error('Habilidad: nombre es obligatorio.');
    }
    if (!NIVELES_HABILIDAD.includes(nivel)) {
      throw new Error(`Habilidad: nivel inválido "${nivel}".`);
    }
    return new Habilidad(nombreLimpio, nivel);
  }

  mismaIdentidad(otra: Habilidad): boolean {
    return this.nombre.toLowerCase() === otra.nombre.toLowerCase();
  }
}
