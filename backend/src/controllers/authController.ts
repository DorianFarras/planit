// Contrôleur d'authentification : délègue à authService, signe le JWT
import { FastifyRequest, FastifyReply } from 'fastify';
import { registerUser, loginUser } from '../services/authService';

interface AuthBody {
  email: string;
  password: string;
  name?: string;
}

export async function register(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { email, password, name = '' } = request.body as AuthBody;

  try {
    const user = await registerUser({ email, password, name });
    const token = await reply.jwtSign({ sub: user.userId, email: user.email });
    reply.code(201).send({ token, user });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur inscription';
    reply.code(400).send({ error: message });
  }
}

export async function login(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { email, password } = request.body as AuthBody;

  try {
    const user = await loginUser(email, password);
    const token = await reply.jwtSign({ sub: user.userId, email: user.email });
    reply.send({ token, user });
  } catch {
    reply.code(401).send({ error: 'Identifiants invalides' });
  }
}
