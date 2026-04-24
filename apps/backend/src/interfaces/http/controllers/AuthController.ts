import { googleLoginSchema, loginSchema, registerSchema } from '../schemas/authSchemas.js';
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Container } from '../../../shared/container.js';

export class AuthController {
  constructor(private readonly container: Container) {}

  registrar = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const body = registerSchema.parse(req.body);
    const out = await this.container.registrarUsuario.ejecutar(body);
    reply.code(201).send(out);
  };

  login = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const body = loginSchema.parse(req.body);
    const out = await this.container.autenticarUsuario.ejecutar(body);
    reply.code(200).send(out);
  };

  loginGoogle = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    if (!this.container.autenticarConGoogle) {
      reply.code(503).send({
        error: { codigo: 'GOOGLE_NO_CONFIGURADO', mensaje: 'Google login no está habilitado.' },
      });
      return;
    }
    const body = googleLoginSchema.parse(req.body);
    const out = await this.container.autenticarConGoogle.ejecutar(body);
    reply.code(200).send(out);
  };

  yo = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const out = await this.container.obtenerUsuarioActual.ejecutar({ usuarioId: req.usuarioId! });
    reply.send(out);
  };
}
