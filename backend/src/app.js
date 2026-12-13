const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const config = require('./config');
const swaggerSpec = require('./swagger');
const { cabecerasSeguridad, registroPeticiones } = require('./middleware/seguridad');

const authRoutes = require('./routes/auth.routes');
const productosRoutes = require('./routes/productos.routes');
const alertasRoutes = require('./routes/alertas.routes');
const galeriaRoutes = require('./routes/galeria.routes');
const citasRoutes = require('./routes/citas.routes');
const reportesRoutes = require('./routes/reportes.routes');

const app = express();

// --- Middleware global ---
app.disable('x-powered-by');
app.set('trust proxy', 1); // necesario detrás del proxy de Render para conocer la IP real
const origenes = config.CORS_ORIGIN === '*' ? '*' : config.CORS_ORIGIN.split(',').map((o) => o.trim());
app.use(cors({ origin: origenes }));
app.use(cabecerasSeguridad);
app.use(express.json({ limit: '100kb' }));
if (config.ENTORNO !== 'test') app.use(registroPeticiones);

// --- Documentación interactiva de la API (Swagger UI) ---
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, { customSiteTitle: 'FALC Studio API' }));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

// --- Rutas ---
app.get('/', (req, res) => res.redirect('/api-docs'));
app.get('/api/salud', (req, res) => res.json({ estado: 'ok', version: '2.0.0', fecha: new Date().toISOString() }));
app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/alertas', alertasRoutes);
app.use('/api/galeria', galeriaRoutes);
app.use('/api/citas', citasRoutes);
app.use('/api/reportes', reportesRoutes);

// Ruta no encontrada
app.use((req, res) => res.status(404).json({ mensaje: 'Recurso no encontrado' }));

// Manejo centralizado de errores
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ mensaje: 'El cuerpo de la petición no es JSON válido' });
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({
    mensaje: status >= 500 ? 'Error interno del servidor' : err.message,
    ...(err.errores ? { errores: err.errores } : {}),
  });
});

module.exports = app;
