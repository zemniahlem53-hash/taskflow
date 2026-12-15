import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import { useAuth } from '../components/AuthContext';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [projects, setProjects] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const reload = async () => {
    try {
      const { data } = await api.get('/projects');
      setProjects(data);
    } catch {
      setError('Impossible de charger les projets');
    }
  };

  useEffect(() => {
    reload();
  }, []);

  const createProject = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/projects', { title, description });
      setTitle('');
      setDescription('');
      reload();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur de création');
    }
  };

  const renameProject = async (p) => {
    const newTitle = window.prompt('Nouveau titre :', p.title);
    if (!newTitle) return;
    try {
      await api.put(`/projects/${p.id}`, { title: newTitle, description: p.description });
      reload();
    } catch (err) {
      setError(err.response?.data?.message || 'Modification impossible');
    }
  };

  const deleteProject = async (p) => {
    if (!window.confirm(`Supprimer le projet "${p.title}" ?`)) return;
    try {
      await api.delete(`/projects/${p.id}`);
      reload();
    } catch (err) {
      setError(err.response?.data?.message || 'Suppression impossible');
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '40px auto', padding: '0 16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
<h2>Tableau de bord TaskFlow v2</h2>
        <div>
          <span style={{ marginRight: 12 }}>Bienvenue {user.name}</span>
          <button onClick={logout}>Se déconnecter</button>
        </div>
      </div>

      <h3>Nouveau projet</h3>
      <form onSubmit={createProject} style={{ display: 'grid', gap: 8, marginBottom: 24 }}>
        <input placeholder="Titre" value={title}
          onChange={(e) => setTitle(e.target.value)} required />
        <input placeholder="Description" value={description}
          onChange={(e) => setDescription(e.target.value)} />
        <button type="submit">Créer le projet</button>
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h3>Mes projets</h3>
      {projects.length === 0 && <p>Aucun projet pour le moment.</p>}
      <ul style={{ listStyle: 'none', padding: 0, display: 'grid', gap: 10 }}>
        {projects.map((p) => (
          <li key={p.id}
            style={{ border: '1px solid #ccc', borderRadius: 6, padding: 12,
                     display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <Link to={`/projects/${p.id}`}><strong>{p.title}</strong></Link>
              <div style={{ fontSize: 14, color: '#666' }}>{p.description}</div>
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <button onClick={() => renameProject(p)}>Modifier</button>
              {p.ownerId === user.id && (
                <button onClick={() => deleteProject(p)}>Supprimer</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}