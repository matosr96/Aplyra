import { Email } from '../../domain/value-objects/Email.js';
import { DatosPersonales, Experiencia } from '../../domain/value-objects/index.js';
import type { DatosExtraidosCV } from '../../application/ports/CVParser.js';

const REGEX_EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;

function primeraLineaNoVacia(lineas: readonly string[]): string {
  for (const l of lineas) {
    const limpia = l.trim();
    if (limpia.length > 0) return limpia;
  }
  return 'Nombre Completo';
}

function emailDelTexto(texto: string): Email {
  const match = texto.match(REGEX_EMAIL);
  return match ? Email.crear(match[0]) : Email.crear('sin-email@aplyra.local');
}

export function extraerDatosBasicos(texto: string, ahora: Date = new Date()): DatosExtraidosCV {
  const textoLimpio = texto.trim();
  const lineas = textoLimpio.split(/\r?\n/);
  const nombre = primeraLineaNoVacia(lineas);
  const email = emailDelTexto(textoLimpio);
  const datosPersonales = DatosPersonales.crear({ nombreCompleto: nombre, email });

  const experienciaPlaceholder = Experiencia.crear({
    empresa: 'Por completar',
    puesto: 'Por completar',
    fechaInicio: ahora,
    fechaFin: null,
    logros: textoLimpio.length > 0 ? [textoLimpio.slice(0, 500)] : [],
  });

  return {
    datosPersonales,
    experiencias: [experienciaPlaceholder],
    educacion: [],
    habilidades: [],
    idiomas: [],
    certificaciones: [],
  };
}
