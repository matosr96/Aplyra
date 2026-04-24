export interface CertificacionInput {
  nombre: string;
  emisor: string;
  fecha: Date;
}

export class Certificacion {
  readonly nombre: string;
  readonly emisor: string;
  readonly fecha: Date;

  private constructor(input: CertificacionInput) {
    this.nombre = input.nombre;
    this.emisor = input.emisor;
    this.fecha = input.fecha;
  }

  static crear(input: CertificacionInput): Certificacion {
    const nombre = input.nombre?.trim();
    const emisor = input.emisor?.trim();
    if (!nombre) throw new Error('Certificacion: nombre es obligatorio.');
    if (!emisor) throw new Error('Certificacion: emisor es obligatorio.');
    if (!(input.fecha instanceof Date) || Number.isNaN(input.fecha.getTime())) {
      throw new Error('Certificacion: fecha inválida.');
    }
    return new Certificacion({ nombre, emisor, fecha: input.fecha });
  }

  mismaIdentidad(otra: Certificacion): boolean {
    return (
      this.nombre.toLowerCase() === otra.nombre.toLowerCase() &&
      this.emisor.toLowerCase() === otra.emisor.toLowerCase()
    );
  }
}
