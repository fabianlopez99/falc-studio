const config = require('../config');
const { verificarToken } = require('../utils/seguridad');

/** Identificadores (jti) de tokens cerrados con "Salir" antes de su expiración */
const tokensRevocados = new Set();

/** Verifica el encabezado Authorization: Bearer <token JWT> */
function requiereAuth(req, res, next) {
  const [tipo, token] = (req.headers.authorization || '').split(' ');
  const carga = tipo === 'Bearer' ? verificarToken(token, config.JWT_SECRET) : null;
  if (!carga || tokensRevocados.has(carga.jti)) {
    return res.status(401).json({ mensaje: 'Sesión no válida o expirada. Inicie sesión nuevamente.' });
  }
  req.usuario = { id: carga.sub, usuario: carga.usuario, nombre: carga.nombre, rol: carga.rol };
  req.tokenJti = carga.jti;
  next();
}

/** Autorización por rol: p. ej. requiereRol('admin') después de requiereAuth */
const requiereRol = (...roles) => (req, res, next) => {
  if (!req.usuario || !roles.includes(req.usuario.rol)) {
    return res.status(403).json({ mensaje: 'No tiene permisos para realizar esta acción' });
  }
  next();
};

const revocarToken = (jti) => jti && tokensRevocados.add(jti);

module.exports = { requiereAuth, requiereRol, revocarToken };
