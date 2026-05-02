import { CurriculumInvalidoError } from '../errors/CurriculumInvalidoError.js';
import { CurriculumOptimizadoId } from '../value-objects/CurriculumOptimizadoId.js';
import { Plantilla } from '../value-objects/Plantilla.js';
import type { ContenidoCV } from '../value-objects/ContenidoCV.js';
import type { CurriculumId } from '../value-objects/CurriculumId.js';
import type { MatchScore } from '../value-objects/MatchScore.js';
import type { OfertaId } from '../value-objects/OfertaId.js';
import type { UsuarioId } from '../value-objects/UsuarioId.js';
import type { ValidadorDeIntegridad, ResumenCambios } from '../services/contratos.js';
import type { AnalisisDetalladoPersistido } from './RegistroAnalisisMatch.js';

export interface CrearCurriculumOptimizadoInput {
  curriculumOrigenId: CurriculumId;
  ofertaId: OfertaId;
  usuarioId: UsuarioId;
  contenidoOrigen: ContenidoCV;
  contenidoOptimizado: ContenidoCV;
  scoreOriginal: MatchScore;
  scoreOptimizado: MatchScore;
  plantilla?: Plantilla;
  version?: number;
  analisisDetallado?: AnalisisDetalladoPersistido;
  resumenCambios?: ResumenCambios;
}

export interface ReconstituirCurriculumOptimizadoInput {
  id: CurriculumOptimizadoId;
  curriculumOrigenId: CurriculumId;
  ofertaId: OfertaId;
  usuarioId: UsuarioId;
  plantilla: Plantilla;
  contenidoOptimizado: ContenidoCV;
  scoreOriginal: MatchScore;
  scoreOptimizado: MatchScore;
  version: number;
  fechaGeneracion: Date;
  analisisDetallado?: AnalisisDetalladoPersistido;
  resumenCambios?: ResumenCambios;
}

export class CurriculumOptimizado {
  readonly id: CurriculumOptimizadoId;
  readonly curriculumOrigenId: CurriculumId;
  readonly ofertaId: OfertaId;
  readonly usuarioId: UsuarioId;
  readonly plantilla: Plantilla;
  readonly contenidoOptimizado: ContenidoCV;
  readonly scoreOriginal: MatchScore;
  readonly scoreOptimizado: MatchScore;
  readonly version: number;
  readonly fechaGeneracion: Date;
  readonly analisisDetallado?: AnalisisDetalladoPersistido;
  readonly resumenCambios?: ResumenCambios;

  private constructor(input: ReconstituirCurriculumOptimizadoInput) {
    this.id = input.id;
    this.curriculumOrigenId = input.curriculumOrigenId;
    this.ofertaId = input.ofertaId;
    this.usuarioId = input.usuarioId;
    this.plantilla = input.plantilla;
    this.contenidoOptimizado = input.contenidoOptimizado;
    this.scoreOriginal = input.scoreOriginal;
    this.scoreOptimizado = input.scoreOptimizado;
    this.version = input.version;
    this.fechaGeneracion = input.fechaGeneracion;
    if (input.analisisDetallado) this.analisisDetallado = input.analisisDetallado;
    if (input.resumenCambios) this.resumenCambios = input.resumenCambios;
  }

  static crear(
    input: CrearCurriculumOptimizadoInput,
    validador: ValidadorDeIntegridad,
    ahora: Date = new Date(),
  ): CurriculumOptimizado {
    const resultado = validador.validar(input.contenidoOrigen, input.contenidoOptimizado);
    if (!resultado.valido) {
      throw new CurriculumInvalidoError(resultado.problemas);
    }
    if (input.scoreOptimizado.valor() < input.scoreOriginal.valor()) {
      throw new CurriculumInvalidoError([
        `Score optimizado (${input.scoreOptimizado.valor()}) menor al original (${input.scoreOriginal.valor()}).`,
      ]);
    }
    return new CurriculumOptimizado({
      id: CurriculumOptimizadoId.generar(),
      curriculumOrigenId: input.curriculumOrigenId,
      ofertaId: input.ofertaId,
      usuarioId: input.usuarioId,
      plantilla: input.plantilla ?? Plantilla.defecto(),
      contenidoOptimizado: input.contenidoOptimizado,
      scoreOriginal: input.scoreOriginal,
      scoreOptimizado: input.scoreOptimizado,
      version: input.version ?? 1,
      fechaGeneracion: ahora,
      ...(input.analisisDetallado && { analisisDetallado: input.analisisDetallado }),
      ...(input.resumenCambios && { resumenCambios: input.resumenCambios }),
    });
  }

  static reconstituir(input: ReconstituirCurriculumOptimizadoInput): CurriculumOptimizado {
    return new CurriculumOptimizado(input);
  }

  obtenerMejoraPct(): number {
    const original = this.scoreOriginal.valor();
    if (original === 0) {
      return this.scoreOptimizado.valor() === 0 ? 0 : 100;
    }
    const mejora = ((this.scoreOptimizado.valor() - original) / original) * 100;
    return Math.round(mejora * 100) / 100;
  }
}
