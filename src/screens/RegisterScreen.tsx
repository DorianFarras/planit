// Écran d'inscription — nom, email, mot de passe
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView,
  Platform, ScrollView, TouchableOpacity, Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AuthStackParamList } from '../types/navigation';
import FormInput from '../components/FormInput';
import PrimaryButton from '../components/PrimaryButton';
import { useRegister } from '../hooks/useMutations';

type Props = NativeStackScreenProps<AuthStackParamList, 'Register'>;

export default function RegisterScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { mutate: register, isPending } = useRegister();

  function handleRegister() {
    if (!name || !email || !password) {
      Alert.alert('Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }
    if (password.length < 8) {
      Alert.alert('Mot de passe trop court', 'Minimum 8 caractères.');
      return;
    }
    register({ name, email, password }, {
      onError: (err) => Alert.alert('Erreur', err.message ?? 'Inscription impossible'),
    });
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.logo}>PlanIt</Text>
        <Text style={styles.tagline}>Créez votre compte gratuitement.</Text>

        <View style={styles.form}>
          <FormInput
            label="Prénom & nom"
            value={name}
            onChangeText={setName}
            placeholder="Jean Dupont"
            autoCapitalize="words"
          />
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

          <PrimaryButton label="Créer mon compte" onPress={handleRegister} loading={isPending} />

          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.link}>
            <Text style={styles.linkText}>Déjà un compte ? <Text style={styles.linkAccent}>Se connecter</Text></Text>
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
  link: { marginTop: 20, alignItems: 'center' },
  linkText: { fontSize: 14, color: '#666' },
  linkAccent: { color: '#6C63FF', fontWeight: '700' },
});
