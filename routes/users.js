// ============================================================
//  routes/users.js  —  Perfil de usuario
//
//  GET /api/users/profile  →  Ver mi perfil  (requiere login)
//  PUT /api/users/profile  →  Editar mi perfil (requiere login)
// ============================================================

const router        = require('express').Router();
const bcrypt        = require('bcryptjs');
const db            = require('../data/db');
const verificarToken = require('../middleware/auth');

// Todas las rutas de usuarios requieren token
router.use(verificarToken);

// ── GET /api/users/profile ────────────────────────────────────
router.get('/profile', (req, res) => {
  // req.user viene del middleware, tiene { id, email, rol }
  const usuario = db.users.find(u => u.id === req.user.id);

  if (!usuario) {
    return res.status(404).json({ error: 'Usuario no encontrado' });
  }

  // Devolver perfil sin la contraseña
  const { password, ...perfil } = usuario;
  res.json(perfil);
});

// ── PUT /api/users/profile ────────────────────────────────────
// Body opcional: { nombre, password }
router.put('/profile', async (req, res) => {
  try {
    const indice = db.users.findIndex(u => u.id === req.user.id);

    if (indice === -1) {
      return res.status(404).json({ error: 'Usuario no encontrado' });
    }

    const { nombre, password } = req.body;

    // Actualizar nombre si se envió
    if (nombre) {
      db.users[indice].nombre = nombre;
    }

    // Actualizar contraseña si se envió (re-hashear)
    if (password) {
      db.users[indice].password = await bcrypt.hash(password, 10);
    }

    const { password: _, ...perfil } = db.users[indice];
    res.json({ mensaje: 'Perfil actualizado', usuario: perfil });

  } catch (err) {
    res.status(500).json({ error: 'Error al actualizar perfil' });
  }
});

module.exports = router;
