import { loginSchema, registerSchema } from '../schemas/authSchemas.js';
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

  yo = async (req: FastifyRequest, reply: FastifyReply): Promise<void> => {
    const usuario = await this.container.usuarios.buscarPorId(
      this.container.tokens.verificar(req.headers.authorization!.slice('Bearer '.length))!,
    );
    if (!usuario) {
      reply.code(404).send({ error: { codigo: 'USUARIO_NO_ENCONTRADO', mensaje: 'No existe.' } });
      return;
    }
    reply.send({
      id: usuario.id.valor(),
      email: usuario.email.valor(),
      nombre: usuario.nombre,
      usosMesActual: usuario.usosMesActual,
      limiteMensual: usuario.limiteUsoMensual,
    });
  };
}
