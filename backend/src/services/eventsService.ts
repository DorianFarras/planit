// Couche d'accès aux données pour les événements — toutes les requêtes Supabase ici
import { supabase } from './supabase';
import { Event, Availability } from '../types';

export interface CreateEventInput {
  title: string;
  description?: string;
  creatorId: string;
  proposedDates: string[];
}

export interface EventWithDetails extends Event {
  proposed_dates: Array<{ id: string; date: string }>;
  participants: Array<{
    user_id: string;
    rsvp: string;
    profiles: { name: string; avatar_url: string | null };
  }>;
}

export interface DateSuggestion {
  date: string;
  availableCount: number;
  availableUsers: string[];
  totalParticipants: number;
  score: number;
}

export async function createEvent(input: CreateEventInput): Promise<Event> {
  const { data: event, error: eventError } = await supabase
    .from('events')
    .insert({
      title: input.title,
      description: input.description,
      creator_id: input.creatorId,
      status: 'voting',
    })
    .select()
    .single();

  if (eventError) throw new Error(eventError.message);

  // Insérer les dates proposées
  if (input.proposedDates.length > 0) {
    const { error: datesError } = await supabase.from('proposed_dates').insert(
      input.proposedDates.map((date) => ({ event_id: event.id, date }))
    );
    if (datesError) throw new Error(datesError.message);
  }

  // Ajouter le créateur comme participant (RSVP: yes)
  const { error: participantError } = await supabase.from('participants').insert({
    event_id: event.id,
    user_id: input.creatorId,
    rsvp: 'yes',
  });
  if (participantError) throw new Error(participantError.message);

  return event as Event;
}

export async function getEventById(eventId: string): Promise<EventWithDetails> {
  const { data, error } = await supabase
    .from('events')
    .select(
      `
      *,
      proposed_dates (id, date),
      participants (
        user_id,
        rsvp,
        profiles (name, avatar_url)
      )
    `
    )
    .eq('id', eventId)
    .single();

  if (error) throw new Error(error.message);
  if (!data) throw new Error('Événement introuvable');

  return data as unknown as EventWithDetails;
}

export async function upsertAvailability(
  eventId: string,
  userId: string,
  availableDates: string[]
): Promise<Availability> {
  const { data, error } = await supabase
    .from('availabilities')
    .upsert(
      { event_id: eventId, user_id: userId, available_dates: availableDates },
      { onConflict: 'event_id,user_id' }
    )
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data as unknown as Availability;
}

export async function computeSuggestions(eventId: string): Promise<DateSuggestion[]> {
  // Récupérer toutes les disponibilités et les dates proposées en parallèle
  const [{ data: availabilities, error: availError }, { data: dates, error: datesError }, { data: participants, error: partError }] =
    await Promise.all([
      supabase.from('availabilities').select('user_id, available_dates').eq('event_id', eventId),
      supabase.from('proposed_dates').select('date').eq('event_id', eventId),
      supabase.from('participants').select('user_id').eq('event_id', eventId),
    ]);

  if (availError) throw new Error(availError.message);
  if (datesError) throw new Error(datesError.message);
  if (partError) throw new Error(partError.message);

  const totalParticipants = participants?.length ?? 0;

  // Pour chaque date proposée, compter combien de participants sont disponibles
  const suggestions: DateSuggestion[] = (dates ?? []).map(({ date }) => {
    const availableUsers = (availabilities ?? [])
      .filter((a) => (a.available_dates as string[]).includes(date))
      .map((a) => a.user_id as string);

    const availableCount = availableUsers.length;
    const score = totalParticipants > 0 ? availableCount / totalParticipants : 0;

    return { date, availableCount, availableUsers, totalParticipants, score };
  });

  // Trier par score décroissant
  return suggestions.sort((a, b) => b.score - a.score);
}

export async function addParticipant(eventId: string, userId: string): Promise<void> {
  const { error } = await supabase
    .from('participants')
    .insert({ event_id: eventId, user_id: userId, rsvp: 'pending' });

  if (error && error.code !== '23505') throw new Error(error.message); // ignorer doublon
}

export async function updateRsvp(
  eventId: string,
  userId: string,
  rsvp: 'yes' | 'no' | 'maybe'
): Promise<void> {
  const { error } = await supabase
    .from('participants')
    .update({ rsvp })
    .eq('event_id', eventId)
    .eq('user_id', userId);

  if (error) throw new Error(error.message);
}

export async function confirmEvent(
  eventId: string,
  confirmedDate: string,
  creatorId: string
): Promise<void> {
  const { error } = await supabase
    .from('events')
    .update({ status: 'confirmed', confirmed_date: confirmedDate })
    .eq('id', eventId)
    .eq('creator_id', creatorId);

  if (error) throw new Error(error.message);
}
