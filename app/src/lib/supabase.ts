import Constants from 'expo-constants';
import { createClient } from '@supabase/supabase-js';

const extra = Constants.expoConfig?.extra as { supabaseUrl?: string; supabaseAnonKey?: string } | undefined;
const supabaseUrl = extra?.supabaseUrl;
const supabaseAnonKey = extra?.supabaseAnonKey;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Necesitas definir SUPABASE_URL y SUPABASE_ANON_KEY en el archivo .env y reiniciar Expo.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);
