import { Email } from '../../domain/value-objects/Email.js';
import {
  Certificacion,
  DatosPersonales,
  Educacion,
  Experiencia,
  Habilidad,
  Idioma,
  NIVELES_HABILIDAD,
  NIVELES_IDIOMA,
} from '../../domain/value-objects/index.js';
import type { NivelHabilidad, NivelIdioma } from '../../domain/value-objects/index.js';
import type { DatosExtraidosCV } from '../../application/ports/CVParser.js';

const REGEX_EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const EMAIL_PLACEHOLDER = 'sin-email@aplyra.local';

interface CrudoDatosPersonales {
  nombreCompleto?: unknown;
  email?: unknown;
  telefono?: unknown;
  ubicacion?: unknown;
  linkedin?: unknown;
  github?: unknown;
  portfolio?: unknown;
}

interface CrudoExperiencia {
  empresa?: unknown;
  puesto?: unknown;
  fechaInicio?: unknown;
  fechaFin?: unknown;
  logros?: unknown;
}

interface CrudoEducacion {
  institucion?: unknown;
  titulo?: unknown;
  fechaInicio?: unknown;
  fechaFin?: unknown;
}

interface CrudoHabilidad {
  nombre?: unknown;
  nivel?: unknown;
}

interface CrudoCertificacion {
  nombre?: unknown;
  emisor?: unknown;
  fecha?: unknown;
}

interface CrudoCV {
  datosPersonales?: CrudoDatosPersonales;
  experiencias?: unknown;
  educacion?: unknown;
  habilidades?: unknown;
  idiomas?: unknown;
  certificaciones?: unknown;
}

function texto(valor: unknown, fallback = ''): string {
  return typeof valor === 'string' ? valor.trim() : fallback;
}

function nombreValido(valor: unknown, fallback: string): string {
  const t = texto(valor);
  return t.length >= 2 ? t : fallback;
}

function textoOpcional(valor: unknown): string | null {
  const t = texto(valor);
  return t.length > 0 ? t : null;
}

function emailValido(valor: unknown): Email {
  const t = texto(valor);
  const match = t.match(REGEX_EMAIL);
  return Email.crear(match ? match[0] : EMAIL_PLACEHOLDER);
}

function fecha(valor: unknown): Date | null {
  const t = texto(valor);
  if (t.length === 0) return null;
  const d = new Date(t);
  return Number.isNaN(d.getTime()) ? null : d;
}

function fechaRequerida(valor: unknown, fallback: Date): Date {
  return fecha(valor) ?? fallback;
}

function arr(valor: unknown): unknown[] {
  return Array.isArray(valor) ? valor : [];
}

function arrTexto(valor: unknown): string[] {
  return arr(valor)
    .map((x) => texto(x))
    .filter((x) => x.length > 0);
}

function nivelHabilidad(valor: unknown): NivelHabilidad {
  const t = texto(valor).toLowerCase();
  return (NIVELES_HABILIDAD as readonly string[]).includes(t)
    ? (t as NivelHabilidad)
    : 'intermedio';
}

function nivelIdioma(valor: unknown): NivelIdioma {
  const t = texto(valor);
  return (NIVELES_IDIOMA as readonly string[]).includes(t) ? (t as NivelIdioma) : 'B2';
}

export const DatosExtraidosCVCodec = {
  fromJSON(json: unknown, ahora: Date = new Date()): DatosExtraidosCV {
    const data = (json ?? {}) as CrudoCV;
    const dp = data.datosPersonales ?? {};

    const datosPersonales = DatosPersonales.crear({
      nombreCompleto: nombreValido(dp.nombreCompleto, 'Nombre Completo'),
      email: emailValido(dp.email),
      telefono: textoOpcional(dp.telefono),
      ubicacion: textoOpcional(dp.ubicacion),
      linkedin: textoOpcional(dp.linkedin),
      github: textoOpcional(dp.github),
      portfolio: textoOpcional(dp.portfolio),
    });

    const experiencias = arr(data.experiencias)
      .map((e) => e as CrudoExperiencia)
      .map((e) =>
        Experiencia.crear({
          empresa: texto(e.empresa, 'Por completar'),
          puesto: texto(e.puesto, 'Por completar'),
          fechaInicio: fechaRequerida(e.fechaInicio, ahora),
          fechaFin: fecha(e.fechaFin),
          logros: arrTexto(e.logros),
        }),
      );

    const educacion = arr(data.educacion)
      .map((e) => e as CrudoEducacion)
      .map((e) =>
        Educacion.crear({
          institucion: texto(e.institucion, 'Por completar'),
          titulo: texto(e.titulo, 'Por completar'),
          fechaInicio: fechaRequerida(e.fechaInicio, ahora),
          fechaFin: fecha(e.fechaFin),
        }),
      );

    const habilidades = arr(data.habilidades)
      .map((h) => h as CrudoHabilidad)
      .filter((h) => texto(h.nombre).length > 0)
      .map((h) => Habilidad.crear(texto(h.nombre), nivelHabilidad(h.nivel)));

    const idiomas = arr(data.idiomas)
      .map((i) => i as CrudoHabilidad)
      .filter((i) => texto(i.nombre).length > 0)
      .map((i) => Idioma.crear(texto(i.nombre), nivelIdioma(i.nivel)));

    const certificaciones = arr(data.certificaciones)
      .map((c) => c as CrudoCertificacion)
      .filter((c) => texto(c.nombre).length > 0)
      .map((c) =>
        Certificacion.crear({
          nombre: texto(c.nombre),
          emisor: texto(c.emisor, 'Por completar'),
          fecha: fechaRequerida(c.fecha, ahora),
        }),
      );

    return { datosPersonales, experiencias, educacion, habilidades, idiomas, certificaciones };
  },
};
