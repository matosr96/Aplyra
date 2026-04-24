import { FormatoNoSoportadoError } from '../../application/errors/FormatoNoSoportadoError.js';
import type {
  ArchivoBuffer,
  CVParser,
  DatosExtraidosCV,
} from '../../application/ports/CVParser.js';

export class CVParserFacade implements CVParser {
  constructor(private readonly delegados: readonly CVParser[]) {}

  soportaFormato(mimeType: string): boolean {
    return this.delegados.some((p) => p.soportaFormato(mimeType));
  }

  async parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV> {
    const delegado = this.delegados.find((p) => p.soportaFormato(archivo.mimeType));
    if (!delegado) {
      throw new FormatoNoSoportadoError(archivo.mimeType);
    }
    return delegado.parsear(archivo);
  }
}
