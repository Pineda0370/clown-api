// ============================================================
//  routes/ar.js  —  Realidad Aumentada
//
//  GET /api/ar/clowns-nearby  →  Payasos para mostrar en AR
//                                (con posición relativa calculada)
// ============================================================

const router         = require('express').Router();
const db             = require('../data/db');
const verificarToken = require('../middleware/auth');

// Reutilizamos la misma lógica de distancia
function calcularDistancia(lat1, lon1, lat2, lon2) {
  const R    = 6371000;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return Math.round(6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

// Almacén de ubicaciones (mismo que location.js, en real usarías DB)
const ubicaciones = {};

// ── GET /api/ar/clowns-nearby ─────────────────────────────────
// Query params: latitud, longitud  (si no se actualizó antes)
// Devuelve datos formateados para usar en un engine de AR
router.get('/clowns-nearby', verificarToken, (req, res) => {
  // Aceptar coordenadas por query params también
  let lat = parseFloat(req.query.latitud);
  let lon = parseFloat(req.query.longitud);

  // Si no vienen en el query, usar la última ubicación guardada
  if (isNaN(lat) || isNaN(lon)) {
    const ub = ubicaciones[req.user.id];
    if (!ub) {
      return res.status(400).json({
        error: 'Proporciona latitud y longitud como query params, o actualiza tu ubicación primero'
      });
    }
    lat = ub.latitud;
    lon = ub.longitud;
  } else {
    // Guardar la ubicación al mismo tiempo
    ubicaciones[req.user.id] = { latitud: lat, longitud: lon };
  }

  const radio = parseInt(req.query.radio) || 200; // Radio AR más pequeño (200m por defecto)

  const payasosAR = db.clowns
    .filter(c => c.latitud !== null && c.longitud !== null)
    .map(c => {
      const distanciaMetros = calcularDistancia(lat, lon, c.latitud, c.longitud);

      // Calcular posición relativa en el espacio AR (X, Y, Z)
      // X: diferencia en longitud → izquierda/derecha
      // Z: diferencia en latitud  → adelante/atrás
      // Y: altura fija (a nivel del suelo)
      const escala   = 111320; // metros por grado
      const x        = (c.longitud - lon) * escala * Math.cos(lat * Math.PI / 180);
      const z        = (c.latitud  - lat) * escala;
      const y        = 0; // altura en metros sobre el suelo

      return {
        id:        c.id,
        nombre:    c.nombre,
        rareza:    c.rareza,
        nivel:     c.nivel,
        imagen:    c.imagen,
        distancia: `${distanciaMetros}m`,
        distanciaMetros,
        // Posición 3D para el motor de AR
        posicionAR: {
          x: parseFloat(x.toFixed(2)),
          y,
          z: parseFloat(z.toFixed(2))
        }
      };
    })
    .filter(c => c.distanciaMetros <= radio)
    .sort((a, b) => a.distanciaMetros - b.distanciaMetros);

  res.json({
    ubicacionUsuario: { latitud: lat, longitud: lon },
    radio:            `${radio}m`,
    total:            payasosAR.length,
    clowns:           payasosAR
  });
});

module.exports = router;
