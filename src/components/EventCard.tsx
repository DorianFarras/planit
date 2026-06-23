// Carte résumé d'un événement affichée dans la HomeScreen
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Event } from '../types';
import { formatShortDate } from '../utils/dateUtils';

const STATUS_COLORS: Record<Event['status'], string> = {
  draft: '#999',
  voting: '#F59E0B',
  confirmed: '#10B981',
  cancelled: '#EF4444',
};

const STATUS_LABELS: Record<Event['status'], string> = {
  draft: 'Brouillon',
  voting: 'Vote en cours',
  confirmed: 'Confirmé',
  cancelled: 'Annulé',
};

interface Props {
  event: Event;
  onPress: () => void;
}

export default function EventCard({ event, onPress }: Props) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.7}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={1}>{event.title}</Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLORS[event.status] + '22' }]}>
          <Text style={[styles.badgeText, { color: STATUS_COLORS[event.status] }]}>
            {STATUS_LABELS[event.status]}
          </Text>
        </View>
      </View>

      {event.description ? (
        <Text style={styles.description} numberOfLines={2}>{event.description}</Text>
      ) : null}

      <View style={styles.footer}>
        {event.confirmedDate ? (
          <Text style={styles.date}>📅 {formatShortDate(event.confirmedDate)}</Text>
        ) : (
          <Text style={styles.date}>
            📅 {event.proposedDates?.length ?? 0} date(s) proposée(s)
          </Text>
        )}
        <Text style={styles.participants}>
          👥 {event.participants?.length ?? 0}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 3,
  },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  title: { fontSize: 16, fontWeight: '700', flex: 1, marginRight: 8 },
  badge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  description: { fontSize: 14, color: '#666', marginBottom: 10 },
  footer: { flexDirection: 'row', justifyContent: 'space-between' },
  date: { fontSize: 13, color: '#555' },
  participants: { fontSize: 13, color: '#555' },
});
