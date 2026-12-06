import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../components/AuthContext';

const COLUMNS = [
  { key: 'todo', label: 'À faire' },
  { key: 'in_progress', label: 'En cours' },
  { key: 'done', label: 'Terminé' }
];

export default function ProjectPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [memberEmail, setMemberEmail] = useState('');
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const load = async () => {
    try {
      const [p, t] = await Promise.all([
        api.get(`/projects/${id}`),
        api.get(`/projects/${id}/tasks`)
      ]);
      setProject(p.data);
      setTasks(t.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de chargement');
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const createTask = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post(`/projects/${id}/tasks`, { title, description });
      setTitle('');
      setDescription('');
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Création impossible');
    }
  };

  const updateTask = async (taskId, changes) => {
    setError('');
    try {
      await api.put(`/tasks/${taskId}`, changes);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Modification impossible');
    }
  };

  const editTask = (t) => {
    const newTitle = window.prompt('Nouveau titre :', t.title);
    if (newTitle) updateTask(t.id, { title: newTitle });
  };

  const deleteTask = async (t) => {
    if (!window.confirm(`Supprimer la tâche "${t.title}" ?`)) return;
    try {
      await api.delete(`/tasks/${t.id}`);
      load();
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible');
    }
  };

  const addMember = async (e) => {
    e.preventDefault();
    setError('');
    setInfo('');
    try {
      await api.post(`/projects/${id}/members`, { email: memberEmail });
      setMemberEmail('');
      setInfo('Membre ajouté');
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Ajout impossible");
    }
  };

  if (!project) {
    return (
      <div style={{ maxWidth: 900, margin: '40px auto' }}>
        <Link to="/dashboard">&larr; Retour</Link>
        {error ? <p style={{ color: 'red' }}>{error}</p> : <p>Chargement...</p>}
      </div>
    );
  }

  const memberName = (userId) =>
    project.members.find((m) => m.id === userId)?.name;

  return (
    <div style={{ maxWidth: 1000, margin: '30px auto', padding: '0 16px' }}>
      <Link to="/dashboard">&larr; Retour aux projets</Link>
      <h2>{project.title}</h2>
      <p>{project.description}</p>

      <p>
        <strong>Membres :</strong>{' '}
        {project.members.map((m) => m.name).join(', ')}
      </p>

      {project.ownerId === user.id && (
        <form onSubmit={addMember} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input type="email" placeholder="Email du membre à ajouter" value={memberEmail}
            onChange={(e) => setMemberEmail(e.target.value)} required />
          <button type="submit">Ajouter</button>
        </form>
      )}

      <form onSubmit={createTask} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input placeholder="Titre de la tâche" value={title}
          onChange={(e) => setTitle(e.target.value)} required />
        <input placeholder="Description" value={description}
          onChange={(e) => setDescription(e.target.value)} />
        <button type="submit">Ajouter la tâche</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}
      {info && <p style={{ color: 'green' }}>{info}</p>}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
        {COLUMNS.map((col) => (
          <div key={col.key}
            style={{ background: '#f0f0f0', color: '#222', borderRadius: 8, padding: 10, minHeight: 200 }}>
            <h3 style={{ marginTop: 0 }}>{col.label}</h3>
            {tasks.filter((t) => t.status === col.key).map((t) => (
              <div key={t.id}
                style={{ background: '#fff', border: '1px solid #ddd', borderRadius: 6, padding: 8, marginBottom: 8 }}>
                <strong>{t.title}</strong>
                {t.description && <div style={{ fontSize: 13 }}>{t.description}</div>}
                {t.assigneeId && (
                  <div style={{ fontSize: 12, color: '#555' }}>
                    Assignée à : {memberName(t.assigneeId)}
                  </div>
                )}
                <div style={{ marginTop: 6, display: 'grid', gap: 4 }}>
                  <select value={t.status}
                    onChange={(e) => updateTask(t.id, { status: e.target.value })}>
                    {COLUMNS.map((c) => (
                      <option key={c.key} value={c.key}>{c.label}</option>
                    ))}
                  </select>
                  <select value={t.assigneeId ?? ''}
                    onChange={(e) =>
                      updateTask(t.id, { assigneeId: e.target.value ? Number(e.target.value) : null })}>
                    <option value="">Non assignée</option>
                    {project.members.map((m) => (
                      <option key={m.id} value={m.id}>{m.name}</option>
                    ))}
                  </select>
                  <div style={{ display: 'flex', gap: 4 }}>
                    <button onClick={() => editTask(t)}>Modifier</button>
                    <button onClick={() => deleteTask(t)}>Supprimer</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}