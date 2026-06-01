import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
  console.error('[PetPaw] Variáveis VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY não encontradas. Copie .env.example para .env e preencha as credenciais do Supabase.');
}

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
