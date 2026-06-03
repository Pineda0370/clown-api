// ============================================================
//  routes/missions.js  —  CRUD de Misiones
//
//  GET    /api/missions       →  Lista todas las misiones
//  GET    /api/missions/:id   →  Ver una misión
//  POST   /api/missions       →  Crear misión (admin)
//  PUT    /api/missions/:id   →  Editar misión (admin)
//  DELETE /api/missions/:id   →  Eliminar misión (admin)
// ============================================================

const router         = require('express').Router();
const db             = require('../data/db');
const verificarToken = require('../middleware/auth');

// ── GET /api/missions ─────────────────────────────────────────
router.get('/', (req, res) => {
  res.json(db.missions);
});

// ── GET /api/missions/:id ─────────────────────────────────────
router.get('/:id', (req, res) => {
  const mision = db.missions.find(m => m.id === parseInt(req.params.id));

  if (!mision) {
    return res.status(404).json({ error: 'Misión no encontrada' });
  }

  res.json(mision);
});

// ── POST /api/missions ────────────────────────────────────────
// Body: { titulo, descripcion, recompensa }
router.post('/', verificarToken, (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo los administradores pueden crear misiones' });
  }

  const { titulo, descripcion, recompensa } = req.body;

  if (!titulo || !descripcion || recompensa === undefined) {
    return res.status(400).json({ error: 'titulo, descripcion y recompensa son requeridos' });
  }

  const nuevaMision = {
    id: db.nextId.missions++,
    titulo,
    descripcion,
    recompensa: parseInt(recompensa),
    completada: false
  };

  db.missions.push(nuevaMision);
  res.status(201).json(nuevaMision);
});

// ── PUT /api/missions/:id ─────────────────────────────────────
router.put('/:id', verificarToken, (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo los administradores pueden editar misiones' });
  }

  const indice = db.missions.findIndex(m => m.id === parseInt(req.params.id));

  if (indice === -1) {
    return res.status(404).json({ error: 'Misión no encontrada' });
  }

  db.missions[indice] = { ...db.missions[indice], ...req.body, id: db.missions[indice].id };
  res.json(db.missions[indice]);
});

// ── DELETE /api/missions/:id ──────────────────────────────────
router.delete('/:id', verificarToken, (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo los administradores pueden eliminar misiones' });
  }

  const indice = db.missions.findIndex(m => m.id === parseInt(req.params.id));

  if (indice === -1) {
    return res.status(404).json({ error: 'Misión no encontrada' });
  }

  const eliminada = db.missions.splice(indice, 1)[0];
  res.json({ mensaje: 'Misión eliminada', mision: eliminada });
});

module.exports = router;
