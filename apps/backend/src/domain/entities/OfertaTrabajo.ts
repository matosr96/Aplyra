import { OfertaInsuficienteError } from '../errors/OfertaInsuficienteError.js';
import { OfertaId } from '../value-objects/OfertaId.js';
import type { UsuarioId } from '../value-objects/UsuarioId.js';
import type { ExtractorPalabrasClave } from '../services/contratos.js';

const MIN_PALABRAS = 100;

function contarPalabras(texto: string): number {
  return texto.trim().split(/\s+/).filter(Boolean).length;
}

export interface CrearOfertaInput {
  titulo: string;
  empresa: string | null;
  descripcion: string;
}

export interface ReconstituirOfertaInput extends CrearOfertaInput {
  id: OfertaId;
  usuarioId: UsuarioId;
  keywordsExtraidas: string[];
  fechaCaptura: Date;
}

export class OfertaTrabajo {
  readonly id: OfertaId;
  readonly usuarioId: UsuarioId;
  readonly titulo: string;
  readonly empresa: string | null;
  readonly descripcion: string;
  readonly keywordsExtraidas: readonly string[];
  readonly fechaCaptura: Date;

  private constructor(input: ReconstituirOfertaInput) {
    this.id = input.id;
    this.usuarioId = input.usuarioId;
    this.titulo = input.titulo;
    this.empresa = input.empresa;
    this.descripcion = input.descripcion;
    this.keywordsExtraidas = Object.freeze([...input.keywordsExtraidas]);
    this.fechaCaptura = input.fechaCaptura;
  }

  static crear(
    input: CrearOfertaInput,
    usuarioId: UsuarioId,
    extractor: ExtractorPalabrasClave,
    ahora: Date = new Date(),
  ): OfertaTrabajo {
    const titulo = input.titulo?.trim();
    if (!titulo) throw new Error('Oferta: titulo es obligatorio.');
    const descripcion = input.descripcion ?? '';
    const palabras = contarPalabras(descripcion);
    if (palabras < MIN_PALABRAS) {
      throw new OfertaInsuficienteError(palabras, MIN_PALABRAS);
    }
    return new OfertaTrabajo({
      id: OfertaId.generar(),
      usuarioId,
      titulo,
      empresa: input.empresa?.trim() || null,
      descripcion,
      keywordsExtraidas: extractor.extraerDe(descripcion),
      fechaCaptura: ahora,
    });
  }

  static reconstituir(input: ReconstituirOfertaInput): OfertaTrabajo {
    return new OfertaTrabajo(input);
  }

  contarPalabras(): number {
    return contarPalabras(this.descripcion);
  }
}
