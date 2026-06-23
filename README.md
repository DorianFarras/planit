# PlanIt — Organisateur d'événements entre amis

Centralisez disponibilités, votes de date et suggestions de lieu en une seule app.

## Stack

| Couche | Techno |
|---|---|
| Mobile | React Native + Expo |
| Backend | Node.js + Fastify |
| Base de données | Supabase (Postgres + Auth + Realtime) |
| Notifications | Expo Notifications + Twilio SMS |
| Lieux | Google Places API |

---

## Démarrage rapide

### Prérequis

- Node.js 20+
- npm 10+
- Compte Supabase (gratuit)

---

### 1. App mobile

```bash
cd planit          # depuis la racine du repo
cp .env.example .env
# Remplir EXPO_PUBLIC_API_URL, EXPO_PUBLIC_SUPABASE_URL, etc.

npm install
npx expo start
```

Scanner le QR code avec **Expo Go** (iOS / Android).

---

### 2. Backend

```bash
cd backend
cp .env.example .env
# Remplir JWT_SECRET, SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, etc.

npm install
npm run dev
```

Le serveur écoute sur `http://localhost:3000`.
Route de santé : `GET /health`

---

### 3. Base de données locale (optionnel)

```bash
# Depuis la racine
docker-compose up -d   # démarre Postgres
npx supabase start     # démarre Supabase local (nécessite Docker)
```

---

## Routes API

| Méthode | Route | Auth | Description |
|---|---|---|---|
| POST | /auth/register | — | Inscription |
| POST | /auth/login | — | Connexion |
| POST | /events | JWT | Créer un événement |
| GET | /events/:id | JWT | Détail complet (participants, dates, dispo) |
| POST | /events/:id/availability | JWT | Soumettre ses disponibilités |
| GET | /events/:id/suggestions | JWT | Dates classées par score de disponibilité |
| POST | /events/:id/participants | JWT | Ajouter un participant |
| PATCH | /events/:id/rsvp | JWT | Mettre à jour son RSVP |
| POST | /events/:id/confirm | JWT | Confirmer l'événement sur une date |

---

## Structure du projet

```
planit/
├── App.tsx
├── src/
│   ├── navigation/       # RootNavigator + MainTabs
│   ├── screens/          # HomeScreen, CreateEvent, EventDetail…
│   ├── hooks/            # useEvents (React Query)
│   ├── services/         # Client axios
│   ├── store/            # Zustand (auth + events)
│   ├── types/            # Types TS partagés
│   └── utils/            # dateUtils
├── backend/
│   └── src/
│       ├── routes/       # auth.ts, events.ts
│       ├── controllers/  # authController, eventsController
│       ├── services/     # supabase.ts
│       ├── middleware/   # authenticate.ts (JWT)
│       └── types/        # Types métier backend
└── docker-compose.yml
```
