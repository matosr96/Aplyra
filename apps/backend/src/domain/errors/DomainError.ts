export abstract class DomainError extends Error {
  readonly codigo: string;

  constructor(codigo: string, mensaje: string) {
    super(mensaje);
    this.name = this.constructor.name;
    this.codigo = codigo;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}
