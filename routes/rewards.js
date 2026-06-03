// ============================================================
//  routes/rewards.js  —  Recompensas
//
//  GET  /api/rewards        →  Ver todas las recompensas
//  POST /api/rewards/claim  →  Canjear una recompensa con puntos
// ============================================================

const router         = require('express').Router();
const db             = require('../data/db');
const verificarToken = require('../middleware/auth');

// ── GET /api/rewards ──────────────────────────────────────────
// Pública: cualquiera puede ver las recompensas disponibles
router.get('/', (req, res) => {
  res.json(db.rewards);
});

// ── POST /api/rewards/claim ───────────────────────────────────
// Requiere login
// Body: { rewardId }
router.post('/claim', verificarToken, (req, res) => {
  const { rewardId } = req.body;

  if (!rewardId) {
    return res.status(400).json({ error: 'rewardId es requerido' });
  }

  // Verificar que la recompensa existe
  const recompensa = db.rewards.find(r => r.id === parseInt(rewardId));
  if (!recompensa) {
    return res.status(404).json({ error: 'Recompensa no encontrada' });
  }

  // Verificar que el usuario tiene suficientes puntos
  const usuarioIndice = db.users.findIndex(u => u.id === req.user.id);
  const usuario       = db.users[usuarioIndice];

  if (!usuario) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  if (usuario.puntos < recompensa.costo) {
    return res.status(400).json({
      error:         'Puntos insuficientes',
      puntosActuales: usuario.puntos,
      costoRecompensa: recompensa.costo,
      faltan:         recompensa.costo - usuario.puntos
    });
  }

  // Descontar los puntos
  db.users[usuarioIndice].puntos -= recompensa.costo;

  res.json({
    mensaje:          `¡Canjeaste "${recompensa.nombre}" exitosamente!`,
    recompensa,
    puntosUsados:     recompensa.costo,
    puntosRestantes:  db.users[usuarioIndice].puntos
  });
});

module.exports = router;
