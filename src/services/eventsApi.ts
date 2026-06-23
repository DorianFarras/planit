// Fonctions d'appel API pour les événements — utilisées par les hooks React Query
import { api } from './api';
import { Event } from '../types';

export interface CreateEventPayload {
  title: string;
  description?: string;
  proposedDates: string[];
}

export interface AvailabilityPayload {
  availableDates: string[];
}

export interface DateSuggestion {
  date: string;
  availableCount: number;
  availableUsers: string[];
  totalParticipants: number;
  score: number;
}

export async function fetchMyEvents(): Promise<Event[]> {
  const { data } = await api.get<Event[]>('/events');
  return data;
}

export async function fetchEvent(eventId: string): Promise<Event> {
  const { data } = await api.get<Event>(`/events/${eventId}`);
  return data;
}

export async function createEventApi(payload: CreateEventPayload): Promise<Event> {
  const { data } = await api.post<Event>('/events', payload);
  return data;
}

export async function submitAvailabilityApi(
  eventId: string,
  payload: AvailabilityPayload
): Promise<void> {
  await api.post(`/events/${eventId}/availability`, payload);
}

export async function fetchSuggestions(eventId: string): Promise<DateSuggestion[]> {
  const { data } = await api.get<{ suggestions: DateSuggestion[] }>(
    `/events/${eventId}/suggestions`
  );
  return data.suggestions;
}

export async function updateRsvpApi(
  eventId: string,
  rsvp: 'yes' | 'no' | 'maybe'
): Promise<void> {
  await api.patch(`/events/${eventId}/rsvp`, { rsvp });
}

export async function confirmEventApi(eventId: string, confirmedDate: string): Promise<void> {
  await api.post(`/events/${eventId}/confirm`, { confirmedDate });
}
