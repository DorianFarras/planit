// Types globaux partagés dans toute l'application PlanIt

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  avatarUrl?: string;
}

export interface Event {
  id: string;
  title: string;
  description?: string;
  creatorId: string;
  status: 'draft' | 'voting' | 'confirmed' | 'cancelled';
  proposedDates: ProposedDate[];
  confirmedDate?: string;
  location?: Location;
  participants: Participant[];
  createdAt: string;
  updatedAt: string;
}

export interface ProposedDate {
  id: string;
  date: string;
  votes: string[]; // user IDs
}

export interface Location {
  id: string;
  name: string;
  address: string;
  placeId: string;
  lat: number;
  lng: number;
}

export interface Participant {
  userId: string;
  name: string;
  avatarUrl?: string;
  rsvp: 'pending' | 'yes' | 'no' | 'maybe';
}

export interface Availability {
  userId: string;
  eventId: string;
  availableDates: string[];
}
