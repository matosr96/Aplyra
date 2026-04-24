import { DomainError } from './DomainError.js';

export class LimiteUsoExcedidoError extends DomainError {
  readonly usosActuales: number;
  readonly limite: number;

  constructor(usosActuales: number, limite: number) {
    super(
      'LIMITE_USO_EXCEDIDO',
      `Se alcanzó el límite mensual de optimizaciones (${usosActuales}/${limite}).`,
    );
    this.usosActuales = usosActuales;
    this.limite = limite;
  }
}
