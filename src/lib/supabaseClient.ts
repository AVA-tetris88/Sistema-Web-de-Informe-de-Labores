import { createClient } from '@supabase/supabase-js';
import { type Database } from '../types/database.types'; // Opcional si generaste los tipos

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan las variables de entorno de Supabase en .env.local');
}

// Si aún no tienes database.types.ts, simplemente escribe: createClient(supabaseUrl, supabaseAnonKey)
export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey);
