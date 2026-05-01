import type {
  AccionPlan,
  AlineacionSeniority,
  AsesoriaMatchIAResultado,
  BrechaCritica,
  BrechaSeniority,
  EsfuerzoAccion,
  FortalezaClave,
  ImpactoAccion,
  NivelEncaje,
  Recomendacion,
  RiesgoATS,
  SeccionCV,
  SeveridadBrecha,
  SkillTransferible,
  TipoRiesgoATS,
  Veredicto,
} from '../../application/ports/AsesorMatchIA.js';

const NIVELES_ENCAJE = new Set<NivelEncaje>(['bajo', 'medio', 'alto', 'excelente']);
const RECOMENDACIONES = new Set<Recomendacion>([
  'aplicar_ya',
  'aplicar_con_ajustes',
  'mejorar_antes',
  'no_recomendado',
]);
const BRECHAS_SENIORITY = new Set<BrechaSeniority>([
  'sub_calificado',
  'alineado',
  'sobre_calificado',
]);
const SEVERIDADES = new Set<SeveridadBrecha>(['alta', 'media', 'baja']);
const TIPOS_RIESGO = new Set<TipoRiesgoATS>([
  'formato',
  'keyword_ausente',
  'seccion_faltante',
  'redaccion',
]);
const SECCIONES_CV = new Set<SeccionCV>([
  'habilidades',
  'experiencia',
  'educacion',
  'datosPersonales',
  'resumen',
]);
const IMPACTOS = new Set<ImpactoAccion>(['alto', 'medio', 'bajo']);
const ESFUERZOS = new Set<EsfuerzoAccion>(['rapido', 'moderado', 'significativo']);

const MAX_LISTA = 5;
const MAX_PLAN = 5;
const MAX_PREGUNTAS = 5;
const MAX_TEXTO_CORTO = 200;
const MAX_TEXTO_MEDIO = 320;
const MAX_RAZON_BREVE = 220;
const MAX_RESUMEN = 600;
const MAX_GANCHO = 400;

function texto(valor: unknown, maxLen: number): string {
  if (typeof valor !== 'string') return '';
  const limpio = valor.trim();
  if (limpio.length === 0) return '';
  return limpio.length > maxLen ? limpio.slice(0, maxLen) : limpio;
}

function enumerado<T extends string>(valor: unknown, set: Set<T>, fallback: T): T {
  if (typeof valor === 'string' && (set as Set<string>).has(valor)) return valor as T;
  return fallback;
}

function entero(valor: unknown, fallback: number): number {
  const n = typeof valor === 'number' ? valor : Number(valor);
  return Number.isFinite(n) ? Math.trunc(n) : fallback;
}

function arregloObjetos(valor: unknown): Record<string, unknown>[] {
  if (!Array.isArray(valor)) return [];
  return valor.filter(
    (x): x is Record<string, unknown> => x !== null && typeof x === 'object' && !Array.isArray(x),
  );
}

function veredicto(valor: unknown): Veredicto {
  const v = (valor ?? {}) as Record<string, unknown>;
  return Object.freeze({
    nivelEncaje: enumerado(v.nivelEncaje, NIVELES_ENCAJE, 'medio'),
    recomendacion: enumerado(v.recomendacion, RECOMENDACIONES, 'aplicar_con_ajustes'),
    razonBreve: texto(v.razonBreve, MAX_RAZON_BREVE),
  });
}

function alineacion(valor: unknown): AlineacionSeniority {
  const v = (valor ?? {}) as Record<string, unknown>;
  return Object.freeze({
    nivelDetectadoCV: texto(v.nivelDetectadoCV, MAX_TEXTO_CORTO),
    nivelRequeridoOferta: texto(v.nivelRequeridoOferta, MAX_TEXTO_CORTO),
    brecha: enumerado(v.brecha, BRECHAS_SENIORITY, 'alineado'),
  });
}

