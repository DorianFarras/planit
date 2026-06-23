// Client HTTP axios configuré pour communiquer avec le backend PlanIt
import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

export const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10_000,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  // TODO: injecter le token JWT depuis le store auth
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    // TODO: gérer les erreurs 401 (token expiré → déconnexion)
    return Promise.reject(error);
  }
);
