const path = require('path');

/**
 * Configuración centralizada. Todos los valores se pueden cambiar con variables de entorno
 * (en Render se definen en "Environment"); los valores por defecto sirven para desarrollo local.
 */
module.exports = {
  PORT: Number(process.env.PORT) || 4000,
  ENTORNO: process.env.NODE_ENV || 'development',
  // Archivo de la base de datos SQLite (":memory:" para pruebas)
  DB_PATH: process.env.DB_PATH || path.join(__dirname, '..', 'datos', 'falc.db'),
  // Secreto para firmar los tokens JWT. ¡Cámbielo en producción!
  JWT_SECRET: process.env.JWT_SECRET || 'falc-studio-secreto-de-desarrollo',
  JWT_HORAS: Number(process.env.JWT_HORAS) || 8,
  // Orígenes permitidos por CORS, separados por coma (p. ej., la URL de Vercel)
  CORS_ORIGIN: process.env.CORS_ORIGIN || '*',
  // URL pública de la API (se muestra en Swagger)
  PUBLIC_URL: process.env.PUBLIC_URL || `http://localhost:${Number(process.env.PORT) || 4000}`,
  DIAS_AVISO_VENCIMIENTO: 30,
};
