// Hooks React Query pour les mutations (créer, mettre à jour, confirmer)
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  createEventApi,
  submitAvailabilityApi,
  updateRsvpApi,
  confirmEventApi,
  CreateEventPayload,
} from '../services/eventsApi';
import { loginApi, registerApi } from '../services/authApi';
import { useAuthStore } from '../store/authStore';

export function useCreateEvent() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateEventPayload) => createEventApi(payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events'] }),
  });
}

export function useSubmitAvailability(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (availableDates: string[]) =>
      submitAvailabilityApi(eventId, { availableDates }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events', eventId] });
      queryClient.invalidateQueries({ queryKey: ['suggestions', eventId] });
    },
  });
}

export function useUpdateRsvp(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rsvp: 'yes' | 'no' | 'maybe') => updateRsvpApi(eventId, rsvp),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events', eventId] }),
  });
}

export function useConfirmEvent(eventId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (confirmedDate: string) => confirmEventApi(eventId, confirmedDate),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['events', eventId] }),
  });
}

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: ({ email, password }: { email: string; password: string }) =>
      loginApi(email, password),
    onSuccess: ({ user, token }) => setAuth(user, token),
  });
}

export function useRegister() {
  const setAuth = useAuthStore((s) => s.setAuth);
  return useMutation({
    mutationFn: ({ name, email, password }: { name: string; email: string; password: string }) =>
      registerApi(name, email, password),
    onSuccess: ({ user, token }) => setAuth(user, token),
  });
}
