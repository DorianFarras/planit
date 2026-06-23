// Types métier partagés dans le backend PlanIt

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  creator_id: string;
  status: 'draft' | 'voting' | 'confirmed' | 'cancelled';
  confirmed_date?: string;
  created_at: string;
  updated_at: string;
}

export interface ProposedDate {
  id: string;
  event_id: string;
  date: string;
}

export interface Availability {
  id: string;
  event_id: string;
  user_id: string;
  available_dates: string[];
}

export interface Participant {
  event_id: string;
  user_id: string;
  rsvp: 'pending' | 'yes' | 'no' | 'maybe';
}

export interface JwtPayload {
  sub: string; // user id
  email: string;
}
