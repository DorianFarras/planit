// Écran profil : informations de l'utilisateur connecté + déconnexion
import React from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useAuthStore } from '../store/authStore';
import PrimaryButton from '../components/PrimaryButton';

export default function ProfileScreen() {
  const { user, logout } = useAuthStore();

  function handleLogout() {
    Alert.alert('Déconnexion', 'Voulez-vous vraiment vous déconnecter ?', [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Déconnexion', style: 'destructive', onPress: logout },
    ]);
  }

  return (
    <View style={styles.container}>
      <View style={styles.avatarWrapper}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{user?.name?.[0]?.toUpperCase() ?? '?'}</Text>
        </View>
      </View>

      <Text style={styles.name}>{user?.name ?? '—'}</Text>
      <Text style={styles.email}>{user?.email ?? '—'}</Text>

      <View style={styles.card}>
        <Row label="Email" value={user?.email ?? '—'} />
        {user?.phone ? <Row label="Téléphone" value={user.phone} /> : null}
      </View>

      <PrimaryButton
        label="Se déconnecter"
        onPress={handleLogout}
        variant="danger"
        style={styles.logoutBtn}
      />
    </View>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <View style={rowStyles.row}>
      <Text style={rowStyles.label}>{label}</Text>
      <Text style={rowStyles.value}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F5F5F7', padding: 24, alignItems: 'center' },
  avatarWrapper: { marginTop: 32, marginBottom: 16 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#6C63FF',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { color: '#fff', fontSize: 32, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800', color: '#111', marginBottom: 4 },
  email: { fontSize: 14, color: '#888', marginBottom: 32 },
  card: {
    width: '100%', backgroundColor: '#fff', borderRadius: 14,
    paddingVertical: 4, paddingHorizontal: 16, marginBottom: 32,
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 6, elevation: 2,
  },
  logoutBtn: { width: '100%' },
});

const rowStyles = StyleSheet.create({
  row: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#F0F0F0' },
  label: { fontSize: 14, color: '#888' },
  value: { fontSize: 14, color: '#333', fontWeight: '500', maxWidth: '60%', textAlign: 'right' },
});
