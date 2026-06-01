import { supabase } from './supabase.js';

const BASE = import.meta.env.BASE_URL || './';

export async function login(email, senha) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password: senha });
  if (error) throw error;
  return data;
}

export async function logout() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
  window.location.href = `${BASE}pages/login.html`;
}

export async function getUsuarioAtual() {
  const { data: { user } } = await supabase.auth.getUser();
  return user;
}

export async function verificarAutenticacao() {
  const user = await getUsuarioAtual();
  if (!user) {
    window.location.href = `${BASE}pages/login.html`;
    return null;
  }
  return user;
}
