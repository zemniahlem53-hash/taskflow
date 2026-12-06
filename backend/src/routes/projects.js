const express = require('express');
const auth = require('../middleware/auth');
const { Project, User } = require('../models');

const router = express.Router();
router.use(auth);

// Liste des projets de l'utilisateur (propriétaire ou membre)
router.get('/', async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id);
    const owned = await Project.findAll({ where: { ownerId: req.user.id } });
    const member = await user.getProjects();
    const all = [...owned, ...member].filter(
      (p, i, arr) => arr.findIndex(x => x.id === p.id) === i
    );
    res.json(all);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Détail d'un projet avec ses membres
router.get('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id, {
      include: [{
        model: User,
        as: 'members',
        attributes: ['id', 'name', 'email'],
        through: { attributes: [] }
      }]
    });
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    const allowed = project.ownerId === req.user.id ||
      project.members.some((m) => m.id === req.user.id);
    if (!allowed) return res.status(403).json({ message: 'Interdit' });
    res.json(project);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Créer un projet
router.post('/', async (req, res) => {
  try {
    const { title, description } = req.body;
    if (!title) return res.status(400).json({ message: 'Titre requis' });
    const project = await Project.create({ title, description, ownerId: req.user.id });
    await project.addMember(req.user.id);
    res.status(201).json(project);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Modifier un projet (propriétaire seulement)
router.put('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (project.ownerId !== req.user.id) return res.status(403).json({ message: 'Interdit' });
    const { title, description } = req.body;
    await project.update({ title, description });
    res.json(project);
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Supprimer un projet (propriétaire seulement)
router.delete('/:id', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (project.ownerId !== req.user.id) return res.status(403).json({ message: 'Interdit' });
    await project.destroy();
    res.json({ message: 'Projet supprimé' });
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

// Ajouter un membre par email (propriétaire seulement)
router.post('/:id/members', async (req, res) => {
  try {
    const project = await Project.findByPk(req.params.id);
    if (!project) return res.status(404).json({ message: 'Projet introuvable' });
    if (project.ownerId !== req.user.id) return res.status(403).json({ message: 'Interdit' });
    const user = await User.findOne({ where: { email: req.body.email } });
    if (!user) return res.status(404).json({ message: 'Utilisateur introuvable' });
    await project.addMember(user.id);
    res.json({ message: 'Membre ajouté' });
  } catch (e) {
    res.status(500).json({ message: 'Erreur serveur' });
  }
});

module.exports = router;