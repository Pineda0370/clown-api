// ============================================================
//  data/db.js  —  Base de datos en memoria (simulada)
//
//  En un proyecto real esto se reemplazaría por una conexión
//  a PostgreSQL, MySQL o MongoDB. Por ahora usamos arrays JS
//  para que puedas correr la API sin instalar nada extra.
// ============================================================

const db = {

  // ── Usuarios ──────────────────────────────────────────────
  users: [
    {
      id: 1,
      nombre: 'Admin',
      email: 'admin@clowns.com',
      // password: "admin123" hasheada con bcrypt
    password: '$2a$10$nW2ggDPj4tmWMyBifero4OwgyoXLl4Xu7Pk0B1GM/jOQdyZ/QS.uG',
      rol: 'admin',
      puntos: 500
    }
  ],

  // ── Payasos ───────────────────────────────────────────────
  clowns: [
    {
      id: 1,
      nombre: 'Utetric Rojo',
      rareza: 'Épico',
      especialidad: 'Malabares',
      nivel: 10,
      imagen: 'https://example.com/utetric-rojo.png',
      latitud: 19.4326,
      longitud: -99.1332
    },
    {
      id: 2,
      nombre: 'Bimbo Azul',
      rareza: 'Común',
      especialidad: 'Acrobacias',
      nivel: 3,
      imagen: 'https://example.com/bimbo-azul.png',
      latitud: 19.4350,
      longitud: -99.1400
    }
  ],

  // ── Misiones ──────────────────────────────────────────────
  missions: [
    {
      id: 1,
      titulo: 'Encuentra 3 payasos',
      descripcion: 'Captura 3 payasos Utetric cerca de tu ubicación',
      recompensa: 100,
      completada: false
    }
  ],

  // ── Capturas ──────────────────────────────────────────────
  captures: [],

  // ── Recompensas ───────────────────────────────────────────
  rewards: [
    { id: 1, nombre: 'Sombrero de Payaso', costo: 50, tipo: 'cosmético' },
    { id: 2, nombre: 'Boost de XP x2',    costo: 100, tipo: 'booster' }
  ],

  // ── Contadores de IDs (auto-increment manual) ─────────────
  nextId: {
    users:    2,
    clowns:   3,
    missions: 2,
    captures: 1,
    rewards:  3
  }
};

module.exports = db;
