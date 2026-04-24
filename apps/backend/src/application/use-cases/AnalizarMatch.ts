import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { CurriculumId } from '../../domain/value-objects/CurriculumId.js';
import { OfertaId } from '../../domain/value-objects/OfertaId.js';
import { NoAutorizadoError } from '../../domain/errors/NoAutorizadoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { CalculadorDeMatch } from '../../domain/services/contratos.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';

export interface AnalizarMatchInput {
  usuarioId: string;
  curriculumId: string;
  ofertaId: string;
}

export interface AnalizarMatchOutput {
  score: number;
  keywordsEncontradas: readonly string[];
  keywordsFaltantes: readonly string[];
  sugerenciasPorSeccion: Record<string, readonly string[]>;
}

export class AnalizarMatch {
  constructor(
    private readonly curriculums: CurriculumRepository,
    private readonly ofertas: OfertaTrabajoRepository,
    private readonly calculador: CalculadorDeMatch,
  ) {}

  async ejecutar(input: AnalizarMatchInput): Promise<AnalizarMatchOutput> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const cv = await this.curriculums.buscarPorId(CurriculumId.desdeString(input.curriculumId));
    if (!cv) throw new CurriculumNoEncontradoError(input.curriculumId);
    if (!cv.usuarioId.equals(usuarioId)) throw new NoAutorizadoError();

    const oferta = await this.ofertas.buscarPorId(OfertaId.desdeString(input.ofertaId));
    if (!oferta) throw new CurriculumNoEncontradoError(input.ofertaId);
    if (!oferta.usuarioId.equals(usuarioId)) throw new NoAutorizadoError();

    const analisis = this.calculador.calcular(cv, oferta);
    return {
      score: analisis.score.valor(),
      keywordsEncontradas: analisis.keywordsEncontradas,
      keywordsFaltantes: analisis.keywordsFaltantes,
      sugerenciasPorSeccion: Object.fromEntries(analisis.sugerenciasPorSeccion),
    };
  }
}
