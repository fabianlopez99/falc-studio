# FALC Studio

Aplicación web para el estudio de tatuajes **FALC Studio**: inventario privado de insumos (stock, lotes, vencimientos y alertas) y galería pública de trabajos.

Proyecto académico — Electiva: Desarrollo de aplicaciones web, Corporación Universitaria Iberoamericana (2026).
Autor: Fabián Andrés López Castañeda.

## Tecnologías

| Capa | Tecnologías |
|------|-------------|
| Back-end | Node.js, Express, API REST, Swagger (swagger-jsdoc + swagger-ui-express) |
| Front-end | React 18 (Vite), Hooks, Context API, Axios, React Router 6 |

## Estructura

```
falc-studio/
├── backend/            API REST documentada con Swagger
│   └── src/
│       ├── app.js      configuración de Express y Swagger UI
│       ├── swagger.js  especificación OpenAPI 3
│       ├── data/       datos en memoria (demo)
│       ├── middleware/ autenticación por token Bearer
│       └── routes/     auth, productos, alertas, galería
├── frontend/           SPA en React
│   └── src/
│       ├── api/        cliente Axios e interceptores
│       ├── context/    AuthContext (useState) e InventarioContext (useReducer)
│       ├── components/ Navbar, RutaPrivada
│       └── pages/      Galería, Login, Inventario, Detalle, Alertas, 404
└── docs/               documento de la actividad (Word, APA 7)
```

## Cómo ejecutar

Requisitos: Node.js 18 o superior.

```bash
# 1. API
cd backend
npm install
npm start            # http://localhost:4000  ·  Swagger: http://localhost:4000/api-docs

# 2. Front-end (en otra terminal)
cd frontend
cp .env.example .env
npm install
npm run dev          # http://localhost:5173
```

Usuario de prueba: `admin` / `falc2026`.

## Endpoints principales

| Método | Ruta | Descripción | Auth |
|--------|------|-------------|------|
| POST | /api/auth/login | Inicia sesión y devuelve token | No |
| GET | /api/galeria?estilo= | Lista trabajos publicados | No |
| POST | /api/galeria | Publica un trabajo | Sí |
| GET / POST | /api/productos | Lista / crea productos | Sí |
| GET / PUT / DELETE | /api/productos/:id | Consulta / actualiza / elimina | Sí |
| POST | /api/productos/:id/movimientos | Entrada o salida de stock | Sí |
| GET | /api/alertas | Stock bajo y productos por vencer | Sí |

## Despliegue sugerido

- **Back-end:** Render o Railway (servicio web Node, comando `npm start`, variable `CORS_ORIGIN` con la URL del front-end).
- **Front-end:** Vercel o Netlify (`npm run build`, carpeta `dist`, variable `VITE_API_URL` con la URL pública de la API y regla de reescritura a `index.html` para React Router).

> Los datos se guardan en memoria para fines de demostración; al reiniciar el servidor vuelven a los valores iniciales.
