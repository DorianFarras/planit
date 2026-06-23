// Middleware d'authentification JWT — vérifie le token Bearer sur les routes protégées
import { FastifyRequest, FastifyReply } from 'fastify';

export async function authenticate(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  try {
    await request.jwtVerify();
  } catch {
    reply.code(401).send({ error: 'Non autorisé' });
  }
}
