import type { ContenidoCV } from '../value-objects/ContenidoCV.js';
import type { ResultadoValidacion } from '../entities/Curriculum.js';
import type { ValidadorDeIntegridad } from './contratos.js';

export class ValidadorIntegridadCV implements ValidadorDeIntegridad {
  validar(origen: ContenidoCV, optimizado: ContenidoCV): ResultadoValidacion {
    const problemas: string[] = [];

    for (const exp of optimizado.experiencias) {
      if (!origen.experiencias.some((o) => o.mismaIdentidad(exp))) {
        problemas.push(
          `Experiencia inventada: ${exp.empresa} - ${exp.puesto} (${exp.fechaInicio.toISOString().slice(0, 10)}).`,
        );
      }
    }

    for (const edu of optimizado.educacion) {
      if (!origen.educacion.some((o) => o.mismaIdentidad(edu))) {
        problemas.push(`Educación inventada: ${edu.institucion} - ${edu.titulo}.`);
      }
    }

    for (const cert of optimizado.certificaciones) {
      if (!origen.certificaciones.some((o) => o.mismaIdentidad(cert))) {
        problemas.push(`Certificación inventada: ${cert.nombre} (${cert.emisor}).`);
      }
    }

    for (const hab of optimizado.habilidades) {
      if (!origen.habilidades.some((o) => o.mismaIdentidad(hab))) {
        problemas.push(`Habilidad inventada: ${hab.nombre}.`);
      }
    }

    return { valido: problemas.length === 0, problemas };
  }
}
