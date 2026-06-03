// ============================================================
//  server.js  —  Punto de entrada principal
//  Aquí se configura Express y se montan todas las rutas
// ============================================================

require('dotenv').config();          // Carga variables de .env
const express = require('express');
const cors    = require('cors');

const app = express();

// ── Middlewares globales ──────────────────────────────────────
app.use(cors());            // Permite peticiones desde otros dominios (frontend, app móvil)
app.use(express.json());    // Parsea el body de las peticiones como JSON

// ── Rutas ─────────────────────────────────────────────────────
app.use('/api/auth',     require('./routes/auth'));
app.use('/api/users',    require('./routes/users'));
app.use('/api/clowns',   require('./routes/clowns'));
app.use('/api/missions', require('./routes/missions'));
app.use('/api/captures', require('./routes/captures'));
app.use('/api/rewards',  require('./routes/rewards'));
app.use('/api/location', require('./routes/location'));
app.use('/api/ar',       require('./routes/ar'));

// ── Ruta raíz (health check) ──────────────────────────────────
app.get('/', (req, res) => {
  res.json({ mensaje: 'Clown API corriendo 🤡', version: '1.0.0' });
});

// ── Manejo de rutas no encontradas ────────────────────────────
app.use((req, res) => {
  res.status(404).json({ error: 'Ruta no encontrada' });
});

// ── Manejo global de errores ──────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor' });
});

// ── Iniciar servidor ──────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Servidor corriendo en http://localhost:${PORT}`);
});
