const config = require('./config');
const { conectar } = require('./data/db');
const app = require('./app');

conectar(); // abre la base de datos SQLite (y la crea con datos de ejemplo la primera vez)

app.listen(config.PORT, () => {
  console.log(`API de FALC Studio escuchando en http://localhost:${config.PORT}`);
  console.log(`Documentación Swagger en http://localhost:${config.PORT}/api-docs`);
  console.log(`Base de datos: ${config.DB_PATH}`);
});
