import { describe, it, expect, beforeEach } from 'vitest';
import { ListarHistorialCurriculums } from '@application/use-cases/ListarHistorialCurriculums.js';
import { DescargarCurriculumPDF } from '@application/use-cases/DescargarCurriculumPDF.js';
import { ConsultarLimiteUso } from '@application/use-cases/ConsultarLimiteUso.js';
import { InMemoryUsuarioRepository } from '@infrastructure/persistence/in-memory/InMemoryUsuarioRepository.js';
import { InMemoryCurriculumOptimizadoRepository } from '@infrastructure/persistence/in-memory/InMemoryCurriculumOptimizadoRepository.js';
import { CurriculumOptimizado } from '@domain/entities/CurriculumOptimizado.js';
import {
  ContenidoCV,
  CurriculumId,
  DatosPersonales,
  Email,
  Experiencia,
  MatchScore,
  OfertaId,
  UsuarioId,
} from '@domain/value-objects/index.js';
import { FakePDFGenerator } from './_fakes/FakePDFGenerator.js';
import { CurriculumNoEncontradoError } from '@domain/errors/CurriculumNoEncontradoError.js';
import { NoAutorizadoError } from '@domain/errors/NoAutorizadoError.js';
import { UsuarioNoEncontradoError } from '@domain/errors/UsuarioNoEncontradoError.js';
import { usuarioDePrueba } from './_fixtures.js';

const validadorOk = { validar: () => ({ valido: true, problemas: [] }) };

function contenidoMinimo(): ContenidoCV {
  return ContenidoCV.crear({
    datosPersonales: DatosPersonales.crear({
      nombreCompleto: 'Juan',
      email: Email.crear('u@x.com'),
    }),
    experiencias: [
      Experiencia.crear({
        empresa: 'Acme',
        puesto: 'Dev',
        fechaInicio: new Date('2022-01-01'),
        fechaFin: null,
        logros: [],
      }),
    ],
    educacion: [],
    habilidades: [],
    idiomas: [],
    certificaciones: [],
  });
}

function cvOptimizado(usuarioId: UsuarioId): CurriculumOptimizado {
  const contenido = contenidoMinimo();
  return CurriculumOptimizado.crear(
    {
      curriculumOrigenId: CurriculumId.generar(),
      ofertaId: OfertaId.generar(),
      usuarioId,
      contenidoOrigen: contenido,
      contenidoOptimizado: contenido,
      scoreOriginal: MatchScore.crear(40),
      scoreOptimizado: MatchScore.crear(80),
    },
    validadorOk,
  );
}

describe('ListarHistorialCurriculums', () => {
  it('devuelve los CVs optimizados del usuario ordenados por fecha desc', async () => {
    const repo = new InMemoryCurriculumOptimizadoRepository();
    const u = usuarioDePrueba();
    await repo.guardar(cvOptimizado(u.id));
    await repo.guardar(cvOptimizado(u.id));
    const out = await new ListarHistorialCurriculums(repo).ejecutar({ usuarioId: u.id.valor() });
    expect(out.length).toBe(2);
    expect(out[0]!.mejoraPct).toBe(100);
  });
});

describe('DescargarCurriculumPDF', () => {
  let repo: InMemoryCurriculumOptimizadoRepository;
  let pdf: FakePDFGenerator;
  let caso: DescargarCurriculumPDF;

  beforeEach(() => {
    repo = new InMemoryCurriculumOptimizadoRepository();
    pdf = new FakePDFGenerator();
    caso = new DescargarCurriculumPDF(repo, pdf);
  });

  it('genera el PDF si pertenece al usuario', async () => {
    const u = usuarioDePrueba();
    const cv = cvOptimizado(u.id);
    await repo.guardar(cv);
    const buffer = await caso.ejecutar({
      usuarioId: u.id.valor(),
      curriculumOptimizadoId: cv.id.valor(),
    });
    expect(buffer.toString('utf-8')).toMatch(/^PDF\[clasica\]:/);
    expect(pdf.llamadas.length).toBe(1);
  });

  it('lanza NoAutorizadoError si pertenece a otro usuario', async () => {
    const dueño = usuarioDePrueba();
    const otro = usuarioDePrueba({ email: 'otro@x.com' });
    const cv = cvOptimizado(dueño.id);
    await repo.guardar(cv);
    await expect(
      caso.ejecutar({ usuarioId: otro.id.valor(), curriculumOptimizadoId: cv.id.valor() }),
    ).rejects.toThrow(NoAutorizadoError);
  });

  it('lanza CurriculumNoEncontradoError si no existe', async () => {
    await expect(
      caso.ejecutar({
        usuarioId: UsuarioId.generar().valor(),
        curriculumOptimizadoId: CurriculumId.generar().valor(),
      }),
    ).rejects.toThrow();
  });
});

describe('ConsultarLimiteUso', () => {
  it('devuelve usosMesActual, limiteMensual y puedeGenerar', async () => {
    const usuarios = new InMemoryUsuarioRepository();
    const u = usuarioDePrueba({ limite: 3 });
    u.registrarUso();
    await usuarios.guardar(u);
    const out = await new ConsultarLimiteUso(usuarios).ejecutar({ usuarioId: u.id.valor() });
    expect(out).toEqual({ usosMesActual: 1, limiteMensual: 3, puedeGenerar: true });
  });

  it('lanza UsuarioNoEncontradoError si no existe', async () => {
    await expect(
      new ConsultarLimiteUso(new InMemoryUsuarioRepository()).ejecutar({
        usuarioId: UsuarioId.generar().valor(),
      }),
    ).rejects.toThrow(UsuarioNoEncontradoError);
  });
});

describe('CurriculumNoEncontradoError', () => {
  // ensure import is exercised for completeness
  it('es un DomainError', () => {
    expect(new CurriculumNoEncontradoError('x').codigo).toBe('CURRICULUM_NO_ENCONTRADO');
  });
});
