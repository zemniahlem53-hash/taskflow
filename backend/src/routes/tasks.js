const express = require('express');
const auth = require('../middleware/auth');
const { Project, Task } = require('../models');

const router = express.Router();

const STATUSES = ['todo', 'in_progress', 'done'];

// Vérifie que l'utilisateur est propriétaire ou membre du projet
async function canAccess(project, userId) {
  return project.ownerId === userId || (await project.hasMember(userId));
}

// Liste des tâches d'un projet
router.get('/projects/:projectId/tasks', auth, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (!(await canAccess(project, req.user.id))) return res.status(403).json({ message: 'Interdit' });
    const tasks = await Task.findAll({ where: { projectId: project.id } });
    res.json(tasks);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Créer une tâche
router.post('/projects/:projectId/tasks', auth, async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.projectId);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (!(await canAccess(project, req.user.id))) return res.status(403).json({ message: 'Interdit' });

    const { title, description, status, assigneeId } = req.body;
    if (!title) return res.status(400).json({ message: 'Titre requis' });
    if (status && !STATUSES.includes(status)) return res.status(400).json({ message: 'Statut invalide' });
    if (assigneeId && !(await project.hasMember(assigneeId))) {
      return res.status(400).json({ message: "L'assigné doit être membre du projet" });
    }

    const task = await Task.create({
      title, description, status, assigneeId, projectId: project.id
    });
    res.status(201).json(task);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Modifier une tâche (titre, description, statut, assigné)
router.put('/tasks/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Tâche introuvable' });
    const project = await Project.findByPk(task.projectId);
    if (!(await canAccess(project, req.user.id))) return res.status(403).json({ message: 'Interdit' });

    const { title, description, status, assigneeId } = req.body;
    if (status && !STATUSES.includes(status)) return res.status(400).json({ message: 'Statut invalide' });
    if (assigneeId && !(await project.hasMember(assigneeId))) {
      return res.status(400).json({ message: "L'assigné doit être membre du projet" });
    }

    await task.update({ title, description, status, assigneeId });
    res.json(task);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Supprimer une tâche
router.delete('/tasks/:id', auth, async (req, res) => {
  try {
    const task = await Task.findByPk(req.params.id);
    if (!task) return res.status(404).json({ message: 'Tâche introuvable' });
    const project = await Project.findByPk(task.projectId);
    if (!(await canAccess(project, req.user.id))) return res.status(403).json({ message: 'Interdit' });
    await task.destroy();
    res.json({ message: 'Tâche supprimée' });
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;