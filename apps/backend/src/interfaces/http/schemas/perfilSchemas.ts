import { z } from 'zod';

const datosPersonalesDTO = z.object({
  nombreCompleto: z.string().min(2),
  email: z.string().min(1),
  telefono: z.string().nullable().optional(),
  ubicacion: z.string().nullable().optional(),
  linkedin: z.string().nullable().optional(),
  github: z.string().nullable().optional(),
  portfolio: z.string().nullable().optional(),
});

const experienciaDTO = z.object({
  empresa: z.string().min(1),
  puesto: z.string().min(1),
  fechaInicio: z.string().min(1),
  fechaFin: z.string().nullable(),
  logros: z.array(z.string()),
});

const educacionDTO = z.object({
  institucion: z.string().min(1),
  titulo: z.string().min(1),
  fechaInicio: z.string().min(1),
  fechaFin: z.string().nullable(),
});

const habilidadDTO = z.object({
  nombre: z.string().min(1),
  nivel: z.enum(['basico', 'intermedio', 'avanzado', 'experto']),
});

const idiomaDTO = z.object({
  nombre: z.string().min(1),
  nivel: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2', 'nativo']),
});

const certificacionDTO = z.object({
  nombre: z.string().min(1),
  emisor: z.string().min(1),
  fecha: z.string().min(1),
});

export const guardarPerfilSchema = z.object({
  titulo: z.string().min(3),
  datosPersonales: datosPersonalesDTO,
  experiencias: z.array(experienciaDTO),
  educacion: z.array(educacionDTO),
  habilidades: z.array(habilidadDTO),
  idiomas: z.array(idiomaDTO),
  certificaciones: z.array(certificacionDTO),
});

export type GuardarPerfilBody = z.infer<typeof guardarPerfilSchema>;

export const plantillaSchema = z.enum(['clasica', 'moderna', 'harvard']);
