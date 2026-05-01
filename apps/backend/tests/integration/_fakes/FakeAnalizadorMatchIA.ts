import type {
  AnalisisMatchIAInput,
  AnalisisMatchIAResultado,
  AnalizadorMatchIA,
} from '@application/ports/AnalizadorMatchIA.js';

export class FakeAnalizadorMatchIA implements AnalizadorMatchIA {
  readonly llamadas: AnalisisMatchIAInput[] = [];

  constructor(private readonly resultado: AnalisisMatchIAResultado | Error) {}

  async analizar(input: AnalisisMatchIAInput): Promise<AnalisisMatchIAResultado> {
    this.llamadas.push(input);
    if (this.resultado instanceof Error) throw this.resultado;
    return this.resultado;
  }
}
