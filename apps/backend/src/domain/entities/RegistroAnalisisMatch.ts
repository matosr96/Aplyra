import { RegistroAnalisisMatchId } from '../value-objects/RegistroAnalisisMatchId.js';
import type { CurriculumId } from '../value-objects/CurriculumId.js';
import type { OfertaId } from '../value-objects/OfertaId.js';
import type { UsuarioId } from '../value-objects/UsuarioId.js';

export interface AnalisisBasePersistido {
  readonly score: number;
  readonly keywordsEncontradas: readonly string[];
  readonly keywordsFaltantes: readonly string[];
  readonly sugerenciasPorSeccion: Record<string, readonly string[]>;
}

export interface AnalisisDetalladoPersistido {
  readonly veredicto: {
    readonly nivelEncaje: string;
    readonly recomendacion: string;
    readonly razonBreve: string;
  };
  readonly resumenEjecutivo: string;
  readonly alineacionSeniority: {
    readonly nivelDetectadoCV: string;
    readonly nivelRequeridoOferta: string;
    readonly brecha: string;
  };
  readonly fortalezasClave: ReadonlyArray<{
    readonly titulo: string;
    readonly evidenciaCV: string;
    readonly porQueImporta: string;
  }>;
  readonly brechasCriticas: ReadonlyArray<{
    readonly titulo: string;
    readonly severidad: string;
    readonly impacto: string;
    readonly comoMitigar: string;
  }>;
  readonly riesgosATS: ReadonlyArray<{
    readonly tipo: string;
    readonly descripcion: string;
    readonly correccion: string;
  }>;
  readonly planDeAccion: ReadonlyArray<{
    readonly orden: number;
    readonly accion: string;
    readonly seccionCV: string;
    readonly impacto: string;
    readonly esfuerzo: string;
  }>;
  readonly skillsTransferibles: ReadonlyArray<{
    readonly skill: string;
    readonly aprovechamiento: string;
  }>;
  readonly preguntasEntrevistaProbables: readonly string[];
  readonly ganchoNarrativo: string;
}

export interface CrearRegistroAnalisisMatchInput {
  usuarioId: UsuarioId;
  curriculumId: CurriculumId;
  hashCV: string;
  ofertaIdOriginal: OfertaId;
  tituloOferta: string;
  keywordsOferta: readonly string[];
  analisisBase: AnalisisBasePersistido;
  analisisDetallado: AnalisisDetalladoPersistido;
}

export interface ReconstituirRegistroAnalisisMatchInput extends CrearRegistroAnalisisMatchInput {
  id: RegistroAnalisisMatchId;
  fechaCreacion: Date;
  fechaUltimoUso: Date;
  conteoReusos: number;
}

export class RegistroAnalisisMatch {
  readonly id: RegistroAnalisisMatchId;
  readonly usuarioId: UsuarioId;
  readonly curriculumId: CurriculumId;
  readonly hashCV: string;
  readonly ofertaIdOriginal: OfertaId;
  readonly tituloOferta: string;
  readonly keywordsOferta: readonly string[];
  readonly analisisBase: AnalisisBasePersistido;
  readonly analisisDetallado: AnalisisDetalladoPersistido;
  readonly fechaCreacion: Date;
  private _fechaUltimoUso: Date;
  private _conteoReusos: number;

  private constructor(input: ReconstituirRegistroAnalisisMatchInput) {
    this.id = input.id;
    this.usuarioId = input.usuarioId;
    this.curriculumId = input.curriculumId;
    this.hashCV = input.hashCV;
    this.ofertaIdOriginal = input.ofertaIdOriginal;
    this.tituloOferta = input.tituloOferta;
    this.keywordsOferta = input.keywordsOferta;
    this.analisisBase = input.analisisBase;
    this.analisisDetallado = input.analisisDetallado;
    this.fechaCreacion = input.fechaCreacion;
    this._fechaUltimoUso = input.fechaUltimoUso;
    this._conteoReusos = input.conteoReusos;
  }

  get fechaUltimoUso(): Date {
    return this._fechaUltimoUso;
  }

  get conteoReusos(): number {
    return this._conteoReusos;
  }

  edadEnDias(ahora: Date = new Date()): number {
    const ms = ahora.getTime() - this.fechaCreacion.getTime();
    return Math.floor(ms / (1000 * 60 * 60 * 24));
  }

  registrarReuso(ahora: Date = new Date()): void {
    this._fechaUltimoUso = ahora;
    this._conteoReusos += 1;
  }

  static crear(
    input: CrearRegistroAnalisisMatchInput,
    ahora: Date = new Date(),
  ): RegistroAnalisisMatch {
    return new RegistroAnalisisMatch({
      ...input,
      id: RegistroAnalisisMatchId.generar(),
      fechaCreacion: ahora,
      fechaUltimoUso: ahora,
      conteoReusos: 0,
    });
  }

  static reconstituir(input: ReconstituirRegistroAnalisisMatchInput): RegistroAnalisisMatch {
    return new RegistroAnalisisMatch(input);
  }
}
