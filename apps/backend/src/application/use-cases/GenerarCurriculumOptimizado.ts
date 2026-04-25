import { ContenidoCV } from '../../domain/value-objects/ContenidoCV.js';
import { CurriculumOptimizado } from '../../domain/entities/CurriculumOptimizado.js';
import { CurriculumNoEncontradoError } from '../../domain/errors/CurriculumNoEncontradoError.js';
import { LimiteUsoExcedidoError } from '../../domain/errors/LimiteUsoExcedidoError.js';
import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import { CurriculumId } from '../../domain/value-objects/CurriculumId.js';
import { OfertaId } from '../../domain/value-objects/OfertaId.js';
import { Plantilla } from '../../domain/value-objects/Plantilla.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import { asegurarPropietario } from '../policies/autorizar.js';
import type { CalculadorMatch } from '../../domain/services/CalculadorMatch.js';
import type { ValidadorDeIntegridad } from '../../domain/services/contratos.js';
import type { AIProvider, IdiomaCV } from '../ports/AIProvider.js';
import type { CurriculumOptimizadoRepository } from '../ports/CurriculumOptimizadoRepository.js';
import type { CurriculumRepository } from '../ports/CurriculumRepository.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface GenerarCurriculumOptimizadoInput {
  usuarioId: string;
  curriculumId: string;
  ofertaId: string;
  idioma?: IdiomaCV;
  plantilla?: string;
}

export interface GenerarCurriculumOptimizadoOutput {
  curriculumOptimizadoId: string;
  scoreOriginal: number;
  scoreOptimizado: number;
  mejoraPct: number;
  plantilla: string;
  fechaGeneracion: string;
}

export class GenerarCurriculumOptimizado {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly curriculums: CurriculumRepository,
    private readonly ofertas: OfertaTrabajoRepository,
    private readonly optimizados: CurriculumOptimizadoRepository,
    private readonly ai: AIProvider,
    private readonly calculador: CalculadorMatch,
    private readonly validador: ValidadorDeIntegridad,
  ) {}

  async ejecutar(
    input: GenerarCurriculumOptimizadoInput,
  ): Promise<GenerarCurriculumOptimizadoOutput> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) throw new UsuarioNoEncontradoError(input.usuarioId);
    if (!usuario.puedeGenerarOptimizacion()) {
      throw new LimiteUsoExcedidoError(usuario.usosMesActual, usuario.limiteUsoMensual);
    }

    const cv = asegurarPropietario(
      await this.curriculums.buscarPorId(CurriculumId.desdeString(input.curriculumId)),
      usuarioId,
      () => new CurriculumNoEncontradoError(input.curriculumId),
    );
    const oferta = asegurarPropietario(
      await this.ofertas.buscarPorId(OfertaId.desdeString(input.ofertaId)),
      usuarioId,
      () => new CurriculumNoEncontradoError(input.ofertaId),
    );

    const plantilla = input.plantilla ? Plantilla.crear(input.plantilla) : Plantilla.defecto();
    const analisisOriginal = this.calculador.calcular(cv, oferta);

    const contenidoOptimizado = await this.ai.optimizarCurriculum({
      curriculumOriginal: cv.contenido,
      descripcionOferta: oferta.descripcion,
      keywordsObjetivo: oferta.keywordsExtraidas,
      idioma: input.idioma ?? 'es',
    });

    const contenidoNormalizado = ContenidoCV.crear({
      datosPersonales: contenidoOptimizado.datosPersonales,
      experiencias: [...contenidoOptimizado.experiencias],
      educacion: [...contenidoOptimizado.educacion],
      habilidades: [...contenidoOptimizado.habilidades],
      idiomas: [...contenidoOptimizado.idiomas],
      certificaciones: [...contenidoOptimizado.certificaciones],
    });

    const scoreOptimizado = this.calculador.calcularScore(contenidoNormalizado, oferta);

    const cvOpt = CurriculumOptimizado.crear(
      {
        curriculumOrigenId: cv.id,
        ofertaId: oferta.id,
        usuarioId,
        contenidoOrigen: cv.contenido,
        contenidoOptimizado: contenidoNormalizado,
        scoreOriginal: analisisOriginal.score,
        scoreOptimizado,
        plantilla,
      },
      this.validador,
    );

    await this.optimizados.guardar(cvOpt);
    usuario.registrarUso();
    await this.usuarios.guardar(usuario);

    return {
      curriculumOptimizadoId: cvOpt.id.valor(),
      scoreOriginal: cvOpt.scoreOriginal.valor(),
      scoreOptimizado: cvOpt.scoreOptimizado.valor(),
      mejoraPct: cvOpt.obtenerMejoraPct(),
      plantilla: cvOpt.plantilla.valor(),
      fechaGeneracion: cvOpt.fechaGeneracion.toISOString(),
    };
  }
}
