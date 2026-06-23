// Écran de saisie des disponibilités — toggle des dates proposées
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useSubmitAvailability } from '../hooks/useMutations';
import DateToggle from '../components/DateToggle';
import PrimaryButton from '../components/PrimaryButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Availability'>;

export default function AvailabilityScreen({ route, navigation }: Props) {
  const { eventId, proposedDates } = route.params;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const { mutate: submit, isPending } = useSubmitAvailability(eventId);

  function toggle(date: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(date)) next.delete(date);
      else next.add(date);
      return next;
    });
  }

  function handleSubmit() {
    submit(Array.from(selected), {
      onSuccess: () => {
        Alert.alert('Enregistré !', 'Vos disponibilités ont été sauvegardées.', [
          { text: 'OK', onPress: () => navigation.goBack() },
        ]);
      },
      onError: (err) => Alert.alert('Erreur', err.message ?? 'Impossible d\'enregistrer.'),
    });
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.instructions}>
        Cochez les dates où vous êtes disponible. Vous pouvez modifier vos réponses à tout moment.
      </Text>

      <Text style={styles.counter}>
        {selected.size} date{selected.size > 1 ? 's' : ''} sélectionnée{selected.size > 1 ? 's' : ''}
      </Text>

      {proposedDates.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Aucune date proposée pour cet événement.</Text>
        </View>
      ) : (
        proposedDates.map((date) => (
          <DateToggle
            key={date}
            date={date}
            selected={selected.has(date)}
            onPress={() => toggle(date)}
          />
        ))
      )}

      <PrimaryButton
        label="Enregistrer mes disponibilités"
        onPress={handleSubmit}
        loading={isPending}
        disabled={proposedDates.length === 0}
        style={styles.submitBtn}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 20, paddingBottom: 40 },
  instructions: { fontSize: 14, color: '#666', lineHeight: 20, marginBottom: 16 },
  counter: { fontSize: 14, fontWeight: '700', color: '#6C63FF', marginBottom: 16 },
  empty: { alignItems: 'center', paddingVertical: 40 },
  emptyText: { fontSize: 15, color: '#888' },
  submitBtn: { marginTop: 20 },
});
