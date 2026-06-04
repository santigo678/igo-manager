import { StatusBar } from 'expo-status-bar';
import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
  Platform
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { supabase } from './src/lib/supabase';
import { Session } from '@supabase/supabase-js';

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  in_progress: 'En curso',
  completed: 'Completada'
};

const FILTERS = [
  { value: 'all', label: 'Todo' },
  { value: 'pending', label: 'Pendientes' },
  { value: 'in_progress', label: 'En curso' },
  { value: 'completed', label: 'Completadas' }
] as const;

type FilterValue = typeof FILTERS[number]['value'];

export default function App() {
  const [email, setEmail] = useState('');
  const [code, setCode] = useState(''); 
  const [isCodeSent, setIsCodeSent] = useState(false); 
  const [message, setMessage] = useState('Introduce tu correo para recibir el código de acceso.');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [filter, setFilter] = useState<FilterValue>('all');
  const [session, setSession] = useState<Session | null>(null);
  const [isAuthenticating, setIsAuthenticating] = useState(true);

  const fetchTasks = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('tasks')
      .select('id,title,description,status,created_at')
      .order('created_at', { ascending: false })
      .limit(20);

    if (error) {
      Alert.alert('Error', error.message);
    } else {
      setTasks(data || []);
    }

    setLoading(false);
  };

  useEffect(() => {
    const checkSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        setSession(session);
        if (session) {
          fetchTasks();
        }
      } catch (error) {
        console.error('Session check failed:', error);
      } finally {
        setIsAuthenticating(false);
      }
    };

    checkSession();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      setSession(session);
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        fetchTasks();
      }
    });

    return () => subscription?.unsubscribe();
  }, []);

  const handleSendLink = async () => {
    if (!email.includes('@')) {
      Alert.alert('Correo inválido', 'Por favor ingresa un correo válido.');
      return;
    }

    setSending(true);
    const { error } = await supabase.auth.signInWithOtp({ email });
    setSending(false);

    if (error) {
      Alert.alert('Error de autorización', error.message);
      return;
    }

    // Actualizado a 8 dígitos
    setMessage('Introduce el código de 8 dígitos enviado a tu correo.');
    setIsCodeSent(true);
  };

  const handleVerifyCode = async () => {
    // Actualizado a 8 dígitos
    if (!code || code.length !== 8) {
      Alert.alert('Código incompleto', 'Por favor ingresa los 8 dígitos.');
      return;
    }

    setSending(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: code,
      type: 'magiclink'
    });
    setSending(false);

    if (error) {
      Alert.alert('Error de verificación', 'El código es incorrecto o ha expirado.');
      return;
    }

    Alert.alert('¡Bienvenido!', 'Sesión iniciada con éxito.');
    setIsCodeSent(false);
    setCode('');
    setEmail('');
  };

  const filteredTasks = useMemo(() => {
    if (filter === 'all') return tasks;
    return tasks.filter((task) => task.status === filter);
  }, [filter, tasks]);

  const counters = useMemo(
    () => ({
      total: tasks.length,
      pending: tasks.filter((task) => task.status === 'pending').length,
      inProgress: tasks.filter((task) => task.status === 'in_progress').length,
      completed: tasks.filter((task) => task.status === 'completed').length
    }),
    [tasks]
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar style="light" />
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.heroBanner}>
          <View style={styles.heroHeader}>
            <Text style={styles.heroBadge}>IGO Manager</Text>
            <MaterialIcons name="flash-on" size={24} color="#a5b4fc" />
          </View>
          <Text style={styles.heroTitle}>Administra tu equipo con estilo moderno.</Text>
          <Text style={styles.heroSubtitle}>
            App móvil profesional con React Native y Supabase para Android, iOS y web.
          </Text>
          <View style={styles.heroGrid}>
            <View style={styles.heroStatCard}>
              <Text style={styles.heroStatLabel}>Tareas totales</Text>
              <Text style={styles.heroStatValue}>{counters.total}</Text>
            </View>
            <View style={[styles.heroStatCard, styles.heroStatAccent]}>
              <Text style={styles.heroStatLabel}>Completadas</Text>
              <Text style={styles.heroStatValue}>{counters.completed}</Text>
            </View>
          </View>
        </View>

        <View style={styles.controlsRow}>
          <View style={styles.cardPanel}>
            <Text style={styles.panelTitle}>Acceso rápido</Text>
            <Text style={styles.panelText}>{message}</Text>
            
            {!isCodeSent ? (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Correo electrónico"
                  placeholderTextColor="#94a3b8"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                />
                <TouchableOpacity style={styles.primaryButton} onPress={handleSendLink} disabled={sending}>
                  <Text style={styles.primaryButtonText}>{sending ? 'Enviando...' : 'Enviar código OTP'}</Text>
                </TouchableOpacity>
              </>
            ) : (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="00000000" // Cambiado a 8 ceros de guía
                  placeholderTextColor="#94a3b8"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={8} // Cambiado a un máximo de 8 caracteres
                />
                <TouchableOpacity style={styles.primaryButton} onPress={handleVerifyCode} disabled={sending}>
                  <Text style={styles.primaryButtonText}>{sending ? 'Verificando...' : 'Verificar e Iniciar Sesión'}</Text>
                </TouchableOpacity>
                <TouchableOpacity 
                  style={{ marginTop: 14, alignItems: 'center' }} 
                  onPress={() => { 
                    setIsCodeSent(false); 
                    setMessage('Introduce tu correo para recibir el código de acceso.'); 
                  }}
                >
                  <Text style={{ color: '#93c5fd', fontSize: 13, fontWeight: '600' }}>Volver a intentar con otro correo</Text>
                </TouchableOpacity>
              </>
            )}
          </View>

          <View style={styles.cardPanel}>
            <Text style={styles.panelTitle}>Filtrar tareas</Text>
            <View style={styles.filterRow}>
              {FILTERS.map((item) => (
                <TouchableOpacity
                  key={item.value}
                  style={[styles.filterPill, filter === item.value && styles.filterPillActive]}
                  onPress={() => setFilter(item.value)}
                >
                  <Text style={[styles.filterPillText, filter === item.value && styles.filterPillTextActive]}>{item.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        <View style={styles.taskSection}>
          <View style={styles.taskHeaderRow}>
            <View>
              <Text style={styles.taskSectionTitle}>Tareas recientes</Text>
              <Text style={styles.taskSectionSubtitle}>Explora el estado actual de tu flujo de trabajo.</Text>
            </View>
            <TouchableOpacity style={styles.secondaryButton} onPress={fetchTasks}>
              {loading ? <ActivityIndicator color="#93c5fd" /> : <Text style={styles.secondaryButtonText}>Refrescar</Text>}
            </TouchableOpacity>
          </View>

          {loading && tasks.length === 0 ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator size="large" color="#38bdf8" />
              <Text style={styles.loadingText}>Cargando tareas...</Text>
            </View>
          ) : filteredTasks.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyTitle}>No hay tareas para mostrar.</Text>
              <Text style={styles.emptyDescription}>Usa el filtro o crea nuevas tareas desde el dashboard web.</Text>
            </View>
          ) : (
            filteredTasks.map((task) => (
              <View key={task.id} style={styles.taskCard}>
                <View style={styles.taskTopRow}>
                  <Text style={styles.taskTitle}>{task.title}</Text>
                  <View style={styles.statusBadge}>
                    <Text style={styles.statusBadgeText}>{STATUS_LABELS[task.status] ?? task.status}</Text>
                  </View>
                </View>
                <Text style={styles.taskDescription}>{task.description ?? 'Sin descripción disponible.'}</Text>
                <View style={styles.taskFooter}>
                  <Text style={styles.taskTime}>{new Date(task.created_at).toLocaleString('es-ES')}</Text>
                  <MaterialIcons name="chevron-right" size={20} color="#94a3b8" />
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#050b16'
  },
  container: {
    padding: 22,
    paddingBottom: 36
  },
  heroBanner: {
    padding: 24,
    borderRadius: 32,
    backgroundColor: '#0e152f',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.16)',
    marginBottom: 20
  },
  heroHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16
  },
  heroBadge: {
    color: '#c7d2fe',
    fontWeight: '700',
    fontSize: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.24
  },
  heroTitle: {
    color: '#eef2ff',
    fontSize: 28,
    fontWeight: '800',
    lineHeight: 36
  },
  heroSubtitle: {
    marginTop: 12,
    color: '#cbd5e1',
    fontSize: 15,
    lineHeight: 24
  },
  heroGrid: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 18,
    flexWrap: 'wrap'
  },
  heroStatCard: {
    flex: 1,
    minWidth: 150,
    padding: 18,
    borderRadius: 24,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)'
  },
  heroStatAccent: {
    backgroundColor: '#172554'
  },
  heroStatLabel: {
    color: '#94a3b8',
    fontSize: 12,
    textTransform: 'uppercase',
    marginBottom: 10,
    letterSpacing: 0.12
  },
  heroStatValue: {
    color: '#eef2ff',
    fontSize: 28,
    fontWeight: '800'
  },
  controlsRow: {
    flexDirection: 'row',
    gap: 14,
    marginBottom: 22,
    flexWrap: 'wrap'
  },
  cardPanel: {
    flex: 1,
    minWidth: 250,
    padding: 22,
    borderRadius: 28,
    backgroundColor: '#0d152d',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)'
  },
  panelTitle: {
    color: '#eef2ff',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10
  },
  panelText: {
    color: '#94a3b8',
    fontSize: 13,
    lineHeight: 20,
    marginBottom: 16
  },
  input: {
    backgroundColor: '#111827',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#1f2937',
    color: '#e2e8f0',
    padding: 16,
    fontSize: 16,
    marginBottom: 14
  },
  primaryButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 18,
    alignItems: 'center'
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 15,
    fontWeight: '700'
  },
  filterRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10
  },
  filterPill: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 999,
    backgroundColor: '#111827'
  },
  filterPillActive: {
    backgroundColor: '#1d4ed8'
  },
  filterPillText: {
    color: '#cbd5e1',
    fontWeight: '700'
  },
  filterPillTextActive: {
    color: '#eef2ff'
  },
  taskSection: {
    marginBottom: 30
  },
  taskHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
    flexWrap: 'wrap'
  },
  taskSectionTitle: {
    color: '#eef2ff',
    fontSize: 18,
    fontWeight: '800'
  },
  taskSectionSubtitle: {
    color: '#94a3b8',
    fontSize: 14,
    marginTop: 4,
    maxWidth: 280
  },
  secondaryButton: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 18,
    backgroundColor: '#111827'
  },
  secondaryButtonText: {
    color: '#93c5fd',
    fontWeight: '700'
  },
  loadingBox: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#0b1121',
    borderWidth: 1,
    borderColor: '#1e293b',
    alignItems: 'center'
  },
  loadingText: {
    marginTop: 14,
    color: '#cbd5e1',
    fontSize: 14
  },
  emptyBox: {
    padding: 24,
    borderRadius: 24,
    backgroundColor: '#0b1121',
    borderWidth: 1,
    borderColor: '#1e293b'
  },
  emptyTitle: {
    color: '#f8fafc',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8
  },
  emptyDescription: {
    color: '#94a3b8',
    fontSize: 14,
    lineHeight: 20
  },
  taskCard: {
    padding: 20,
    borderRadius: 26,
    backgroundColor: '#111827',
    borderWidth: 1,
    borderColor: 'rgba(148, 163, 184, 0.12)',
    marginBottom: 14
  },
  taskTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12
  },
  taskTitle: {
    color: '#eef2ff',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
    marginRight: 12
  },
  statusBadge: {
    borderRadius: 999,
    backgroundColor: 'rgba(59, 130, 246, 0.16)',
    paddingVertical: 8,
    paddingHorizontal: 12
  },
  statusBadgeText: {
    color: '#93c5fd',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase'
  },
  taskDescription: {
    color: '#cbd5e1',
    lineHeight: 20,
    marginBottom: 16
  },
  taskFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  taskTime: {
    color: '#94a3b8',
    fontSize: 12
  }
});