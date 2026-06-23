// Écran de connexion — email + mot de passe
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView,
  Platform, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/navigation';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useLogin } from '../hooks/useMutations';

type Props = NativeStackScreenProps<AuthStackParamList, 'Login'>;

export default function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: login, isPending, error } = useLogin();

  function handleLogin() {
    if (!email || !password) {
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }
    login({ email, password }, {
      onError: (err) => Alert.alert('Erreur', err.message ?? 'Identifiants invalides'),
    });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>PlanIt</Text>
        <Text style={styles.tagline}>Organisez vos soirées, sans le chaos.</Text>

        <View style={styles.form}>
          <FormInput
            label="Email"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="vous@exemple.com"
          />
          <FormInput
            label="Mot de passe"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            placeholder="••••••••"
          />

          {error ? <Text style={styles.errorMsg}>{error.message}</Text> : null}

          <PrimaryButton label="Se connecter" onPress={handleLogin} loading={isPending} />

          <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.link}>
            <Text style={styles.linkText}>Pas encore de compte ? <Text style={styles.linkAccent}>S'inscrire</Text></Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 24, backgroundColor: '#fff' },
  logo: { fontSize: 42, fontWeight: '800', color: '#6C63FF', textAlign: 'center', marginBottom: 8 },
  tagline: { fontSize: 15, color: '#888', textAlign: 'center', marginBottom: 40 },
  form: { gap: 0 },
  errorMsg: { color: '#EF4444', fontSize: 13, marginBottom: 12, textAlign: 'center' },
  link: { marginTop: 20, alignItems: 'center' },
  linkText: { fontSize: 14, color: '#666' },
  linkAccent: { color: '#6C63FF', fontWeight: '700' },
});
