// Écran détail d'un événement : participants, scores de disponibilité, RSVP, confirmation
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, ActivityIndicator,
  Alert, TouchableOpacity, RefreshControl,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useEvent, useSuggestions } from '../hooks/useEvents';
import { useUpdateRsvp, useConfirmEvent } from '../hooks/useMutations';
import { useAuthStore } from '../store/authStore';
import PrimaryButton from '../components/PrimaryButton';
import { formatDate, formatShortDate } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'EventDetail'>;

const RSVP_OPTIONS: Array<{ value: 'yes' | 'no' | 'maybe'; label: string; color: string }> = [
  { value: 'yes', label: '✓ Présent', color: '#10B981' },
  { value: 'maybe', label: '? Peut-être', color: '#F59E0B' },
  { value: 'no', label: '✗ Absent', color: '#EF4444' },
];

export default function EventDetailScreen({ route, navigation }: Props) {
  const { eventId } = route.params;
  const user = useAuthStore((s) => s.user);

  const { data: event, isLoading, isError, refetch, isRefetching } = useEvent(eventId);
  const { data: suggestions } = useSuggestions(eventId);
  const { mutate: updateRsvp, isPending: rsvpPending } = useUpdateRsvp(eventId);
  const { mutate: confirm, isPending: confirmPending } = useConfirmEvent(eventId);

  const [selectedRsvp, setSelectedRsvp] = useState<'yes' | 'no' | 'maybe' | null>(null);

  if (isLoading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color="#6C63FF" /></View>;
  }
  if (isError || !event) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>Événement introuvable.</Text>
      </View>
    );
  }

  const isCreator = user?.id === event.creatorId;
  const myParticipant = event.participants?.find((p: { userId: string }) => p.userId === user?.id);
  const currentRsvp = selectedRsvp ?? myParticipant?.rsvp ?? 'pending';

  function handleRsvp(rsvp: 'yes' | 'no' | 'maybe') {
    setSelectedRsvp(rsvp);
    updateRsvp(rsvp, {
      onError: () => {
        setSelectedRsvp(null);
        Alert.alert('Erreur', 'Impossible de mettre à jour votre réponse.');
      },
    });
  }

  function handleConfirm(date: string) {
    Alert.alert(
      'Confirmer l\'événement ?',
      `Date choisie : ${formatDate(date)}`,
      [
        { text: 'Annuler', style: 'cancel' },
        {
          text: 'Confirmer',
          style: 'default',
          onPress: () =>
            confirm(date, {
              onError: () => Alert.alert('Erreur', 'Impossible de confirmer l\'événement.'),
            }),
        },
      ]
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} tintColor="#6C63FF" />}
    >
      {/* Header */}
      <Text style={styles.title}>{event.title}</Text>
      {event.description ? <Text style={styles.description}>{event.description}</Text> : null}

      {event.status === 'confirmed' && event.confirmedDate ? (
        <View style={styles.confirmedBanner}>
          <Text style={styles.confirmedText}>✅ Confirmé le {formatShortDate(event.confirmedDate)}</Text>
        </View>
      ) : null}

      {/* RSVP */}
      <Text style={styles.sectionTitle}>Votre réponse</Text>
      <View style={styles.rsvpRow}>
        {RSVP_OPTIONS.map((opt) => (
          <TouchableOpacity
            key={opt.value}
            style={[
              styles.rsvpBtn,
              currentRsvp === opt.value && { backgroundColor: opt.color + '22', borderColor: opt.color },
            ]}
            onPress={() => handleRsvp(opt.value)}
            disabled={rsvpPending}
          >
            <Text style={[styles.rsvpLabel, currentRsvp === opt.value && { color: opt.color }]}>
              {opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Participants */}
      <Text style={styles.sectionTitle}>Participants ({event.participants?.length ?? 0})</Text>
      {(event.participants ?? []).map((p: { userId: string; name?: string; rsvp: string }) => (
        <View key={p.userId} style={styles.participantRow}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{(p.name ?? '?')[0].toUpperCase()}</Text>
          </View>
          <Text style={styles.participantName}>{p.name ?? p.userId}</Text>
          <Text style={styles.participantRsvp}>{p.rsvp}</Text>
        </View>
      ))}

      {/* Disponibilités / suggestions */}
      <Text style={styles.sectionTitle}>Dates proposées</Text>
      <PrimaryButton
        label="Indiquer mes disponibilités"
        onPress={() =>
          navigation.navigate('Availability', {
            eventId,
            proposedDates: (event.proposedDates ?? []).map((d: { date: string }) => d.date),
          })
        }
        variant="outline"
        style={{ marginBottom: 16 }}
      />

      {(suggestions ?? []).map((s) => {
        const pct = s.totalParticipants > 0 ? Math.round(s.score * 100) : 0;
        return (
          <View key={s.date} style={styles.suggestionRow}>
            <View style={styles.suggestionInfo}>
              <Text style={styles.suggestionDate}>{formatDate(s.date)}</Text>
              <Text style={styles.suggestionCount}>
                {s.availableCount}/{s.totalParticipants} disponibles
              </Text>
            </View>
            <View style={styles.scoreBar}>
              <View style={[styles.scoreFill, { width: `${pct}%` as `${number}%`, backgroundColor: pct >= 80 ? '#10B981' : pct >= 50 ? '#F59E0B' : '#EF4444' }]} />
            </View>
            {isCreator && event.status === 'voting' ? (
              <TouchableOpacity onPress={() => handleConfirm(s.date)} style={styles.confirmBtn} disabled={confirmPending}>
                <Text style={styles.confirmBtnText}>Choisir</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingBottom: 40 },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: '800', color: '#111', marginBottom: 6 },
  description: { fontSize: 15, color: '#666', marginBottom: 16, lineHeight: 22 },
  confirmedBanner: { backgroundColor: '#10B98122', borderRadius: 10, padding: 12, marginBottom: 20 },
  confirmedText: { color: '#10B981', fontWeight: '700', fontSize: 15 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: '#111', marginTop: 24, marginBottom: 12 },
  rsvpRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  rsvpBtn: {
    flex: 1, paddingVertical: 10, borderRadius: 10, borderWidth: 1.5,
    borderColor: '#E0E0E0', alignItems: 'center',
  },
  rsvpLabel: { fontSize: 13, fontWeight: '600', color: '#555' },
  participantRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  avatar: {
    width: 36, height: 36, borderRadius: 18, backgroundColor: '#6C63FF22',
    alignItems: 'center', justifyContent: 'center', marginRight: 10,
  },
  avatarText: { color: '#6C63FF', fontWeight: '700', fontSize: 15 },
  participantName: { flex: 1, fontSize: 15, color: '#333' },
  participantRsvp: { fontSize: 13, color: '#888' },
  suggestionRow: { marginBottom: 16 },
  suggestionInfo: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  suggestionDate: { fontSize: 14, fontWeight: '600', color: '#333' },
  suggestionCount: { fontSize: 13, color: '#888' },
  scoreBar: { height: 8, backgroundColor: '#EEE', borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  scoreFill: { height: '100%', borderRadius: 4 },
  confirmBtn: {
    alignSelf: 'flex-end', backgroundColor: '#6C63FF', borderRadius: 8,
    paddingHorizontal: 14, paddingVertical: 7,
  },
  confirmBtnText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  errorText: { fontSize: 15, color: '#666' },
});
