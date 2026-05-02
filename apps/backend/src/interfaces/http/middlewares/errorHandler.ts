import { ZodError } from 'zod';
import { CredencialesInvalidasError } from '../../../domain/errors/CredencialesInvalidasError.js';
import { CurriculumInvalidoError } from '../../../domain/errors/CurriculumInvalidoError.js';
import { CurriculumNoEncontradoError } from '../../../domain/errors/CurriculumNoEncontradoError.js';
import { DomainError } from '../../../domain/errors/DomainError.js';
import { GeneracionOptimizadaFallidaError } from '../../../domain/errors/GeneracionOptimizadaFallidaError.js';
import { EmailInvalidoError } from '../../../domain/errors/EmailInvalidoError.js';
import { EmailYaRegistradoError } from '../../../domain/errors/EmailYaRegistradoError.js';
import { IdInvalidoError } from '../../../domain/errors/IdInvalidoError.js';
import { LimiteUsoExcedidoError } from '../../../domain/errors/LimiteUsoExcedidoError.js';
import { NoAutorizadoError } from '../../../domain/errors/NoAutorizadoError.js';
import { OfertaInsuficienteError } from '../../../domain/errors/OfertaInsuficienteError.js';
import { PasswordInvalidaError } from '../../../domain/errors/PasswordInvalidaError.js';
import { PerfilYaExisteError } from '../../../domain/errors/PerfilYaExisteError.js';
import { PlantillaInvalidaError } from '../../../domain/errors/PlantillaInvalidaError.js';
import { UsuarioNoEncontradoError } from '../../../domain/errors/UsuarioNoEncontradoError.js';
import { FormatoNoSoportadoError } from '../../../application/errors/FormatoNoSoportadoError.js';
import type { FastifyError, FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';

interface RespuestaError {
  error: { codigo: string; mensaje: string; detalles?: unknown };
}

function mapearStatus(error: DomainError): number {
  if (
    error instanceof EmailInvalidoError ||
    error instanceof PasswordInvalidaError ||
    error instanceof OfertaInsuficienteError ||
    error instanceof IdInvalidoError ||
    error instanceof FormatoNoSoportadoError ||
    error instanceof PlantillaInvalidaError
  ) {
    return 400;
  }
  if (error instanceof CredencialesInvalidasError) return 401;
  if (error instanceof NoAutorizadoError || error instanceof LimiteUsoExcedidoError) return 403;
  if (error instanceof UsuarioNoEncontradoError || error instanceof CurriculumNoEncontradoError) {
    return 404;
  }
  if (error instanceof EmailYaRegistradoError || error instanceof PerfilYaExisteError) return 409;
  if (error instanceof CurriculumInvalidoError) return 422;
  if (error instanceof GeneracionOptimizadaFallidaError) return 503;
  return 500;
}

const MENSAJE_GENERICO_GENERACION =
  'No pudimos generar tu CV optimizado en este momento. Vuelve a intentarlo en unos segundos.';

function manejar(error: FastifyError | Error, request: FastifyRequest, reply: FastifyReply): void {
  if (error instanceof ZodError) {
    const cuerpo: RespuestaError = {
      error: {
        codigo: 'VALIDACION_FALLIDA',
        mensaje: 'Body o parámetros inválidos.',
        detalles: error.flatten(),
      },
    };
    reply.code(400).send(cuerpo);
    return;
  }

  if (error instanceof DomainError) {
    const status = mapearStatus(error);
    // Defensa en profundidad: nunca exponer al usuario que la IA "inventó" cosas.
    // El detalle técnico queda en logs; al cliente le mostramos el mismo mensaje
    // de "no pudimos generar, reintenta" que para el resto de fallos del flujo.
    if (error instanceof CurriculumInvalidoError) {
      request.log.warn(
        { problemas: error.problemas },
        'CurriculumInvalidoError escapó del retry; devolviendo mensaje genérico al cliente.',
      );
      const cuerpo: RespuestaError = {
        error: { codigo: 'GENERACION_OPTIMIZADA_FALLIDA', mensaje: MENSAJE_GENERICO_GENERACION },
      };
      reply.code(503).send(cuerpo);
      return;
    }
    const cuerpo: RespuestaError = {
      error: { codigo: error.codigo, mensaje: error.message },
    };
    reply.code(status).send(cuerpo);
    return;
  }

  const fastifyError = error as FastifyError;
  if (fastifyError.statusCode && fastifyError.statusCode < 500) {
    reply.code(fastifyError.statusCode).send({
      error: { codigo: fastifyError.code ?? 'SOLICITUD_INVALIDA', mensaje: error.message },
    });
    return;
  }

  request.log.error({ err: error }, 'Error no manejado');
  reply.code(500).send({
    error: { codigo: 'INTERNAL_ERROR', mensaje: 'Error interno del servidor.' },
  });
}

export function registrarErrorHandler(app: FastifyInstance): void {
  app.setErrorHandler(manejar);
}
