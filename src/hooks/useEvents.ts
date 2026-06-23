// Hooks React Query pour les requêtes événements (lecture)
import { useQuery } from '@tanstack/react-query';
import { fetchMyEvents, fetchEvent, fetchSuggestions } from '../services/eventsApi';

export function useEvents() {
  return useQuery({
    queryKey: ['events'],
    queryFn: fetchMyEvents,
  });
}

export function useEvent(eventId: string) {
  return useQuery({
    queryKey: ['events', eventId],
    queryFn: () => fetchEvent(eventId),
    enabled: !!eventId,
  });
}

export function useSuggestions(eventId: string) {
  return useQuery({
    queryKey: ['suggestions', eventId],
    queryFn: () => fetchSuggestions(eventId),
    enabled: !!eventId,
  });
}
