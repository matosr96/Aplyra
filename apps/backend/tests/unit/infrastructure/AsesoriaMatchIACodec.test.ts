import { describe, expect, it } from 'vitest';
import { AsesoriaMatchIACodec } from '@infrastructure/ai/AsesoriaMatchIACodec.js';

describe('AsesoriaMatchIACodec.fromJSON', () => {
  it('parsea un JSON completo y bien formado', () => {
    const r = AsesoriaMatchIACodec.fromJSON({
      veredicto: {
        nivelEncaje: 'alto',
        recomendacion: 'aplicar_ya',
        razonBreve: 'Cumple los requisitos clave.',
      },
      resumenEjecutivo: 'Buen encaje; pequeñas mejoras maximizan la candidatura.',
      alineacionSeniority: {
        nivelDetectadoCV: 'Senior con 6 años',
        nivelRequeridoOferta: 'Senior con 5+',
        brecha: 'alineado',
      },
      fortalezasClave: [
        {
          titulo: 'Liderazgo demostrado',
          evidenciaCV: 'Gerente de cuentas en X durante 3 años',
          porQueImporta: 'La oferta exige gestión de equipo',
        },
      ],
      brechasCriticas: [
        {
          titulo: 'Falta certificación Y',
          severidad: 'media',
          impacto: 'Algunas empresas la requieren',
          comoMitigar: 'Inscríbete al examen oficial',
        },
      ],
      riesgosATS: [
        { tipo: 'keyword_ausente', descripcion: 'No mencionas Excel', correccion: 'Añadelo' },
      ],
      planDeAccion: [
        {
          orden: 1,
          accion: 'Añadir Excel a habilidades',
          seccionCV: 'habilidades',
          impacto: 'alto',
          esfuerzo: 'rapido',
        },
      ],
      skillsTransferibles: [{ skill: 'Inglés C1', aprovechamiento: 'Comunicación con clientes' }],
      preguntasEntrevistaProbables: ['¿Cuántas personas has liderado?'],
      ganchoNarrativo: 'Mi trayectoria en gestión cubre los retos del puesto.',
    });
    expect(r.veredicto.nivelEncaje).toBe('alto');
    expect(r.veredicto.recomendacion).toBe('aplicar_ya');
    expect(r.fortalezasClave).toHaveLength(1);
    expect(r.brechasCriticas[0]?.severidad).toBe('media');
    expect(r.planDeAccion[0]?.orden).toBe(1);
    expect(r.preguntasEntrevistaProbables).toHaveLength(1);
  });

  it('aplica defaults seguros ante enums inválidos', () => {
    const r = AsesoriaMatchIACodec.fromJSON({
      veredicto: {
        nivelEncaje: 'super_alto',
        recomendacion: 'inventada',
        razonBreve: 'x',
      },
      alineacionSeniority: { brecha: 'inventada' },
      brechasCriticas: [{ titulo: 't', severidad: 'extrema', impacto: 'i', comoMitigar: 'm' }],
      riesgosATS: [{ tipo: 'inventado', descripcion: 'd', correccion: 'c' }],
      planDeAccion: [
        { orden: 1, accion: 'a', seccionCV: 'inventada', impacto: 'altisimo', esfuerzo: 'mucho' },
      ],
    });
    expect(r.veredicto.nivelEncaje).toBe('medio');
    expect(r.veredicto.recomendacion).toBe('aplicar_con_ajustes');
    expect(r.alineacionSeniority.brecha).toBe('alineado');
    expect(r.brechasCriticas[0]?.severidad).toBe('media');
    expect(r.riesgosATS[0]?.tipo).toBe('redaccion');
    expect(r.planDeAccion[0]?.seccionCV).toBe('habilidades');
    expect(r.planDeAccion[0]?.impacto).toBe('medio');
    expect(r.planDeAccion[0]?.esfuerzo).toBe('moderado');
  });

  it('limita arrays al máximo permitido', () => {
    const muchos = Array.from({ length: 12 }, (_, i) => ({
      titulo: `t${i}`,
      evidenciaCV: 'e',
      porQueImporta: 'p',
    }));
    const r = AsesoriaMatchIACodec.fromJSON({
      fortalezasClave: muchos,
      preguntasEntrevistaProbables: Array.from({ length: 20 }, (_, i) => `q${i}`),
    });
    expect(r.fortalezasClave).toHaveLength(5);
    expect(r.preguntasEntrevistaProbables).toHaveLength(5);
  });

  it('descarta items sin campo obligatorio (titulo/descripcion/accion/skill)', () => {
    const r = AsesoriaMatchIACodec.fromJSON({
      fortalezasClave: [{ titulo: '', evidenciaCV: 'x', porQueImporta: 'y' }],
      brechasCriticas: [{ titulo: '   ', severidad: 'alta', impacto: 'i', comoMitigar: 'm' }],
      riesgosATS: [{ tipo: 'formato', descripcion: '', correccion: 'c' }],
      planDeAccion: [
        { orden: 1, accion: '', seccionCV: 'habilidades', impacto: 'alto', esfuerzo: 'rapido' },
      ],
      skillsTransferibles: [{ skill: '', aprovechamiento: 'x' }],
    });
    expect(r.fortalezasClave).toHaveLength(0);
    expect(r.brechasCriticas).toHaveLength(0);
    expect(r.riesgosATS).toHaveLength(0);
    expect(r.planDeAccion).toHaveLength(0);
    expect(r.skillsTransferibles).toHaveLength(0);
  });

  it('renumera el plan de acción para que orden sea consecutivo desde 1', () => {
    const r = AsesoriaMatchIACodec.fromJSON({
      planDeAccion: [
        { orden: 7, accion: 'a1', seccionCV: 'habilidades' },
        { orden: 99, accion: 'a2', seccionCV: 'experiencia' },
        { orden: 0, accion: 'a3', seccionCV: 'educacion' },
      ],
    });
    expect(r.planDeAccion.map((p) => p.orden)).toEqual([1, 2, 3]);
  });

  it('trunca strings extremadamente largos', () => {
    const muyLargo = 'x'.repeat(2000);
    const r = AsesoriaMatchIACodec.fromJSON({
      resumenEjecutivo: muyLargo,
      ganchoNarrativo: muyLargo,
      veredicto: { nivelEncaje: 'alto', recomendacion: 'aplicar_ya', razonBreve: muyLargo },
    });
    expect(r.resumenEjecutivo.length).toBeLessThanOrEqual(600);
    expect(r.ganchoNarrativo.length).toBeLessThanOrEqual(400);
    expect(r.veredicto.razonBreve.length).toBeLessThanOrEqual(220);
  });

  it('tolera input parcial sin lanzar', () => {
    expect(() => AsesoriaMatchIACodec.fromJSON({})).not.toThrow();
    const r = AsesoriaMatchIACodec.fromJSON({});
    expect(r.veredicto.nivelEncaje).toBe('medio');
    expect(r.fortalezasClave).toEqual([]);
    expect(r.brechasCriticas).toEqual([]);
    expect(r.preguntasEntrevistaProbables).toEqual([]);
    expect(r.resumenEjecutivo).toBe('');
  });

  it('tolera input null', () => {
    expect(() => AsesoriaMatchIACodec.fromJSON(null)).not.toThrow();
  });
});
