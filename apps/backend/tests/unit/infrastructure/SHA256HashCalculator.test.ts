import { describe, expect, it } from 'vitest';
import { SHA256HashCalculator } from '@infrastructure/security/SHA256HashCalculator.js';
import { datosCVManual } from '../../integration/_fixtures.js';
import { Curriculum } from '@domain/entities/Curriculum.js';
import { DatosPersonales } from '@domain/value-objects/DatosPersonales.js';
import { Email } from '@domain/value-objects/Email.js';
import { UsuarioId } from '@domain/value-objects/UsuarioId.js';

describe('SHA256HashCalculator.hashearContenidoCV', () => {
  const hasher = new SHA256HashCalculator();
  const usuarioId = UsuarioId.generar();

  it('produce un hex de 64 chars', () => {
    const cv = Curriculum.crearManual(datosCVManual(), usuarioId);
    const h = hasher.hashearContenidoCV(cv.contenido);
    expect(h).toMatch(/^[a-f0-9]{64}$/);
  });

  it('es determinista para el mismo contenido', () => {
    const cv1 = Curriculum.crearManual(datosCVManual(), usuarioId);
    const cv2 = Curriculum.crearManual(datosCVManual(), usuarioId);
    expect(hasher.hashearContenidoCV(cv1.contenido)).toBe(hasher.hashearContenidoCV(cv2.contenido));
  });

  it('cambia cuando cambia el contenido', () => {
    const cvA = Curriculum.crearManual(datosCVManual(), usuarioId);
    const cvB = Curriculum.crearManual(
      datosCVManual({
        datosPersonales: DatosPersonales.crear({
          nombreCompleto: 'Otro Nombre',
          email: Email.crear('otro@example.com'),
        }),
      }),
      usuarioId,
    );
    expect(hasher.hashearContenidoCV(cvA.contenido)).not.toBe(
      hasher.hashearContenidoCV(cvB.contenido),
    );
  });
});
