# FALC Studio v2.0 — Qué cambió y cómo aplicarlo

## 1. Resumen de mejoras

| Aspecto | Versión 1 | Versión 2 |
|---------|-----------|-----------|
| Datos | En memoria (se borraban al reiniciar) | **Base de datos SQLite** con 5 tablas relacionadas, llaves foráneas y restricciones `CHECK` |
| Contraseñas | Texto plano | Cifradas con **scrypt** + sal aleatoria |
| Sesión | Token aleatorio guardado en un `Map` | **JWT** firmado (HMAC-SHA256) con expiración de 8 h y cierre de sesión que lo invalida |
| Roles | Solo admin | **admin** y **artista** con permisos distintos (403 si no tiene permiso) |
| Seguridad extra | — | Bloqueo tras 5 intentos fallidos, cabeceras de seguridad, SQL parametrizado, límite de tamaño del JSON |
| Validación | Básica | Validador reutilizable con mensajes por campo (servidor) + validación en formularios (navegador) |
| Arquitectura backend | Rutas con la lógica de datos | Capas: **rutas → repositorios → base de datos**, configuración por variables de entorno, manejo central de errores |
| Inventario | Crear y eliminar | Crear y **editar** en ventana modal, eliminar con confirmación, precio y valor del inventario, filtros, orden, exportar **CSV** |
| Movimientos | Se registraban pero no se veían | **Historial** por producto (fecha, tipo, cantidad, usuario, nota) y transacciones |
| Panel | — | **Dashboard** con 6 indicadores, 2 gráficos y movimientos recientes |
| Clientes | Solo galería | **Inicio**, galería con vista ampliada y **Agenda tu cita** (nuevo módulo completo) |
| Galería | Solo por API | Publicar, editar y retirar trabajos **desde la interfaz**, con vista previa |
| Experiencia de usuario | Mínima | Notificaciones emergentes, estados de carga/vacío/error con "Reintentar", menú para celular, pie de página, 404 |
| Calidad | Sin pruebas | **23 pruebas automáticas** (`npm test`) |
| Despliegue | Instrucciones | `render.yaml` listo + `.env.example` del backend |

## 2. Cómo aplicar los cambios a su proyecto

### Opción A — Reemplazar la carpeta (la más sencilla)
1. Haga una copia de seguridad de su carpeta actual `falc-studio` (por ejemplo, renómbrela a `falc-studio-v1`).
2. Descomprima `falc-studio-v2.zip` donde estaba el proyecto.
3. Si su carpeta original tenía `.git`, cópiela dentro de la nueva carpeta para conservar el historial.
4. Abra la carpeta en VS Code y siga la sección 3.

### Opción B — Con Git (si ya tiene el repositorio clonado)
1. Copie todo el contenido del zip encima de su carpeta (reemplazando archivos).
2. Borre los archivos viejos que se movieron: `frontend/src/pages/Inventario.jsx`, `DetalleProducto.jsx` y `Alertas.jsx` (ahora están en `frontend/src/pages/admin/`).
3. En la terminal de VS Code:
   ```bash
   git add -A
   git commit -m "FALC Studio v2.0: SQLite, JWT, roles, citas, panel, CRUD completo y pruebas"
   git push
   ```

## 3. Ejecutar en su computador

1. Verifique Node: `node -v` debe mostrar **v22.5 o superior**. Si muestra v18 o v20, instale Node 22 LTS o 24 LTS desde https://nodejs.org y reinicie VS Code.
2. Terminal 1 (API):
   ```bash
   cd backend
   npm install
   npm test      # debe decir: pass 23, fail 0
   npm start
   ```
   Abra http://localhost:4000/api-docs para ver Swagger.
3. Terminal 2 (front-end):
   ```bash
   cd frontend
   copy .env.example .env     (en Mac/Linux: cp .env.example .env)
   npm install
   npm run dev
   ```
   Abra http://localhost:5173

**Antes de grabar el video** ejecute `npm run seed` en `backend` para dejar los datos de ejemplo limpios.

## 4. Desplegar (para mostrar la app publicada)

1. Suba los cambios a GitHub (Opción B).
2. **Render** (API): https://dashboard.render.com → New → *Blueprint* → elija `falc-studio` → *Apply*. Espere a que diga *Live* y copie la URL. En *Environment* agregue `PUBLIC_URL` = esa URL.
3. **Vercel** (front-end): https://vercel.com/new → importe `falc-studio` → *Root Directory*: `frontend` → *Environment Variables*: `VITE_API_URL` = `https://SU-API.onrender.com/api` → *Deploy*.
4. Pruebe la URL de Vercel. La primera petición puede tardar ~50 s porque Render "despierta" el servicio gratuito: abra la API unos minutos antes de grabar.

## 5. Problemas comunes

| Mensaje | Causa y solución |
|---------|------------------|
| `No such built-in module: node:sqlite` | Node es anterior a 22.5 → actualice Node. |
| `EADDRINUSE :4000` | Ya hay una API abierta → cierre la otra terminal o cambie `PORT`. |
| "No fue posible conectar con el servidor" en el front | La API no está corriendo o `VITE_API_URL` está mal → revise el `.env` y reinicie `npm run dev`. |
| Error de CORS en producción | En Render ponga `CORS_ORIGIN` con la URL exacta de Vercel (sin `/` al final). |
| "Demasiados intentos fallidos" | Se bloqueó el login por 15 min → reinicie la API. |

## 6. Cómo editar cosas comunes

- **Cambiar colores:** variables al inicio de `frontend/src/index.css` (`--acento`, `--fondo`, etc.).
- **Agregar un usuario:** en `backend/src/data/semilla.js`, copie una línea `usuario.run(...)`, luego `npm run seed`.
- **Cambiar los días de aviso de vencimiento:** `DIAS_AVISO_VENCIMIENTO` en `backend/src/config.js`.
- **Agregar un campo a los productos:** (1) columna en el esquema de `backend/src/data/db.js`, (2) consultas en `repositorios/productos.repo.js`, (3) validación en `routes/productos.routes.js`, (4) campo en `frontend/src/components/ProductoForm.jsx` y columna en `pages/admin/Inventario.jsx`. Luego `npm run seed`.
- **Agregar una página:** cree el componente en `frontend/src/pages`, regístrelo en `App.jsx` con `<Route>` y agregue el enlace en `components/Navbar.jsx`.
