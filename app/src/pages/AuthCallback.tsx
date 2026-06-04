import { useEffect, useState } from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { supabase } from '../lib/supabase';

export default function AuthCallback() {
  const [status, setStatus] = useState('Procesando autenticación...');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleCallback = async () => {
      try {
        // Supabase will automatically handle the callback URL
        // if `detectSessionInUrl` is enabled in the client config
        const { data, error } = await supabase.auth.getSession();
        
        if (error) {
          setError(`Error: ${error.message}`);
          return;
        }

        if (data.session) {
          setStatus('¡Autenticación exitosa! Redirigiendo...');
          // Redirect back to home after 1 second
          setTimeout(() => {
            window.location.href = '/';
          }, 1000);
        } else {
          setError('No se pudo establecer la sesión. Intenta de nuevo.');
        }
      } catch (err) {
        setError(`Error inesperado: ${String(err)}`);
      }
    };

    handleCallback();
  }, []);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#38bdf8" />
      <Text style={styles.status}>{status}</Text>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#050b16',
    padding: 20
  },
  status: {
    marginTop: 16,
    color: '#cbd5e1',
    fontSize: 16,
    textAlign: 'center'
  },
  error: {
    marginTop: 16,
    color: '#ff6b6b',
    fontSize: 16,
    textAlign: 'center'
  }
});
