// Types des paramètres de navigation pour React Navigation (type-safety des routes)

export type AuthStackParamList = {
  Login: undefined;
  Register: undefined;
};

export type RootStackParamList = {
  MainTabs: undefined;
  EventDetail: { eventId: string };
  CreateEvent: undefined;
  Availability: { eventId: string; proposedDates: string[] };
};

export type MainTabParamList = {
  Home: undefined;
  Profile: undefined;
};
