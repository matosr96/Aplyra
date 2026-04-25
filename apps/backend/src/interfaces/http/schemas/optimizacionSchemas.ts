import { z } from 'zod';

export const crearOfertaSchema = z.object({
  titulo: z.string().min(1),
  empresa: z.string().nullable().optional(),
  descripcion: z.string().min(1),
});

export const analizarSchema = z.object({
  ofertaId: z.string().min(1),
});

export const generarSchema = z.object({
  ofertaId: z.string().min(1),
  idioma: z.enum(['es', 'en']).optional(),
  plantilla: z.enum(['clasica', 'moderna', 'harvard']).optional(),
});
