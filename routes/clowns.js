// ============================================================
//  routes/clowns.js  —  CRUD de Payasos
//
//  GET    /api/clowns       →  Lista todos los payasos
//  GET    /api/clowns/:id   →  Ver un payaso por ID
//  POST   /api/clowns       →  Crear payaso (solo admin)
//  PUT    /api/clowns/:id   →  Editar payaso (solo admin)
//  DELETE /api/clowns/:id   →  Eliminar payaso (solo admin)
// ============================================================

const router         = require('express').Router();
const db             = require('../data/db');
const verificarToken = require('../middleware/auth');

// ── GET /api/clowns ───────────────────────────────────────────
// Pública: cualquiera puede ver los payasos
router.get('/', (req, res) => {
  res.json(db.clowns);
});

// ── GET /api/clowns/:id ───────────────────────────────────────
router.get('/:id', (req, res) => {
  const payaso = db.clowns.find(c => c.id === parseInt(req.params.id));

  if (!payaso) {
    return res.status(404).json({ error: 'Payaso no encontrado' });
  }

  res.json(payaso);
});

// ── POST /api/clowns ──────────────────────────────────────────
// Requiere login + rol admin
// Body: { nombre, rareza, especialidad, nivel, imagen, latitud, longitud }
router.post('/', verificarToken, (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo los administradores pueden crear payasos' });
  }

  const { nombre, rareza, especialidad, nivel, imagen, latitud, longitud } = req.body;

  if (!nombre || !rareza || !especialidad || !nivel) {
    return res.status(400).json({ error: 'nombre, rareza, especialidad y nivel son requeridos' });
  }

  const nuevoPayaso = {
    id: db.nextId.clowns++,
    nombre,
    rareza,
    especialidad,
    nivel,
    imagen:   imagen   || null,
    latitud:  latitud  || null,
    longitud: longitud || null
  };

  db.clowns.push(nuevoPayaso);
  res.status(201).json(nuevoPayaso);
});

// ── PUT /api/clowns/:id ───────────────────────────────────────
router.put('/:id', verificarToken, (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo los administradores pueden editar payasos' });
  }

  const indice = db.clowns.findIndex(c => c.id === parseInt(req.params.id));

  if (indice === -1) {
    return res.status(404).json({ error: 'Payaso no encontrado' });
  }

  // Combinar los datos actuales con los nuevos (solo actualiza lo que se envíe)
  db.clowns[indice] = { ...db.clowns[indice], ...req.body, id: db.clowns[indice].id };
  res.json(db.clowns[indice]);
});

// ── DELETE /api/clowns/:id ────────────────────────────────────
router.delete('/:id', verificarToken, (req, res) => {
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Solo los administradores pueden eliminar payasos' });
  }

  const indice = db.clowns.findIndex(c => c.id === parseInt(req.params.id));

  if (indice === -1) {
    return res.status(404).json({ error: 'Payaso no encontrado' });
  }

  const eliminado = db.clowns.splice(indice, 1)[0];
  res.json({ mensaje: 'Payaso eliminado', payaso: eliminado });
});

module.exports = router;
