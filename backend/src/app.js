const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./swagger');

const authRoutes = require('./routes/auth.routes');
const productosRoutes = require('./routes/productos.routes');
const alertasRoutes = require('./routes/alertas.routes');
const galeriaRoutes = require('./routes/galeria.routes');

const app = express();

app.use(cors({ origin: process.env.CORS_ORIGIN || '*' }));
app.use(express.json());

// Documentación interactiva de la API (Swagger UI)
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get('/api-docs.json', (req, res) => res.json(swaggerSpec));

app.get('/api/salud', (req, res) => res.json({ estado: 'ok' }));

app.use('/api/auth', authRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/alertas', alertasRoutes);
app.use('/api/galeria', galeriaRoutes);

// Ruta no encontrada
app.use((req, res) => res.status(404).json({ mensaje: 'Recurso no encontrado' }));

// Manejo centralizado de errores
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({ mensaje: err.message || 'Error interno del servidor' });
});

module.exports = app;
