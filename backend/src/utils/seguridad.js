const crypto = require('crypto');

/**
 * Utilidades de seguridad sin dependencias externas (módulo crypto de Node.js).
 *  - Contraseñas: derivación de clave scrypt con sal aleatoria (nunca se guardan en texto plano).
 *  - Tokens: JSON Web Token (JWT) firmado con HMAC-SHA256 y con fecha de expiración.
 */

function crearHash(contrasena) {
  const sal = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(contrasena), sal, 64).toString('hex');
  return `${sal}:${hash}`;
}

function verificarHash(contrasena, guardado) {
  const [sal, hash] = String(guardado || '').split(':');
  if (!sal || !hash) return false;
  const calculado = crypto.scryptSync(String(contrasena), sal, 64);
  const original = Buffer.from(hash, 'hex');
  // Comparación en tiempo constante para evitar ataques de temporización
  return original.length === calculado.length && crypto.timingSafeEqual(original, calculado);
}

const aBase64Url = (objeto) => Buffer.from(JSON.stringify(objeto)).toString('base64url');
const firmar = (datos, secreto) => crypto.createHmac('sha256', secreto).update(datos).digest('base64url');

function firmarToken(carga, secreto, horas = 8) {
  const ahora = Math.floor(Date.now() / 1000);
  const cabecera = aBase64Url({ alg: 'HS256', typ: 'JWT' });
  const cuerpo = aBase64Url({ ...carga, iat: ahora, exp: ahora + horas * 3600, jti: crypto.randomUUID() });
  return `${cabecera}.${cuerpo}.${firmar(`${cabecera}.${cuerpo}`, secreto)}`;
}

/** Devuelve la carga del token si la firma es válida y no ha expirado; si no, null */
function verificarToken(token, secreto) {
  const partes = String(token || '').split('.');
  if (partes.length !== 3) return null;
  const [cabecera, cuerpo, firma] = partes;
  const esperada = Buffer.from(firmar(`${cabecera}.${cuerpo}`, secreto));
  const recibida = Buffer.from(firma);
  if (esperada.length !== recibida.length || !crypto.timingSafeEqual(esperada, recibida)) return null;
  let carga;
  try {
    carga = JSON.parse(Buffer.from(cuerpo, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
  if (!carga.exp || carga.exp < Math.floor(Date.now() / 1000)) return null;
  return carga;
}

module.exports = { crearHash, verificarHash, firmarToken, verificarToken };
