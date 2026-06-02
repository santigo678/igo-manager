import { FormEvent, useEffect, useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { supabase } from './lib/supabase';

type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  created_at: string;
};

type Profile = {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
};

const STATUS_LABELS: Record<string, string> = {
  pending: 'Pendiente',
  in_progress: 'En progreso',
  completed: 'Completada'
};

const STATUS_COLORS: Record<string, string> = {
  pending: '#f59e0b',
  in_progress: '#4f46e5',
  completed: '#14b8a6'
};

function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const refreshData = async () => {
    setLoading(true);
    setError(null);

    try {
      const [tasksResponse, profilesResponse] = await Promise.all([
        supabase
          .from('tasks')
          .select('id,title,description,status,created_at')
          .order('created_at', { ascending: false })
          .limit(16),
        supabase
          .from('profiles')
          .select('id,email,full_name,role')
          .order('created_at', { ascending: false })
          .limit(10)
      ]);

      if (tasksResponse.error) throw tasksResponse.error;
      if (profilesResponse.error) throw profilesResponse.error;

      setTasks(tasksResponse.data || []);
      setProfiles(profilesResponse.data || []);
    } catch (err: unknown) {
      setError((err as Error).message || 'Error al cargar datos.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshData();
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (!title.trim()) {
      setError('El título es obligatorio.');
      return;
    }

    setLoading(true);
    const { error: insertError } = await supabase.from('tasks').insert([
      {
        title: title.trim(),
        description: description.trim() || null,
        status
      }
    ]);

    if (insertError) {
      setError(insertError.message);
    } else {
      setSuccess('Tarea creada correctamente.');
      setTitle('');
      setDescription('');
      setStatus('pending');
      await refreshData();
    }

    setLoading(false);
  };

  const stats = useMemo(
    () => ({
      totalTasks: tasks.length,
      totalProfiles: profiles.length,
      pending: tasks.filter((task) => task.status === 'pending').length,
      inProgress: tasks.filter((task) => task.status === 'in_progress').length,
      completed: tasks.filter((task) => task.status === 'completed').length
    }),
    [tasks, profiles]
  );

  const pieData = useMemo(
    () => [
      { name: 'Pendientes', value: stats.pending, color: STATUS_COLORS.pending },
      { name: 'En progreso', value: stats.inProgress, color: STATUS_COLORS.in_progress },
      { name: 'Completadas', value: stats.completed, color: STATUS_COLORS.completed }
    ],
    [stats]
  );

  return (
    <main className="dashboard-shell">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">IGO Manager</p>
          <h1>Panel administrativo</h1>
          <p className="hero-copy">
            Administra usuarios, controla tareas y visualiza métricas en tiempo real.
          </p>
        </div>

        <div className="top-actions">
          <button className="ghost-button" onClick={refreshData}>
            {loading ? 'Actualizando...' : 'Actualizar datos'}
          </button>
          <span className="status-chip">{loading ? 'Sincronizando' : 'Conectado'}</span>
        </div>
      </header>

      <section className="stats-grid">
        <article className="stat-card">
          <span>Tareas</span>
          <strong>{stats.totalTasks}</strong>
        </article>
        <article className="stat-card">
          <span>Usuarios</span>
          <strong>{stats.totalProfiles}</strong>
        </article>
        <article className="stat-card" style={{ background: 'linear-gradient(180deg, rgba(249, 115, 22, 0.14), rgba(30, 41, 59, 0.88))' }}>
          <span>Pendientes</span>
          <strong>{stats.pending}</strong>
        </article>
        <article className="stat-card" style={{ background: 'linear-gradient(180deg, rgba(20, 184, 166, 0.12), rgba(15, 23, 42, 0.9))' }}>
          <span>Completadas</span>
          <strong>{stats.completed}</strong>
        </article>
      </section>

      <section className="dashboard-grid">
        <article className="panel chart-panel">
          <div className="panel-header">
            <div>
              <h2>Estado de tareas</h2>
              <p>Proporción de tareas por estado en la tabla de Supabase.</p>
            </div>
          </div>
          <div className="chart-wrapper">
            <ResponsiveContainer width="100%" height={320}>
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => [String(value), 'Tareas']}
                  itemStyle={{ color: '#eef2ff' }}
                  contentStyle={{
                    background: '#031b33',
                    border: '1px solid rgba(96, 165, 250, 0.22)',
                    borderRadius: 18,
                    color: '#eef2ff'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel task-panel">
          <div className="panel-header">
            <div>
              <h2>Tareas recientes</h2>
              <p>Últimas tareas creadas y actualizadas en Supabase.</p>
            </div>
          </div>

          {error ? (
            <div className="alert error">{error}</div>
          ) : (
            <div className="task-list">
              {tasks.length === 0 ? (
                <div className="empty-state">No hay tareas registradas aún.</div>
              ) : (
                tasks.map((task) => (
                  <article key={task.id} className="task-card">
                    <div className="task-head">
                      <div>
                        <strong>{task.title}</strong>
                        <p>{task.description || 'Sin descripción adicional.'}</p>
                      </div>
                      <span className={`status-pill ${task.status}`}>{STATUS_LABELS[task.status] ?? task.status}</span>
                    </div>
                    <time>{new Date(task.created_at).toLocaleString('es-ES')}</time>
                  </article>
                ))
              )}
            </div>
          )}
        </article>
      </section>

      <section className="dashboard-grid bottom-grid">
        <article className="panel profile-panel">
          <div className="panel-header">
            <div>
              <h2>Usuarios recientes</h2>
              <p>Perfiles registrados desde el backend Supabase.</p>
            </div>
          </div>
          <div className="profile-grid">
            {profiles.length === 0 ? (
              <div className="empty-state">No se encontraron perfiles.</div>
            ) : (
              profiles.map((profile) => (
                <article key={profile.id} className="profile-card">
                  <strong>{profile.full_name || 'Nombre no disponible'}</strong>
                  <span>{profile.email}</span>
                  <small>{profile.role}</small>
                </article>
              ))
            )}
          </div>
        </article>

        <article className="panel form-panel">
          <div className="panel-header">
            <div>
              <h2>Crear nueva tarea</h2>
              <p>Inserta una tarea y sincroniza inmediatamente con la app móvil.</p>
            </div>
          </div>
          <form className="task-form" onSubmit={handleSubmit}>
            <label>
              Título
              <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Ej. Revisar inventario" />
            </label>
            <label>
              Descripción
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} placeholder="Describe la tarea" />
            </label>
            <label>
              Estado
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                <option value="pending">Pendiente</option>
                <option value="in_progress">En progreso</option>
                <option value="completed">Completada</option>
              </select>
            </label>

            <div className="form-footer">
              <button type="submit" className="primary-button" disabled={loading}>
                {loading ? 'Guardando...' : 'Guardar tarea'}
              </button>
              <button
                type="button"
                className="secondary-button"
                onClick={() => {
                  setTitle('');
                  setDescription('');
                  setStatus('pending');
                  setError(null);
                  setSuccess(null);
                }}
              >
                Limpiar
              </button>
            </div>

            {success && <div className="alert success">{success}</div>}
            {error && <div className="alert error">{error}</div>}
          </form>
        </article>
      </section>
    </main>
  );
}

export default App;
