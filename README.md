# 🤡 Clown Capture API

API REST para una app de captura de payasos en Realidad Aumentada.

---

## 📁 Estructura del proyecto

```
clown-api/
├── server.js           ← Punto de entrada, configura Express
├── .env                ← Variables de entorno (secretos)
├── package.json        ← Dependencias del proyecto
├── data/
│   └── db.js           ← Base de datos en memoria (simulada)
├── middleware/
│   └── auth.js         ← Verifica el token JWT en cada petición
└── routes/
    ├── auth.js         ← Registro y login
    ├── users.js        ← Perfil de usuario
    ├── clowns.js       ← CRUD de payasos
    ├── missions.js     ← CRUD de misiones
    ├── captures.js     ← Registrar capturas
    ├── rewards.js      ← Recompensas y canje
    ├── location.js     ← Ubicación GPS
    └── ar.js           ← Datos para Realidad Aumentada
```

---

## 🚀 Cómo correrlo

### 1. Instalar Node.js
Descarga Node.js desde https://nodejs.org (versión LTS recomendada)

### 2. Instalar dependencias
```bash
cd clown-api
npm install
```

### 3. Iniciar el servidor
```bash
# Producción
npm start

# Desarrollo (se reinicia solo al guardar cambios)
npm run dev
```

El servidor queda en: **http://localhost:3000**

---

## 🔑 Autenticación

La API usa **JWT (JSON Web Tokens)**. El flujo es:

1. El usuario hace login → la API devuelve un **token**
2. En cada petición protegida, el cliente envía ese token en el header:
   ```
   Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6...
   ```

---

## 📡 Endpoints

### Auth (sin login requerido)
| Método | Ruta                    | Descripción         | Body                          |
|--------|-------------------------|---------------------|-------------------------------|
| POST   | /api/auth/register      | Crear cuenta        | `{nombre, email, password}`   |
| POST   | /api/auth/login         | Iniciar sesión      | `{email, password}`           |

### Usuarios (requieren token)
| Método | Ruta                    | Descripción         |
|--------|-------------------------|---------------------|
| GET    | /api/users/profile      | Ver mi perfil       |
| PUT    | /api/users/profile      | Editar mi perfil    |

### Payasos
| Método | Ruta                    | Descripción                      | Auth |
|--------|-------------------------|----------------------------------|------|
| GET    | /api/clowns             | Listar todos                     | No   |
| GET    | /api/clowns/:id         | Ver uno                          | No   |
| POST   | /api/clowns             | Crear (solo admin)               | Sí   |
| PUT    | /api/clowns/:id         | Editar (solo admin)              | Sí   |
| DELETE | /api/clowns/:id         | Eliminar (solo admin)            | Sí   |

### Misiones
| Método | Ruta                    | Descripción                      | Auth |
|--------|-------------------------|----------------------------------|------|
| GET    | /api/missions           | Listar todas                     | No   |
| GET    | /api/missions/:id       | Ver una                          | No   |
| POST   | /api/missions           | Crear (solo admin)               | Sí   |
| PUT    | /api/missions/:id       | Editar (solo admin)              | Sí   |
| DELETE | /api/missions/:id       | Eliminar (solo admin)            | Sí   |

### Capturas (requieren token)
| Método | Ruta                          | Descripción              | Body          |
|--------|-------------------------------|--------------------------|---------------|
| POST   | /api/captures                 | Capturar un payaso       | `{clownId}`   |
| GET    | /api/captures/user/:userId    | Ver capturas de usuario  | -             |

### Recompensas
| Método | Ruta                    | Descripción              | Body          |
|--------|-------------------------|--------------------------|---------------|
| GET    | /api/rewards            | Ver recompensas          | -             |
| POST   | /api/rewards/claim      | Canjear (con token)      | `{rewardId}`  |

### Ubicación (requieren token)
| Método | Ruta                              | Descripción              | Body / Query              |
|--------|-----------------------------------|--------------------------|---------------------------|
| POST   | /api/location/update              | Actualizar ubicación     | `{latitud, longitud}`     |
| GET    | /api/location/nearby-clowns       | Payasos cercanos         | `?radio=500`              |

### AR (requieren token)
| Método | Ruta                    | Descripción                          | Query                          |
|--------|-------------------------|--------------------------------------|--------------------------------|
| GET    | /api/ar/clowns-nearby   | Payasos con posición 3D para AR      | `?latitud=&longitud=&radio=`   |

---

## 🧪 Ejemplos de prueba (con curl)

### Registrarse
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"nombre":"Juan","email":"juan@test.com","password":"123456"}'
```

### Login (guarda el token que devuelve)
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@clowns.com","password":"admin123"}'
```

### Ver payasos (no requiere token)
```bash
curl http://localhost:3000/api/clowns
```

### Capturar payaso (reemplaza TOKEN)
```bash
curl -X POST http://localhost:3000/api/captures \
  -H "Authorization: Bearer TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clownId":1}'
```

### Payasos cercanos en AR
```bash
curl "http://localhost:3000/api/ar/clowns-nearby?latitud=19.4326&longitud=-99.1332&radio=500" \
  -H "Authorization: Bearer TOKEN"
```

---

## 🗄️ Próximos pasos (para producción)

1. **Base de datos real**: Reemplaza `data/db.js` con PostgreSQL usando `pg` o `sequelize`
2. **Validación**: Agrega `express-validator` para validar inputs
3. **Rate limiting**: Usa `express-rate-limit` para evitar abuso
4. **HTTPS**: Usa un certificado SSL (Let's Encrypt es gratis)
5. **Deploy**: Render.com, Railway.app o Heroku son opciones gratuitas para empezar

---

## 👤 Usuario admin de prueba
- **Email**: admin@clowns.com
- **Password**: admin123
