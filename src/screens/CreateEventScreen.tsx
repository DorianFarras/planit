// Écran de création d'événement : titre, description, dates proposées
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, KeyboardAvoidingView,
  Platform, TouchableOpacity, Alert, TextInput,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useCreateEvent } from '../hooks/useMutations';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateEvent'>;

export default function CreateEventScreen({ navigation }: Props) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dates, setDates] = useState<string[]>([]);
  const [dateInput, setDateInput] = useState('');

  const { mutate: createEvent, isPending } = useCreateEvent();

  function addDate() {
    const trimmed = dateInput.trim();
    if (!trimmed.match(/^\d{4}-\d{2}-\d{2}$/)) {
      Alert.alert('Format invalide', 'Entrez une date au format YYYY-MM-DD');
      return;
    }
    if (dates.includes(trimmed)) {
      Alert.alert('Doublon', 'Cette date est déjà ajoutée.');
      return;
    }
    setDates((prev) => [...prev, trimmed].sort());
    setDateInput('');
  }

  function removeDate(date: string) {
    setDates((prev) => prev.filter((d) => d !== date));
  }

  function handleSubmit() {
    if (!title.trim()) {
      Alert.alert('Titre requis', 'Donnez un nom à votre événement.');
      return;
    }
    if (dates.length === 0) {
      Alert.alert('Dates requises', 'Proposez au moins une date.');
      return;
    }
    createEvent(
      { title: title.trim(), description: description.trim() || undefined, proposedDates: dates },
      {
        onSuccess: () => navigation.goBack(),
        onError: (err) => Alert.alert('Erreur', err.message ?? 'Impossible de créer l\'événement'),
      }
    );
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <FormInput
          label="Titre de l'événement *"
          value={title}
          onChangeText={setTitle}
          placeholder="Soirée chez Marie, Weekend ski…"
          autoCapitalize="sentences"
        />
        <FormInput
          label="Description (optionnelle)"
          value={description}
          onChangeText={setDescription}
          placeholder="Quelques mots pour vos amis…"
          multiline
          numberOfLines={3}
          style={{ height: 90, textAlignVertical: 'top' }}
          autoCapitalize="sentences"
        />

        <Text style={styles.sectionTitle}>Dates proposées *</Text>
        <Text style={styles.hint}>Format : YYYY-MM-DD (ex: 2025-03-15)</Text>

        <View style={styles.dateRow}>
          <TextInput
            style={styles.dateInput}
            value={dateInput}
            onChangeText={setDateInput}
            placeholder="2025-03-15"
            placeholderTextColor="#AAA"
            keyboardType="numbers-and-punctuation"
            onSubmitEditing={addDate}
          />
          <TouchableOpacity style={styles.addBtn} onPress={addDate}>
            <Text style={styles.addBtnText}>Ajouter</Text>
          </TouchableOpacity>
        </View>

        {dates.length > 0 && (
          <View style={styles.dateList}>
            {dates.map((date) => (
              <View key={date} style={styles.dateChip}>
                <Text style={styles.dateChipText}>📅 {date}</Text>
                <TouchableOpacity onPress={() => removeDate(date)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                  <Text style={styles.removeBtn}>✕</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        <PrimaryButton
          label={`Créer l'événement (${dates.length} date${dates.length > 1 ? 's' : ''})`}
          onPress={handleSubmit}
          loading={isPending}
          style={styles.submitBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, backgroundColor: '#fff', flexGrow: 1 },
  sectionTitle: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 4 },
  hint: { fontSize: 12, color: '#999', marginBottom: 10 },
  dateRow: { flexDirection: 'row', gap: 10, marginBottom: 12 },
  dateInput: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    backgroundColor: '#FAFAFA',
    color: '#111',
  },
  addBtn: {
    backgroundColor: '#6C63FF22',
    borderRadius: 10,
    paddingHorizontal: 16,
    justifyContent: 'center',
  },
  addBtnText: { color: '#6C63FF', fontWeight: '700', fontSize: 14 },
  dateList: { marginBottom: 20 },
  dateChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0EEFF',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginBottom: 8,
  },
  dateChipText: { fontSize: 14, color: '#6C63FF', fontWeight: '500' },
  removeBtn: { color: '#999', fontSize: 16 },
  submitBtn: { marginTop: 8 },
});
