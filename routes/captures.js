// ============================================================
//  routes/captures.js  —  Registro de capturas
//
//  POST /api/captures              →  Registrar una captura
//  GET  /api/captures/user/:userId →  Ver capturas de un usuario
// ============================================================

const router         = require('express').Router();
const db             = require('../data/db');
const verificarToken = require('../middleware/auth');

// Todas las rutas de capturas requieren login
router.use(verificarToken);

// ── POST /api/captures ────────────────────────────────────────
// Se llama cuando el usuario captura un payaso en AR
// Body: { clownId }
router.post('/', (req, res) => {
  const { clownId } = req.body;

  if (!clownId) {
    return res.status(400).json({ error: 'clownId es requerido' });
  }

  // Verificar que el payaso existe
  const payaso = db.clowns.find(c => c.id === parseInt(clownId));
  if (!payaso) {
    return res.status(404).json({ error: 'Payaso no encontrado' });
  }

  // Verificar que el usuario no lo haya capturado ya
  const capturaExistente = db.captures.find(
    cap => cap.userId === req.user.id && cap.clownId === parseInt(clownId)
  );
  if (capturaExistente) {
    return res.status(409).json({ error: 'Ya capturaste este payaso' });
  }

  // Registrar la captura
  const nuevaCaptura = {
    id:          db.nextId.captures++,
    userId:      req.user.id,
    clownId:     parseInt(clownId),
    clownNombre: payaso.nombre,
    fechaCaptura: new Date().toISOString()
  };

  db.captures.push(nuevaCaptura);

  // Dar puntos al usuario según nivel del payaso
  const puntosGanados = payaso.nivel * 10;
  const usuarioIndice = db.users.findIndex(u => u.id === req.user.id);
  if (usuarioIndice !== -1) {
    db.users[usuarioIndice].puntos += puntosGanados;
  }

  res.status(201).json({
    mensaje:       `¡Capturaste a ${payaso.nombre}!`,
    captura:       nuevaCaptura,
    puntosGanados,
    totalPuntos:   db.users[usuarioIndice]?.puntos
  });
});

// ── GET /api/captures/user/:userId ────────────────────────────
// Un usuario solo puede ver sus propias capturas
// Un admin puede ver las de cualquiera
router.get('/user/:userId', (req, res) => {
  const userId = parseInt(req.params.userId);

  // Verificar permisos
  if (req.user.id !== userId && req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'No tienes permiso para ver estas capturas' });
  }

  const capturas = db.captures.filter(cap => cap.userId === userId);
  res.json({ userId, totalCapturas: capturas.length, capturas });
});

module.exports = router;
