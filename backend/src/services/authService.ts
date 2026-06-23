// Couche d'accès aux données pour l'authentification — wrapping Supabase Auth
import { supabase } from './supabase';

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
}

export interface AuthResult {
  userId: string;
  email: string;
  name: string;
}

export async function registerUser(input: RegisterInput): Promise<AuthResult> {
  const { data, error } = await supabase.auth.admin.createUser({
    email: input.email,
    password: input.password,
    user_metadata: { name: input.name },
    email_confirm: true,
  });

  if (error) throw new Error(error.message);

  return {
    userId: data.user.id,
    email: data.user.email ?? input.email,
    name: input.name,
  };
}

export async function loginUser(
  email: string,
  password: string
): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) throw new Error('Identifiants invalides');

  const name = (data.user.user_metadata as { name?: string }).name ?? email;

  return {
    userId: data.user.id,
    email: data.user.email ?? email,
    name,
  };
}
