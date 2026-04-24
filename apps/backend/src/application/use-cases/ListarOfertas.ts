import { UsuarioId } from '../../domain/value-objects/UsuarioId.js';
import type { OfertaTrabajoRepository } from '../ports/OfertaTrabajoRepository.js';

export interface ItemOferta {
  ofertaId: string;
  titulo: string;
  empresa: string | null;
  keywordsExtraidas: readonly string[];
  fechaCaptura: string;
}

export class ListarOfertas {
  constructor(private readonly ofertas: OfertaTrabajoRepository) {}

  async ejecutar(input: { usuarioId: string }): Promise<ItemOferta[]> {
    const lista = await this.ofertas.listarPorUsuario(UsuarioId.desdeString(input.usuarioId));
    return lista.map((o) => ({
      ofertaId: o.id.valor(),
      titulo: o.titulo,
      empresa: o.empresa,
      keywordsExtraidas: o.keywordsExtraidas,
      fechaCaptura: o.fechaCaptura.toISOString(),
    }));
  }
}
