// Contrôleur des événements — délègue toute la logique à eventsService
import { FastifyRequest, FastifyReply } from 'fastify';
import { JwtPayload } from '../types';
import {
  createEvent,
  getEventById,
  upsertAvailability,
  computeSuggestions,
  addParticipant,
  updateRsvp,
  confirmEvent,
} from '../services/eventsService';

interface CreateEventBody {
  title: string;
  description?: string;
  proposedDates: string[];
}

interface AvailabilityBody {
  availableDates: string[];
}

interface AddParticipantBody {
  userId: string;
}

interface RsvpBody {
  rsvp: 'yes' | 'no' | 'maybe';
}

interface ConfirmBody {
  confirmedDate: string;
}

function currentUser(request: FastifyRequest): JwtPayload {
  return request.user as JwtPayload;
}

export async function handleCreateEvent(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { title, description, proposedDates } = request.body as CreateEventBody;
  const user = currentUser(request);

  try {
    const event = await createEvent({ title, description, creatorId: user.sub, proposedDates });
    reply.code(201).send(event);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur création événement';
    reply.code(500).send({ error: message });
  }
}

export async function handleGetEvent(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };

  try {
    const event = await getEventById(id);
    reply.send(event);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Événement introuvable';
    reply.code(404).send({ error: message });
  }
}

export async function handleSubmitAvailability(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const { availableDates } = request.body as AvailabilityBody;
  const user = currentUser(request);

  try {
    const availability = await upsertAvailability(id, user.sub, availableDates);
    reply.send(availability);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur disponibilités';
    reply.code(500).send({ error: message });
  }
}

export async function handleGetSuggestions(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };

  try {
    const suggestions = await computeSuggestions(id);
    reply.send({ suggestions });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur suggestions';
    reply.code(500).send({ error: message });
  }
}

export async function handleAddParticipant(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const { userId } = request.body as AddParticipantBody;

  try {
    await addParticipant(id, userId);
    reply.code(201).send({ message: 'Participant ajouté' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur ajout participant';
    reply.code(500).send({ error: message });
  }
}

export async function handleUpdateRsvp(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const { rsvp } = request.body as RsvpBody;
  const user = currentUser(request);

  try {
    await updateRsvp(id, user.sub, rsvp);
    reply.send({ message: 'RSVP mis à jour' });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur RSVP';
    reply.code(500).send({ error: message });
  }
}

export async function handleConfirmEvent(
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> {
  const { id } = request.params as { id: string };
  const { confirmedDate } = request.body as ConfirmBody;
  const user = currentUser(request);

  try {
    await confirmEvent(id, confirmedDate, user.sub);
    reply.send({ message: 'Événement confirmé', confirmedDate });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Erreur confirmation';
    reply.code(500).send({ error: message });
  }
}
