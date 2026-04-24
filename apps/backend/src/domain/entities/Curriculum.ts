import { ContenidoCV } from '../value-objects/ContenidoCV.js';
import { CurriculumId } from '../value-objects/CurriculumId.js';
import type { Certificacion } from '../value-objects/Certificacion.js';
import type { DatosPersonales } from '../value-objects/DatosPersonales.js';
import type { Educacion } from '../value-objects/Educacion.js';
import type { Experiencia } from '../value-objects/Experiencia.js';
import type { Habilidad } from '../value-objects/Habilidad.js';
import type { Idioma } from '../value-objects/Idioma.js';
import type { UsuarioId } from '../value-objects/UsuarioId.js';

const MIN_LONGITUD_TITULO = 3;

export interface ContenidoCurriculumInput {
  datosPersonales: DatosPersonales;
  experiencias: Experiencia[];
  educacion: Educacion[];
  habilidades: Habilidad[];
  idiomas: Idioma[];
  certificaciones: Certificacion[];
}

export interface CrearCurriculumInput extends ContenidoCurriculumInput {
  titulo: string;
}

export interface ReconstituirCurriculumInput extends CrearCurriculumInput {
  id: CurriculumId;
  usuarioId: UsuarioId;
  fechaCreacion: Date;
  fechaUltimaActualizacion: Date;
}

export interface ResultadoValidacion {
  valido: boolean;
  problemas: readonly string[];
}

export class Curriculum {
  readonly id: CurriculumId;
  readonly usuarioId: UsuarioId;
  readonly fechaCreacion: Date;
  private _titulo: string;
  private _contenido: ContenidoCV;
  private _experiencias: Experiencia[];
  private _fechaUltimaActualizacion: Date;

  private constructor(input: ReconstituirCurriculumInput) {
    this.id = input.id;
    this.usuarioId = input.usuarioId;
    this._titulo = input.titulo;
    this._experiencias = [...input.experiencias];
    this._contenido = ContenidoCV.crear({
      datosPersonales: input.datosPersonales,
      experiencias: this._experiencias,
      educacion: input.educacion,
      habilidades: input.habilidades,
      idiomas: input.idiomas,
      certificaciones: input.certificaciones,
    });
    this.fechaCreacion = input.fechaCreacion;
    this._fechaUltimaActualizacion = input.fechaUltimaActualizacion;
  }

  static crearManual(
    input: CrearCurriculumInput,
    usuarioId: UsuarioId,
    ahora: Date = new Date(),
  ): Curriculum {
    return Curriculum.construir(input, usuarioId, ahora);
  }

  static crearDesdeParser(
    datosExtraidos: CrearCurriculumInput,
    usuarioId: UsuarioId,
    ahora: Date = new Date(),
  ): Curriculum {
    return Curriculum.construir(datosExtraidos, usuarioId, ahora);
  }

  static reconstituir(input: ReconstituirCurriculumInput): Curriculum {
    Curriculum.validarTitulo(input.titulo);
    return new Curriculum(input);
  }

  private static construir(
    input: CrearCurriculumInput,
    usuarioId: UsuarioId,
    ahora: Date,
  ): Curriculum {
    Curriculum.validarTitulo(input.titulo);
    return new Curriculum({
      ...input,
      titulo: input.titulo.trim(),
      id: CurriculumId.generar(),
      usuarioId,
      fechaCreacion: ahora,
      fechaUltimaActualizacion: ahora,
    });
  }

  private static validarTitulo(titulo: string): void {
    if (!titulo || titulo.trim().length < MIN_LONGITUD_TITULO) {
      throw new Error(`Título debe tener al menos ${MIN_LONGITUD_TITULO} caracteres.`);
    }
  }

  private rehacerContenido(): void {
    this._contenido = ContenidoCV.crear({
      datosPersonales: this._contenido.datosPersonales,
      experiencias: this._experiencias,
      educacion: [...this._contenido.educacion],
      habilidades: [...this._contenido.habilidades],
      idiomas: [...this._contenido.idiomas],
      certificaciones: [...this._contenido.certificaciones],
    });
  }

  get titulo(): string {
    return this._titulo;
  }

  get contenido(): ContenidoCV {
    return this._contenido;
  }

  get datosPersonales(): DatosPersonales {
    return this._contenido.datosPersonales;
  }

  get experiencias(): readonly Experiencia[] {
    return this._contenido.experiencias;
  }

  get educacion(): readonly Educacion[] {
    return this._contenido.educacion;
  }

  get habilidades(): readonly Habilidad[] {
    return this._contenido.habilidades;
  }

  get idiomas(): readonly Idioma[] {
    return this._contenido.idiomas;
  }

  get certificaciones(): readonly Certificacion[] {
    return this._contenido.certificaciones;
  }

  get fechaUltimaActualizacion(): Date {
    return this._fechaUltimaActualizacion;
  }

  agregarExperiencia(exp: Experiencia, ahora: Date = new Date()): void {
    this._experiencias.push(exp);
    this.rehacerContenido();
    this._fechaUltimaActualizacion = ahora;
  }

  obtenerTextoCompleto(): string {
    return `${this._titulo} ${this._contenido.obtenerTextoCompleto()}`;
  }

  validarCompletitud(): ResultadoValidacion {
    const problemas: string[] = [];
    if (this._contenido.experiencias.length === 0 && this._contenido.educacion.length === 0) {
      problemas.push('Debe tener al menos una experiencia o una educación.');
    }
    return { valido: problemas.length === 0, problemas };
  }
}
