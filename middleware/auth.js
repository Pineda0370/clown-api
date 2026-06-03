// ============================================================
//  middleware/auth.js  —  Verificación de JWT
//
//  Este middleware se usa en las rutas que requieren login.
//  Si el token es válido, guarda los datos del usuario en
//  req.user para que la ruta los pueda usar.
// ============================================================

const jwt = require('jsonwebtoken');

function verificarToken(req, res, next) {

  // El token se envía en el header: Authorization: Bearer <token>
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Token requerido' });
  }

  // El header tiene el formato "Bearer TOKEN", separamos el token
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Formato de token inválido. Usa: Bearer <token>' });
  }

  try {
    // Verifica la firma del token con el secreto del .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;   // { id, email, rol }
    next();               // Continúa a la ruta
  } catch (err) {
    return res.status(403).json({ error: 'Token inválido o expirado' });
  }
}

module.exports = verificarToken;
