// ============================================================
//  routes/auth.js  —  Registro y Login
//
//  POST /api/auth/register  →  Crea una cuenta nueva
//  POST /api/auth/login     →  Inicia sesión, devuelve token JWT
// ============================================================

const router  = require('express').Router();
const bcrypt  = require('bcryptjs');
const jwt     = require('jsonwebtoken');
const db      = require('../data/db');

// ── POST /api/auth/register ───────────────────────────────────
// Body esperado: { nombre, email, password }
router.post('/register', async (req, res) => {
  try {
    const { nombre, email, password } = req.body;

    // 1. Validar que llegaron todos los campos
    if (!nombre || !email || !password) {
      return res.status(400).json({ error: 'nombre, email y password son requeridos' });
    }

    // 2. Verificar que el email no esté registrado
    const existe = db.users.find(u => u.email === email);
    if (existe) {
      return res.status(409).json({ error: 'El email ya está registrado' });
    }

    // 3. Hashear la contraseña (nunca guardes contraseñas en texto plano)
    //    El número 10 es el "salt rounds": más alto = más seguro pero más lento
    const passwordHash = await bcrypt.hash(password, 10);

    // 4. Crear el usuario
    const nuevoUsuario = {
      id:       db.nextId.users++,
      nombre,
      email,
      password: passwordHash,
      rol:      'usuario',
      puntos:   0
    };

    db.users.push(nuevoUsuario);

    // 5. No devolver la contraseña en la respuesta
    const { password: _, ...usuarioSinPassword } = nuevoUsuario;
    res.status(201).json({ mensaje: 'Usuario creado', usuario: usuarioSinPassword });

  } catch (err) {
    res.status(500).json({ error: 'Error al registrar usuario' });
  }
});

// ── POST /api/auth/login ──────────────────────────────────────
// Body esperado: { email, password }
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'email y password son requeridos' });
    }

    // 1. Buscar el usuario
    const usuario = db.users.find(u => u.email === email);
    if (!usuario) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 2. Comparar la contraseña con el hash guardado
    const passwordCorrecta = await bcrypt.compare(password, usuario.password);
    if (!passwordCorrecta) {
      return res.status(401).json({ error: 'Credenciales inválidas' });
    }

    // 3. Generar JWT  (expira en 7 días)
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      mensaje: 'Login exitoso',
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, email: usuario.email, rol: usuario.rol }
    });

  } catch (err) {
    res.status(500).json({ error: 'Error al iniciar sesión' });
  }
});

module.exports = router;
