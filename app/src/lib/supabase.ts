import Constants from 'expo-constants';
import { createClient } from '@supabase/supabase-js';

const extra = Constants.expoConfig?.extra as { supabaseUrl?: string; supabaseAnonKey?: string } | undefined;
const supabaseUrl = extra?.supabaseUrl;
const supabaseAnonKey = extra?.supabaseAnonKey;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Necesitas definir SUPABASE_URL y SUPABASE_ANON_KEY en el archivo .env y reiniciar Expo.');
}

// Get redirect URL for web
const getRedirectUrl = () => {
  // For web, use the current origin + /auth/callback
  if (typeof window !== 'undefined') {
    return `${window.location.origin}/auth/callback`;
  }
  // For native apps, use the scheme-based URL
  return 'igo-manager://auth/callback';
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    redirectTo: getRedirectUrl(),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  }
});
