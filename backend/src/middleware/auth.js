const db = require('../data/db');

/** Verifica el encabezado Authorization: Bearer <token> */
function requiereAuth(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  if (tipo !== 'Bearer' || !db.sesiones.has(token)) {
    return res.status(401).json({ mensaje: 'No autorizado. Inicie sesión.' });
  }
  req.usuarioId = db.sesiones.get(token);
  next();
}

module.exports = requiereAuth;
