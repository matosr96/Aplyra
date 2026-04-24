import type { MatchScore } from '../value-objects/MatchScore.js';
import type { CurriculumId } from '../value-objects/CurriculumId.js';
import type { OfertaId } from '../value-objects/OfertaId.js';
import type { Curriculum } from './Curriculum.js';
import type { OfertaTrabajo } from './OfertaTrabajo.js';
import type { CalculadorDeMatch } from '../services/contratos.js';

export type SugerenciasPorSeccion = ReadonlyMap<string, readonly string[]>;

export interface CrearAnalisisMatchInput {
  curriculumId: CurriculumId;
  ofertaId: OfertaId;
  score: MatchScore;
  keywordsEncontradas: string[];
  keywordsFaltantes: string[];
  sugerenciasPorSeccion?: ReadonlyMap<string, readonly string[]>;
  fechaAnalisis?: Date;
}

export class AnalisisMatch {
  readonly curriculumId: CurriculumId;
  readonly ofertaId: OfertaId;
  readonly score: MatchScore;
  readonly keywordsEncontradas: readonly string[];
  readonly keywordsFaltantes: readonly string[];
  readonly sugerenciasPorSeccion: SugerenciasPorSeccion;
  readonly fechaAnalisis: Date;

  private constructor(input: Required<CrearAnalisisMatchInput>) {
    this.curriculumId = input.curriculumId;
    this.ofertaId = input.ofertaId;
    this.score = input.score;
    this.keywordsEncontradas = Object.freeze([...input.keywordsEncontradas]);
    this.keywordsFaltantes = Object.freeze([...input.keywordsFaltantes]);
    this.sugerenciasPorSeccion = input.sugerenciasPorSeccion;
    this.fechaAnalisis = input.fechaAnalisis;
  }

  static crear(input: CrearAnalisisMatchInput): AnalisisMatch {
    return new AnalisisMatch({
      ...input,
      sugerenciasPorSeccion: input.sugerenciasPorSeccion ?? new Map(),
      fechaAnalisis: input.fechaAnalisis ?? new Date(),
    });
  }

  static calcular(
    curriculum: Curriculum,
    oferta: OfertaTrabajo,
    calculador: CalculadorDeMatch,
  ): AnalisisMatch {
    return calculador.calcular(curriculum, oferta);
  }

  esScoreAceptable(): boolean {
    return this.score.esAceptable();
  }
}
