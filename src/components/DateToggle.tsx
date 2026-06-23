// Bouton de date toggleable — utilisé dans AvailabilityScreen et CreateEventScreen
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { formatDate } from '../utils/dateUtils';

interface Props {
  date: string;
  selected: boolean;
  onPress: () => void;
  subtitle?: string;
}

export default function DateToggle({ date, selected, onPress, subtitle }: Props) {
  return (
    <TouchableOpacity
      style={[styles.container, selected && styles.selected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.date, selected && styles.selectedText]}>
        {formatDate(date)}
      </Text>
      {subtitle ? (
        <Text style={[styles.subtitle, selected && styles.selectedSubtitle]}>
          {subtitle}
        </Text>
      ) : null}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: '#E0E0E0',
    padding: 14,
    marginBottom: 10,
    backgroundColor: '#fff',
  },
  selected: {
    borderColor: '#6C63FF',
    backgroundColor: '#6C63FF11',
  },
  date: { fontSize: 15, fontWeight: '600', color: '#333' },
  selectedText: { color: '#6C63FF' },
  subtitle: { fontSize: 13, color: '#888', marginTop: 3 },
  selectedSubtitle: { color: '#6C63FF99' },
});
