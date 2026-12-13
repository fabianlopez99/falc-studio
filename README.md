# FALC Studio · v2.0

Aplicación web para el estudio de tatuajes **FALC Studio**. Tiene una parte **pública** para clientes (inicio, galería de trabajos y agenda de citas en línea) y un **panel privado** para el estudio (indicadores, inventario de insumos con lotes, vencimientos y alertas, movimientos de stock, gestión de citas y publicación en la galería).

Proyecto académico — Electiva: Desarrollo de aplicaciones web, Corporación Universitaria Iberoamericana (2026).
Autor: López Castañeda, Fabián Andrés.

## Tecnologías

| Capa | Tecnologías |
|------|-------------|
| Back-end | Node.js 22+, Express 4, API REST, **SQLite** (`node:sqlite`), **JWT** (HMAC-SHA256), contraseñas con **scrypt**, Swagger / OpenAPI 3, pruebas con `node:test` |
| Front-end | React 18 + Vite, React Router 6 (rutas anidadas y protegidas), Context API (`useState`, `useReducer`), Hooks (`useEffect`, `useMemo`, `useCallback`), Axios con interceptores, CSS responsivo |
| Despliegue | Render (API, `render.yaml`) y Vercel/Netlify (front-end) |

## Funcionalidades

**Público (clientes)**
- Página de inicio con servicios y trabajos recientes.
- Galería con filtros por estilo (generados desde la base de datos) y vista ampliada.
- Formulario **Agenda tu cita** con validación en el navegador y en el servidor.

**Privado (estudio)** — roles `admin` y `artista`
- **Panel de control:** productos, valor del inventario, stock bajo, por vencer, citas pendientes, gráficos de consumo y valor por categoría, últimos movimientos.
- **Inventario:** búsqueda, filtro por categoría, orden, "solo stock bajo", crear/editar en ventana modal, eliminar con confirmación, exportar a **CSV** (Excel).
- **Detalle de producto:** ficha, registro de entradas/salidas con validación de stock e **historial de movimientos** (quién, cuándo, cuánto).
- **Alertas:** stock bajo con cantidad sugerida a pedir y vencimientos (15/30/60/90 días).
- **Citas:** solicitudes de los clientes, filtro por estado, cambio de estado y enlace a WhatsApp.
- **Publicar:** alta, edición y retiro de trabajos de la galería con vista previa.
- **Seguridad:** JWT con expiración (8 h), cierre de sesión que invalida el token, bloqueo tras 5 intentos fallidos, autorización por rol (el artista no puede crear ni eliminar productos), cabeceras de seguridad y consultas SQL parametrizadas.

## Estructura

```
falc-studio/
├── backend/
│   ├── src/
│   │   ├── app.js            Express: middleware, rutas, manejo central de errores
│   │   ├── server.js         arranque del servidor
│   │   ├── config.js         variables de entorno
│   │   ├── swagger.js        especificación OpenAPI 3
│   │   ├── data/             conexión SQLite, esquema, datos de ejemplo
│   │   ├── repositorios/     consultas SQL (productos, trabajos, citas, usuarios, reportes)
│   │   ├── routes/           auth, productos, alertas, galería, citas, reportes
│   │   ├── middleware/       autenticación JWT, roles, seguridad, registro
│   │   └── utils/            seguridad (hash/JWT), validación, errores
│   └── test/                 pruebas automáticas (npm test)
├── frontend/
│   └── src/
│       ├── api/              cliente Axios e interceptores, servicios
│       ├── context/          Auth, Inventario (useReducer), Notificaciones
│       ├── components/       Navbar, PiePagina, Modal, ProductoForm, Estados, RutaPrivada
│       ├── pages/            Inicio, Galería, AgendarCita, Login, 404
│       │   └── admin/        Panel, Inventario, DetalleProducto, Alertas, Citas, GaleriaAdmin
│       └── utils/            formato de moneda y fechas
├── render.yaml               despliegue del back-end en Render
└── docs/                     documentos de las actividades
```

## Cómo ejecutar

Requisito: **Node.js 22.5 o superior** (recomendado Node 22 o 24 LTS). Verifique con `node -v`.

```bash
# 1. API (terminal 1)
cd backend
npm install
npm start            # http://localhost:4000  ·  Swagger: http://localhost:4000/api-docs
npm test             # ejecuta las 23 pruebas automáticas
npm run seed         # (opcional) reinicia la base de datos con los datos de ejemplo

# 2. Front-end (terminal 2)
cd frontend
cp .env.example .env     # en Windows: copy .env.example .env
npm install
npm run dev          # http://localhost:5173
```

La base de datos se crea sola en `backend/datos/falc.db` la primera vez.

**Usuarios de prueba**

| Usuario | Contraseña | Rol |
|---------|-----------|-----|
| admin | falc2026 | Administrador (todo) |
| artista | tinta2026 | Artista (consulta, movimientos, citas, publicar) |

## Endpoints

| Método | Ruta | Descripción | Acceso |
|--------|------|-------------|--------|
| POST | /api/auth/login | Inicia sesión (JWT) | Público |
| GET | /api/auth/yo | Usuario de la sesión | Autenticado |
| POST | /api/auth/logout | Cierra sesión (invalida el token) | Autenticado |
| GET | /api/galeria?estilo= | Trabajos publicados | Público |
| GET | /api/galeria/estilos | Estilos con cantidad | Público |
| POST / PUT | /api/galeria, /api/galeria/:id | Publica / edita un trabajo | Autenticado |
| DELETE | /api/galeria/:id | Retira un trabajo | Admin |
| POST | /api/citas | Solicitud de cita | Público |
| GET | /api/citas?estado= | Lista de citas | Autenticado |
| PATCH | /api/citas/:id/estado | Cambia el estado | Autenticado |
| GET | /api/productos?q=&categoria=&orden= | Lista / busca productos | Autenticado |
| GET | /api/productos/categorias | Categorías | Autenticado |
| POST / PUT / DELETE | /api/productos, /api/productos/:id | Crea / actualiza / elimina | Admin |
| GET / POST | /api/productos/:id/movimientos | Historial / registra entrada o salida | Autenticado |
| GET | /api/alertas?dias= | Stock bajo y por vencer | Autenticado |
| GET | /api/reportes/resumen | Indicadores del panel | Autenticado |
| GET | /api/reportes/inventario.csv | Exporta el inventario | Autenticado |

## Despliegue

1. **API en Render:** New → *Blueprint* → seleccione este repositorio (usa `render.yaml`). Cuando termine, copie la URL (p. ej. `https://falc-studio-api.onrender.com`) y agregue la variable `PUBLIC_URL` con esa URL.
2. **Front-end en Vercel:** New Project → este repositorio → *Root Directory* `frontend` → variable `VITE_API_URL=https://falc-studio-api.onrender.com/api` → Deploy. (`vercel.json` ya incluye la regla para React Router.)
3. Opcional: en Render cambie `CORS_ORIGIN` por la URL de Vercel.

> En el plan gratuito de Render el disco no es permanente: si el servicio se reinicia, la base vuelve a los datos de ejemplo. Para producción real se usaría un disco persistente o una base de datos administrada (PostgreSQL).