function fortalezas(valor: unknown): readonly FortalezaClave[] {
  return Object.freeze(
    arregloObjetos(valor)
      .map((f) => ({
        titulo: texto(f.titulo, MAX_TEXTO_CORTO),
        evidenciaCV: texto(f.evidenciaCV, MAX_TEXTO_MEDIO),
        porQueImporta: texto(f.porQueImporta, MAX_TEXTO_MEDIO),
      }))
      .filter((f) => f.titulo.length > 0)
      .slice(0, MAX_LISTA)
      .map((f) => Object.freeze(f)),
  );
}

function brechas(valor: unknown): readonly BrechaCritica[] {
  return Object.freeze(
    arregloObjetos(valor)
      .map((b) => ({
        titulo: texto(b.titulo, MAX_TEXTO_CORTO),
        severidad: enumerado(b.severidad, SEVERIDADES, 'media'),
        impacto: texto(b.impacto, MAX_TEXTO_MEDIO),
        comoMitigar: texto(b.comoMitigar, MAX_TEXTO_MEDIO),
      }))
      .filter((b) => b.titulo.length > 0)
      .slice(0, MAX_LISTA)
      .map((b) => Object.freeze(b)),
  );
}

function riesgos(valor: unknown): readonly RiesgoATS[] {
  return Object.freeze(
    arregloObjetos(valor)
      .map((r) => ({
        tipo: enumerado(r.tipo, TIPOS_RIESGO, 'redaccion'),
        descripcion: texto(r.descripcion, MAX_TEXTO_MEDIO),
        correccion: texto(r.correccion, MAX_TEXTO_MEDIO),
      }))
      .filter((r) => r.descripcion.length > 0)
      .slice(0, MAX_LISTA)
      .map((r) => Object.freeze(r)),
  );
}

function plan(valor: unknown): readonly AccionPlan[] {
  return Object.freeze(
    arregloObjetos(valor)
      .map((p, idx) => ({
        orden: entero(p.orden, idx + 1),
        accion: texto(p.accion, MAX_TEXTO_MEDIO),
        seccionCV: enumerado(p.seccionCV, SECCIONES_CV, 'habilidades'),
        impacto: enumerado(p.impacto, IMPACTOS, 'medio'),
        esfuerzo: enumerado(p.esfuerzo, ESFUERZOS, 'moderado'),
      }))
      .filter((p) => p.accion.length > 0)
      .slice(0, MAX_PLAN)
      .map((p, idx) => Object.freeze({ ...p, orden: idx + 1 })),
  );
}

function transferibles(valor: unknown): readonly SkillTransferible[] {
  return Object.freeze(
    arregloObjetos(valor)
      .map((s) => ({
        skill: texto(s.skill, MAX_TEXTO_CORTO),
        aprovechamiento: texto(s.aprovechamiento, MAX_TEXTO_MEDIO),
      }))
      .filter((s) => s.skill.length > 0)
      .slice(0, MAX_LISTA)
      .map((s) => Object.freeze(s)),
  );
}

function preguntas(valor: unknown): readonly string[] {
  if (!Array.isArray(valor)) return Object.freeze([]);
  return Object.freeze(
    valor
      .map((p) => texto(p, MAX_TEXTO_MEDIO))
      .filter((p) => p.length > 0)
      .slice(0, MAX_PREGUNTAS),
  );
}

export const AsesoriaMatchIACodec = {
  fromJSON(json: unknown): AsesoriaMatchIAResultado {
    const data = (json ?? {}) as Record<string, unknown>;
    return {
      veredicto: veredicto(data.veredicto),
      resumenEjecutivo: texto(data.resumenEjecutivo, MAX_RESUMEN),
      alineacionSeniority: alineacion(data.alineacionSeniority),
      fortalezasClave: fortalezas(data.fortalezasClave),
      brechasCriticas: brechas(data.brechasCriticas),
      riesgosATS: riesgos(data.riesgosATS),
      planDeAccion: plan(data.planDeAccion),
      skillsTransferibles: transferibles(data.skillsTransferibles),
      preguntasEntrevistaProbables: preguntas(data.preguntasEntrevistaProbables),
      ganchoNarrativo: texto(data.ganchoNarrativo, MAX_GANCHO),
    };
  },
};
