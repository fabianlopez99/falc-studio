/**
 * Borra la base de datos y la vuelve a crear con los datos de ejemplo.
 * Uso: npm run seed   (útil antes de grabar una demostración)
 */
const fs = require('fs');
const config = require('../config');

if (config.DB_PATH !== ':memory:' && fs.existsSync(config.DB_PATH)) fs.rmSync(config.DB_PATH);
require('./db').conectar();
console.log(`Base de datos reiniciada con datos de ejemplo en ${config.DB_PATH}`);
