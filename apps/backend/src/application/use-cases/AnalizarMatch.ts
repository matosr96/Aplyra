import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { OfertaId } from '../../domain/value-objects/OfertaId.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
import type { CalculadorDeMatch } from '../../domain/services/contratos.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';

export interface AnalizarMatchInput {
  usuarioId: string;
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
    const cv = (await this.curriculums.listarPorUsuario(usuarioId))[0];
    if (!cv) throw new CurriculumNoEncontradoError(input.usuarioId);

    const oferta = asegurarPropietario(
      await this.ofertas.buscarPorId(OfertaId.desdeString(input.ofertaId)),
      usuarioId,
      () => new CurriculumNoEncontradoError(input.ofertaId),
    );

    const analisis = this.calculador.calcular(cv, oferta);
    return {
      score: analisis.score.valor(),
      keywordsEncontradas: analisis.keywordsEncontradas,
      keywordsFaltantes: analisis.keywordsFaltantes,
      sugerenciasPorSeccion: Object.fromEntries(analisis.sugerenciasPorSeccion),
    };
  }
}
