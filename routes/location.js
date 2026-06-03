// ============================================================
//  routes/location.js  —  Ubicación del usuario
//
//  POST /api/location/update         →  Actualizar mi ubicación
//  GET  /api/location/nearby-clowns  →  Payasos cercanos a mí
// ============================================================

const router         = require('express').Router();
const db             = require('../data/db');
const verificarToken = require('../middleware/auth');

// Almacena la última ubicación de cada usuario (en memoria)
const ubicaciones = {};

// ── Función auxiliar: calcular distancia en metros (Haversine) ──
function calcularDistancia(lat1, lon1, lat2, lon2) {
  const R    = 6371000; // Radio de la Tierra en metros
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c); // Distancia en metros
}

// ── POST /api/location/update ─────────────────────────────────
// Body: { latitud, longitud }
router.post('/update', verificarToken, (req, res) => {
  const { latitud, longitud } = req.body;

  if (latitud === undefined || longitud === undefined) {
    return res.status(400).json({ error: 'latitud y longitud son requeridos' });
  }

  // Guardar la ubicación del usuario
  ubicaciones[req.user.id] = {
    latitud:     parseFloat(latitud),
    longitud:    parseFloat(longitud),
    actualizadoEn: new Date().toISOString()
  };

  res.json({
    mensaje:  'Ubicación actualizada',
    latitud,
    longitud
  });
});

// ── GET /api/location/nearby-clowns ──────────────────────────
// Devuelve payasos en un radio de 500m por defecto
// Query param opcional: ?radio=200  (en metros)
router.get('/nearby-clowns', verificarToken, (req, res) => {
  const ubicacionUsuario = ubicaciones[req.user.id];

  if (!ubicacionUsuario) {
    return res.status(400).json({
      error: 'Primero actualiza tu ubicación con POST /api/location/update'
    });
  }

  const radio = parseInt(req.query.radio) || 500; // metros

  // Filtrar payasos con coordenadas y calcular distancia
  const payasosCercanos = db.clowns
    .filter(c => c.latitud !== null && c.longitud !== null)
    .map(c => {
      const distanciaMetros = calcularDistancia(
        ubicacionUsuario.latitud,
        ubicacionUsuario.longitud,
        c.latitud,
        c.longitud
      );
      return {
        id:       c.id,
        nombre:   c.nombre,
        rareza:   c.rareza,
        nivel:    c.nivel,
        distancia: distanciaMetros < 1000
          ? `${distanciaMetros}m`
          : `${(distanciaMetros / 1000).toFixed(1)}km`,
        distanciaMetros
      };
    })
    .filter(c => c.distanciaMetros <= radio)
    .sort((a, b) => a.distanciaMetros - b.distanciaMetros); // Más cercanos primero

  res.json({
    radio:    `${radio}m`,
    total:    payasosCercanos.length,
    clowns:   payasosCercanos
  });
});

module.exports = router;
