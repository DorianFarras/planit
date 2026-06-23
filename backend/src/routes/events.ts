// Routes des événements — toutes protégées par JWT
import { FastifyInstance } from 'fastify';
import { authenticate } from '../middleware/authenticate';
import {
  handleCreateEvent,
  handleGetEvent,
  handleSubmitAvailability,
  handleGetSuggestions,
  handleAddParticipant,
  handleUpdateRsvp,
  handleConfirmEvent,
} from '../controllers/eventsController';

export async function eventsRoutes(fastify: FastifyInstance): Promise<void> {
  // Créer un événement
  fastify.post('/events', { preHandler: authenticate }, handleCreateEvent);

  // Détail d'un événement (avec participants, dates, disponibilités)
  fastify.get('/events/:id', { preHandler: authenticate }, handleGetEvent);

  // Soumettre ses disponibilités
  fastify.post('/events/:id/availability', { preHandler: authenticate }, handleSubmitAvailability);

  // Meilleures dates suggérées (classées par score)
  fastify.get('/events/:id/suggestions', { preHandler: authenticate }, handleGetSuggestions);

  // Ajouter un participant (créateur seulement en pratique)
  fastify.post('/events/:id/participants', { preHandler: authenticate }, handleAddParticipant);

  // Mettre à jour son RSVP
  fastify.patch('/events/:id/rsvp', { preHandler: authenticate }, handleUpdateRsvp);

  // Confirmer l'événement sur une date (créateur seulement)
  fastify.post('/events/:id/confirm', { preHandler: authenticate }, handleConfirmEvent);
}
