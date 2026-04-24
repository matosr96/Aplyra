import { OfertaTrabajo } from '../../domain/entities/OfertaTrabajo.js';
import { UsuarioNoEncontradoError } from '../../domain/errors/UsuarioNoEncontradoError.js';
import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { ExtractorPalabrasClave } from '../../domain/services/contratos.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';
import type { UsuarioRepository } from '../ports/UsuarioRepository.js';

export interface CrearOfertaInput {
  usuarioId: string;
  titulo: string;
  empresa: string | null;
  descripcion: string;
}

export interface CrearOfertaOutput {
  ofertaId: string;
  titulo: string;
  empresa: string | null;
  keywordsExtraidas: readonly string[];
}

export class CrearOferta {
  constructor(
    private readonly usuarios: UsuarioRepository,
    private readonly ofertas: OfertaTrabajoRepository,
    private readonly extractor: ExtractorPalabrasClave,
  ) {}

  async ejecutar(input: CrearOfertaInput): Promise<CrearOfertaOutput> {
    const usuarioId = UsuarioId.desdeString(input.usuarioId);
    const usuario = await this.usuarios.buscarPorId(usuarioId);
    if (!usuario) {
      throw new UsuarioNoEncontradoError(input.usuarioId);
    }

    const oferta = OfertaTrabajo.crear(
      { titulo: input.titulo, empresa: input.empresa, descripcion: input.descripcion },
      usuarioId,
      this.extractor,
    );
    await this.ofertas.guardar(oferta);

    return {
      ofertaId: oferta.id.valor(),
      titulo: oferta.titulo,
      empresa: oferta.empresa,
      keywordsExtraidas: oferta.keywordsExtraidas,
    };
  }
}
