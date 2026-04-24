import { Email } from '@domain/value-objects/Email.js';
import { Usuario } from '@domain/entities/Usuario.js';
import {
  Certificacion,
  DatosPersonales,
  Educacion,
  Experiencia,
  Habilidad,
  Idioma,
} from '@domain/value-objects/index.js';
import type { CrearCurriculumInput } from '@domain/entities/Curriculum.js';

export function usuarioDePrueba(
  opts: { email?: string; nombre?: string; limite?: number } = {},
): Usuario {
  return Usuario.crear({
    email: Email.crear(opts.email ?? 'user@example.com'),
    nombre: opts.nombre ?? 'Usuario Demo',
    passwordHash: 'fake-hash:ClaveSegura1',
    ...(opts.limite !== undefined && { limiteUsoMensual: opts.limite }),
  });
}

export function datosCVManual(overrides: Partial<CrearCurriculumInput> = {}): CrearCurriculumInput {
  const datos = DatosPersonales.crear({
    nombreCompleto: 'Juan Pérez',
    email: Email.crear('juan@example.com'),
  });
  return {
    titulo: 'CV Backend',
    datosPersonales: datos,
    experiencias: [
      Experiencia.crear({
        empresa: 'Acme',
        puesto: 'Backend Engineer',
        fechaInicio: new Date('2022-01-01'),
        fechaFin: null,
        logros: ['Optimicé queries', 'Migré servicio a TypeScript'],
      }),
    ],
    educacion: [
      Educacion.crear({
        institucion: 'Universidad de Cartagena',
        titulo: 'Ingeniería de Sistemas',
        fechaInicio: new Date('2014-01-01'),
        fechaFin: new Date('2019-01-01'),
      }),
    ],
    habilidades: [
      Habilidad.crear('TypeScript', 'avanzado'),
      Habilidad.crear('Fastify', 'intermedio'),
      Habilidad.crear('MongoDB', 'avanzado'),
    ],
    idiomas: [Idioma.crear('Inglés', 'B2')],
    certificaciones: [
      Certificacion.crear({
        nombre: 'AWS SAA',
        emisor: 'Amazon',
        fecha: new Date('2024-01-01'),
      }),
    ],
    ...overrides,
  };
}
