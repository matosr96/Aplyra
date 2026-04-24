import type { Certificacion } from './Certificacion.js';
import type { DatosPersonales } from './DatosPersonales.js';
import type { Educacion } from './Educacion.js';
import type { Experiencia } from './Experiencia.js';
import type { Habilidad } from './Habilidad.js';
import type { Idioma } from './Idioma.js';

export interface ContenidoCVInput {
  datosPersonales: DatosPersonales;
  experiencias: Experiencia[];
  educacion: Educacion[];
  habilidades: Habilidad[];
  idiomas: Idioma[];
  certificaciones: Certificacion[];
}

export class ContenidoCV {
  readonly datosPersonales: DatosPersonales;
  readonly experiencias: readonly Experiencia[];
  readonly educacion: readonly Educacion[];
  readonly habilidades: readonly Habilidad[];
  readonly idiomas: readonly Idioma[];
  readonly certificaciones: readonly Certificacion[];

  private constructor(input: ContenidoCVInput) {
    this.datosPersonales = input.datosPersonales;
    this.experiencias = Object.freeze([...input.experiencias]);
    this.educacion = Object.freeze([...input.educacion]);
    this.habilidades = Object.freeze([...input.habilidades]);
    this.idiomas = Object.freeze([...input.idiomas]);
    this.certificaciones = Object.freeze([...input.certificaciones]);
  }

  static crear(input: ContenidoCVInput): ContenidoCV {
    return new ContenidoCV(input);
  }

  obtenerTextoCompleto(): string {
    return [
      this.datosPersonales.obtenerTextoCompleto(),
      ...this.experiencias.map((e) => e.obtenerTextoCompleto()),
      ...this.educacion.map((e) => e.obtenerTextoCompleto()),
      ...this.habilidades.map((h) => h.nombre),
      ...this.idiomas.map((i) => i.nombre),
      ...this.certificaciones.map((c) => `${c.nombre} ${c.emisor}`),
    ].join(' ');
  }
}
